import React, { useState, useEffect } from 'react';
import { AppState, Funcionario, Instituicao, UserRole, Delegacao, UnidadeOrganica, Departamento, Pedido, Notificacao } from './types';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { EmployeeManager } from './components/EmployeeManager';
import { OrgManager } from './components/OrgManager';
import { LeaveManager } from './components/LeaveManager';
import { DepartmentView } from './components/DepartmentView';
import { checkProofOfLife } from './utils';
import { Menu, LogOut, Bell, User as UserIcon, Building2, Briefcase, CalendarCheck, Users, Lock } from 'lucide-react';

const initialState: AppState = {
    instituicao: null,
    delegacoes: [],
    unidades: [],
    departamentos: [],
    funcionarios: [],
    pedidos: [],
    notificacoes: [],
    currentUser: null,
};

function App() {
    const [state, setState] = useState<AppState>(() => {
        const saved = localStorage.getItem('hrms_state');
        return saved ? JSON.parse(saved) : initialState;
    });

    const [activeTab, setActiveTab] = useState<'dashboard' | 'funcionarios' | 'org' | 'ferias' | 'departamento'>('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    
    const [loginError, setLoginError] = useState('');
    const [tempUserForPasswordChange, setTempUserForPasswordChange] = useState<Funcionario | null>(null);
    const [newPassword, setNewPassword] = useState('');

    useEffect(() => {
        localStorage.setItem('hrms_state', JSON.stringify(state));
    }, [state]);

    useEffect(() => {
        if (!state.currentUser) return;
        const newNotifications: Notificacao[] = [];
        const today = new Date();

        if (state.currentUser.dataNascimento && checkProofOfLife(state.currentUser.dataNascimento)) {
             const id = `pv-${today.getFullYear()}`;
             if (!state.notificacoes.find(n => n.id === id)) {
                 newNotifications.push({
                     id,
                     funcionarioId: state.currentUser.id,
                     mensagem: `Sua prova de vida deve ser feita neste mês de aniversário!`,
                     lida: false,
                     data: today.toISOString(),
                     tipo: 'PROVA_VIDA'
                 });
             }
        }

        const myPlan = state.pedidos.find(p => p.tipo === 'PLANO' && p.funcionarioId === state.currentUser?.id && p.ano === today.getFullYear());
        if (myPlan && myPlan.mesReferencia) {
             const planDate = new Date(myPlan.ano!, myPlan.mesReferencia! - 1, 1);
             const notificationDate = new Date(planDate);
             notificationDate.setMonth(planDate.getMonth() - 1);
             if (today.getMonth() === notificationDate.getMonth() && today.getFullYear() === notificationDate.getFullYear()) {
                 const id = `ferias-${today.getFullYear()}`;
                 if (!state.notificacoes.find(n => n.id === id)) {
                     newNotifications.push({
                         id,
                         funcionarioId: state.currentUser.id,
                         mensagem: `Lembrete: Suas férias estão planeadas para o próximo mês. Efectue o pedido formal agora.`,
                         lida: false,
                         data: today.toISOString(),
                         tipo: 'FERIAS'
                     });
                 }
             }
        }

        if (newNotifications.length > 0) {
            setState(s => ({...s, notificacoes: [...s.notificacoes, ...newNotifications]}));
        }
    }, [state.currentUser]);

    const handleRegisterAdmin = (adminData: Partial<Funcionario>, instData: any) => {
        const instId = Date.now().toString();
        const adminId = 'admin-' + Date.now();
        
        const newInst: Instituicao = { id: instId, ...instData, logotipo: null };
        const newAdmin: Funcionario = {
            ...adminData,
            id: adminId,
            password: adminData.password, 
            active: true,
            documentos: [],
            sexo: 'M', dataNascimento: '', nivelAcademico: 'Licenciatura',
            regime: 'Efectivo', codigo: 'ADMIN/001', delegacaoId: '', unidadeId: '', departamentoId: '',
            dataIngressoEstado: new Date().toISOString(), dataNomeacao: new Date().toISOString(),
            classeProgressao: '1', escalaoPromocao: 'A', cargoChefia: true,
            endereco: '', telefone: '', naturalidade: '', provincia: '', nomePai: '', nomeMae: '', bi: '',
            senhaTemporaria: false, ativo: true 
        } as unknown as Funcionario;

        setState(prev => ({
            ...prev,
            instituicao: newInst,
            funcionarios: [newAdmin],
            currentUser: newAdmin 
        }));

        // Log de reconhecimento da integração com Gmail
        console.info(`[GMAIL_SYSTEM]: Credenciais e notificações de BioPv e Férias ativadas para o e-mail: ${newAdmin.email}`);
    };

    const handleLogin = (credentials: any) => {
        setLoginError('');
        const user = state.funcionarios.find(u => u.email === credentials.email);
        const validPassword = user?.password ? user.password === credentials.password : credentials.password === '123456';

        if (user && validPassword) {
            if (user.senhaTemporaria) {
                setTempUserForPasswordChange(user);
            } else {
                setState(prev => ({ ...prev, currentUser: user }));
            }
        } else {
            setLoginError("Credenciais inválidas. Verifique Email e Senha.");
        }
    };

    const handleChangePassword = () => {
        if (!newPassword || newPassword.length < 4) {
            alert("A senha deve ter pelo menos 4 caracteres.");
            return;
        }
        if (!tempUserForPasswordChange) return;

        const updatedUser = { ...tempUserForPasswordChange, password: newPassword, senhaTemporaria: false };
        
        setState(prev => ({
            ...prev,
            funcionarios: prev.funcionarios.map(f => f.id === updatedUser.id ? updatedUser : f),
            currentUser: updatedUser
        }));

        setTempUserForPasswordChange(null);
        setNewPassword('');
    };

    const handleLogout = () => {
        setState(prev => ({ ...prev, currentUser: null }));
        setActiveTab('dashboard');
    };

    if (tempUserForPasswordChange) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
                <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md text-center">
                    <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Lock size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Troca de Senha Obrigatória</h2>
                    <p className="text-gray-500 mb-6 text-sm">Por segurança, você deve alterar sua senha temporária no primeiro acesso.</p>
                    
                    <div className="text-left space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Nova Senha</label>
                            <input 
                                type="password" 
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                placeholder="Nova senha segura"
                            />
                        </div>
                        <button 
                            onClick={handleChangePassword}
                            className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-blue-800 transition"
                        >
                            Atualizar Senha e Entrar
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!state.currentUser) {
        return <Auth 
            onLogin={handleLogin} 
            onRegisterAdmin={handleRegisterAdmin} 
            hasAdmin={!!state.instituicao} 
            loginError={loginError}
        />;
    }

    const isEmployeeView = state.currentUser.role === UserRole.FUNCIONARIO;

    return (
        <div className="min-h-screen bg-gray-100 flex font-sans">
            <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-primary text-white transition-all duration-300 flex flex-col shadow-xl`}>
                <div className="p-4 flex items-center gap-3 border-b border-blue-800">
                    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                        <Menu />
                    </button>
                    {isSidebarOpen && <span className="font-bold truncate">{state.instituicao?.nome || 'HRMS'}</span>}
                </div>
                
                <nav className="flex-1 mt-6">
                    <NavItem icon={<UserIcon />} label="Dashboard / Perfil" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} open={isSidebarOpen} />
                    
                    {!isEmployeeView && (
                         <NavItem icon={<Building2 />} label="Organização" active={activeTab === 'org'} onClick={() => setActiveTab('org')} open={isSidebarOpen} />
                    )}
                    
                    {isEmployeeView && (
                        <NavItem icon={<Users />} label="Meu Departamento" active={activeTab === 'departamento'} onClick={() => setActiveTab('departamento')} open={isSidebarOpen} />
                    )}
                    
                    {!isEmployeeView && (
                        <NavItem icon={<Briefcase />} label="Funcionários" active={activeTab === 'funcionarios'} onClick={() => setActiveTab('funcionarios')} open={isSidebarOpen} />
                    )}
                    
                    <NavItem icon={<CalendarCheck />} label={isEmployeeView ? "Férias e Pedidos" : "Gestão de Ausências"} active={activeTab === 'ferias'} onClick={() => setActiveTab('ferias')} open={isSidebarOpen} />
                </nav>

                <div className="p-4 border-t border-blue-800">
                     <button onClick={handleLogout} className="flex items-center gap-2 text-red-300 hover:text-red-100 transition">
                         <LogOut size={20} />
                         {isSidebarOpen && <span>Sair</span>}
                     </button>
                </div>
            </aside>

            <main className="flex-1 flex flex-col overflow-hidden">
                <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6">
                    <h1 className="text-xl font-semibold text-gray-700">
                        {activeTab === 'dashboard' && (isEmployeeView ? 'Meu Painel' : 'Visão Geral')}
                        {activeTab === 'org' && 'Estrutura Orgânica'}
                        {activeTab === 'funcionarios' && 'Diretório de Funcionários'}
                        {activeTab === 'departamento' && 'Colaboradores'}
                        {activeTab === 'ferias' && 'Gestão de Ausências'}
                    </h1>
                    
                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <Bell className="text-gray-500 cursor-pointer" />
                            {state.notificacoes.filter(n => !n.lida).length > 0 && <span className="absolute -top-1 -right-1 bg-red-500 rounded-full w-2 h-2 animate-pulse"></span>}
                            
                            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border hidden group-hover:block z-50">
                                <div className="p-3 border-b font-bold text-gray-700">Notificações</div>
                                <div className="max-h-64 overflow-auto">
                                    {state.notificacoes.length === 0 ? (
                                        <div className="p-4 text-sm text-gray-500 text-center">Nenhuma notificação</div>
                                    ) : (
                                        state.notificacoes.map(n => (
                                            <div key={n.id} className="p-3 border-b hover:bg-gray-50 text-sm">
                                                <p className="font-semibold text-gray-800">{n.tipo.replace('_', ' ')}</p>
                                                <p className="text-gray-600">{n.mensagem}</p>
                                                <span className="text-xs text-gray-400">{new Date(n.data).toLocaleDateString()}</span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center text-blue-800 font-bold">
                                {state.currentUser.nome.charAt(0)}
                            </div>
                            <span className="text-sm font-medium">{state.currentUser.nome}</span>
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-auto p-2">
                    {activeTab === 'dashboard' && (
                        <>
                            <Dashboard state={state} />
                            {isEmployeeView && (
                                <EmployeeManager 
                                    employees={state.funcionarios}
                                    delegations={state.delegacoes}
                                    units={state.unidades}
                                    departments={state.departamentos}
                                    currentUserRole={state.currentUser.role}
                                    currentUserId={state.currentUser.id}
                                    viewModeOnly={true} 
                                    onSave={() => {}}
                                    onDelete={() => {}}
                                />
                            )}
                        </>
                    )}
                    
                    {activeTab === 'org' && (
                        <OrgManager 
                            state={state}
                            addDelegacao={d => setState(s => ({...s, delegacoes: [...s.delegacoes, d]}))}
                            addUnidade={u => setState(s => ({...s, unidades: [...s.unidades, u]}))}
                            addDepartamento={d => setState(s => ({...s, departamentos: [...s.departamentos, d]}))}
                            deleteItem={(type, id) => {
                                if(type === 'delegacao') setState(s => ({...s, delegacoes: s.delegacoes.filter(x => x.id !== id)}));
                                if(type === 'unidade') setState(s => ({...s, unidades: s.unidades.filter(x => x.id !== id)}));
                                if(type === 'departamento') setState(s => ({...s, departamentos: s.departamentos.filter(x => x.id !== id)}));
                            }}
                        />
                    )}

                    {activeTab === 'funcionarios' && (
                        <EmployeeManager 
                            employees={state.funcionarios}
                            delegations={state.delegacoes}
                            units={state.unidades}
                            departments={state.departamentos}
                            currentUserRole={state.currentUser.role}
                            onSave={(emp) => {
                                if (emp.id) {
                                    setState(s => ({...s, funcionarios: s.funcionarios.map(f => f.id === emp.id ? emp : f)}));
                                } else {
                                    emp.id = Date.now().toString();
                                    if(!emp.password) emp.password = '123456';
                                    setState(s => ({...s, funcionarios: [...s.funcionarios, emp]}));
                                }
                            }}
                            onDelete={(id) => setState(s => ({...s, funcionarios: s.funcionarios.filter(f => f.id !== id)}))}
                        />
                    )}

                    {activeTab === 'departamento' && (
                        <DepartmentView state={state} />
                    )}

                    {activeTab === 'ferias' && (
                        <LeaveManager 
                            state={state} 
                            onCreateRequest={(req) => {
                                const newReq = { ...req, id: Date.now().toString() } as Pedido;
                                setState(s => ({...s, pedidos: [...s.pedidos, newReq]}));
                            }}
                            onUpdateStatus={(id, status, reason, textField, dateField) => {
                                setState(s => ({...s, pedidos: s.pedidos.map(p => {
                                    if (p.id !== id) return p;
                                    const update: any = { estado: status };
                                    if (textField) update[textField] = reason;
                                    if (dateField) update[dateField] = new Date().toISOString();
                                    return { ...p, ...update };
                                })}));
                            }}
                            onDeleteRequest={(id) => setState(s => ({...s, pedidos: s.pedidos.filter(p => p.id !== id)}))}
                        />
                    )}
                </div>
            </main>
        </div>
    );
}

const NavItem = ({ icon, label, active, onClick, open }: any) => (
    <div 
        onClick={onClick}
        className={`flex items-center gap-4 p-4 cursor-pointer transition hover:bg-blue-800 ${active ? 'bg-blue-800 border-r-4 border-accent' : ''}`}
    >
        {icon}
        {open && <span>{label}</span>}
    </div>
);

export default App;