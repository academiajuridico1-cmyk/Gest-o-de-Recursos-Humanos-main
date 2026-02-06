import React, { useState, useEffect } from 'react';
import { Funcionario, Delegacao, UnidadeOrganica, Departamento, UserRole, DocType } from '../types';
import { calculateRetirementDetails, generateEmployeeCode, calculateAge, calculateServiceTime } from '../utils';
import { Plus, Edit, Trash2, Save, X, Download, User, Upload, Briefcase, FileText, Activity, Clock, Building, ArrowRight, Award, History, Eye } from 'lucide-react';

interface Props {
    employees: Funcionario[];
    delegations: Delegacao[];
    units: UnidadeOrganica[];
    departments: Departamento[];
    onSave: (emp: Funcionario) => void;
    onDelete: (id: string) => void;
    currentUserRole: UserRole;
    currentUserId?: string;
    viewModeOnly?: boolean; // Se true, força o modal a abrir em modo leitura para o usuário atual
}

const initialEmp: Partial<Funcionario> = {
    nome: '', apelido: '', sexo: 'M', dataNascimento: '',
    nivelAcademico: 'Licenciatura',
    regime: 'Efectivo',
    documentos: [],
    classeProgressao: '1',
    escalaoPromocao: 'E',
    cargoChefia: false,
    nomeCargo: '',
    dataInicioCargo: '',
    cargoCessado: '',
    dataFimCargo: '',
    dataIngressoEstado: '',
    dataNomeacao: '',
    delegacaoId: '',
    unidadeId: '',
    departamentoId: '',
    departamentoAnteriorId: ''
};

export const EmployeeManager: React.FC<Props> = ({ employees, delegations, units, departments, onSave, onDelete, currentUserRole, currentUserId, viewModeOnly }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEmp, setEditingEmp] = useState<Partial<Funcionario>>(initialEmp);
    const [tab, setTab] = useState(0); 
    const [filter, setFilter] = useState('');
    
    // Se estiver em modo de visualização única (Painel do Funcionário)
    useEffect(() => {
        if (viewModeOnly && currentUserId) {
            const me = employees.find(e => e.id === currentUserId);
            if (me) {
                setEditingEmp(me);
                setIsModalOpen(true); // Abre automaticamente ou renderiza inline dependendo do design. Aqui usaremos o modal para manter consistência.
            }
        }
    }, [viewModeOnly, currentUserId, employees]);

    // Lógica direta de filtro para os selects
    const filteredUnits = units.filter(u => u.delegacaoId === editingEmp.delegacaoId);
    const filteredDepts = departments.filter(d => d.unidadeId === editingEmp.unidadeId);

    const isUnitDisabled = !editingEmp.delegacaoId;
    const isDeptDisabled = !editingEmp.unidadeId;
    
    // Read Only Logic
    const isReadOnly = viewModeOnly || (currentUserRole === UserRole.FUNCIONARIO && editingEmp.id === currentUserId);

    const handleSave = () => {
        if (isReadOnly) return;

        // Validation Changed: Removed NUIT check, Added Email check
        if (!editingEmp.nome || !editingEmp.email || !editingEmp.dataNascimento) {
            alert("Preencha campos obrigatórios: Nome, Email, Data Nascimento");
            return;
        }

        // Auto Generate Code logic
        if (editingEmp.departamentoId) {
            const dept = departments.find(d => d.id === editingEmp.departamentoId);
            const yearDate = editingEmp.dataIngressoEstado || new Date().toISOString();
            const code = generateEmployeeCode(editingEmp.nome, dept, yearDate, employees);
            editingEmp.codigo = code;
        }

        if (!editingEmp.id) {
            editingEmp.senhaTemporaria = true;
            editingEmp.role = UserRole.FUNCIONARIO;
            editingEmp.ativo = true;
            alert(`Simulação: Email enviado para ${editingEmp.email || 'N/A'} com link de login e senha temporária.`);
        }

        onSave(editingEmp as Funcionario);
        setIsModalOpen(false);
        setEditingEmp(initialEmp);
    };

    // Calculations
    const age = calculateAge(editingEmp.dataNascimento || '');
    const retirementDetails = calculateRetirementDetails(
        editingEmp.dataNascimento || '', 
        editingEmp.dataIngressoEstado || '', 
        editingEmp.dataNomeacao || ''
    );
    
    const timeContract = calculateServiceTime(editingEmp.dataIngressoEstado || '');
    const timeNominated = calculateServiceTime(editingEmp.dataNomeacao || '');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, tipo: DocType) => {
        if (isReadOnly) return;
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const newDoc = {
                id: Date.now().toString(),
                nome: file.name,
                tipo: tipo,
                dataUpload: new Date().toISOString(),
                url: URL.createObjectURL(file)
            };
            setEditingEmp(prev => ({
                ...prev,
                documentos: [...(prev.documentos || []), newDoc]
            }));
        }
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (isReadOnly) return;
        if (e.target.files && e.target.files[0]) {
            setEditingEmp({...editingEmp, fotoUrl: URL.createObjectURL(e.target.files[0])});
        }
    };
    
    const handleDownload = (docUrl: string, docName: string) => {
        const link = document.createElement('a');
        link.href = docUrl;
        link.download = docName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Se for modo "apenas visualização" (dashboard do funcionário), não mostrar a lista, apenas o modal (controlado pelo useEffect)
    if (viewModeOnly && !isModalOpen) return <div className="p-10 text-center">Carregando perfil...</div>;

    return (
        <div className="p-6">
            {!viewModeOnly && (
                <>
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-800">Gestão de Recursos Humanos</h2>
                        {currentUserRole !== UserRole.FUNCIONARIO && (
                            <button onClick={() => { setEditingEmp(initialEmp); setIsModalOpen(true); }} className="bg-primary hover:bg-blue-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow transition">
                                <Plus size={18} /> Adicionar Funcionário
                            </button>
                        )}
                    </div>

                    <div className="bg-white p-4 rounded-lg shadow mb-6">
                         <input 
                            type="text" 
                            placeholder="🔍 Pesquisar por nome, código ou departamento..." 
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {employees.filter(e => e.nome.toLowerCase().includes(filter.toLowerCase())).map(emp => {
                             const deptName = departments.find(d => d.id === emp.departamentoId)?.nome || 'Sem Departamento';
                             return (
                                <div key={emp.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition border border-gray-100">
                                    <div className="p-4 flex items-center gap-4 border-b">
                                        <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden border-2 border-primary">
                                            {emp.fotoUrl ? <img src={emp.fotoUrl} alt={emp.nome} className="w-full h-full object-cover" /> : <User size={32} className="text-gray-400"/>}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-lg text-gray-800">{emp.nome} {emp.apelido}</h3>
                                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded font-mono">{emp.codigo}</span>
                                        </div>
                                    </div>
                                    <div className="p-4 space-y-2 text-sm text-gray-600">
                                        <p className="flex items-center gap-2"><Briefcase size={16}/> {deptName}</p>
                                        <p className="flex items-center gap-2"><Activity size={16}/> {emp.regime} {emp.regime !== 'Efectivo' && `(${emp.proveniencia})`}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 flex justify-end gap-2">
                                        <button onClick={() => { setEditingEmp(emp); setIsModalOpen(true); }} className="text-primary hover:text-blue-900 font-medium text-sm flex items-center gap-1">
                                            {currentUserRole === UserRole.FUNCIONARIO ? <Eye size={16}/> : <Edit size={16} />} 
                                            {currentUserRole === UserRole.FUNCIONARIO ? 'Visualizar' : 'Detalhes'}
                                        </button>
                                        {currentUserRole === UserRole.ADMIN && (
                                            <button onClick={() => onDelete(emp.id)} className="text-red-500 hover:text-red-700 font-medium text-sm flex items-center gap-1">
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                             );
                        })}
                    </div>
                </>
            )}

            {isModalOpen && (
                <div className={`${viewModeOnly ? '' : 'fixed inset-0 bg-black bg-opacity-60'} flex items-center justify-center z-50 backdrop-blur-sm`} onClick={() => !viewModeOnly && setIsModalOpen(false)}>
                    <div className={`bg-white rounded-xl shadow-2xl w-full max-w-5xl ${viewModeOnly ? 'min-h-screen shadow-none' : 'h-[90vh]'} flex flex-col`} onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center p-6 border-b bg-gray-50 rounded-t-xl">
                            <div>
                                <h3 className="text-2xl font-bold text-primary">
                                    {isReadOnly ? 'Meu Perfil' : (editingEmp.id ? 'Ficha do Funcionário' : 'Novo Funcionário')}
                                </h3>
                                <p className="text-sm text-gray-500">
                                    {isReadOnly ? 'Visualize suas informações e baixe documentos.' : 'Preencha todos os dados obrigatórios.'}
                                </p>
                            </div>
                            {!viewModeOnly && <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={28} /></button>}
                        </div>
                        
                        <div className="flex border-b px-6 bg-white sticky top-0 z-10">
                            {[
                                { id: 0, label: 'Dados Pessoais', icon: <User size={18}/> },
                                { id: 1, label: 'Dados Profissionais', icon: <Briefcase size={18}/> },
                                { id: 2, label: 'Evolução', icon: <Activity size={18}/> },
                                { id: 3, label: 'Documentos & Contactos', icon: <FileText size={18}/> }
                            ].map((t) => (
                                <button 
                                    key={t.id}
                                    onClick={() => setTab(t.id)}
                                    className={`flex items-center gap-2 px-6 py-4 font-medium transition ${tab === t.id ? 'border-b-4 border-primary text-primary bg-blue-50' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    {t.icon} {t.label}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
                            <fieldset disabled={isReadOnly} className="contents">
                                <div className="grid grid-cols-12 gap-6">
                                    {tab === 0 && (
                                        <>
                                            <div className="col-span-12 md:col-span-3 flex flex-col items-center p-4 bg-white rounded-lg shadow border">
                                                <div className="w-32 h-32 rounded-full bg-gray-200 border-4 border-white shadow mb-4 overflow-hidden relative">
                                                    {editingEmp.fotoUrl ? 
                                                        <img src={editingEmp.fotoUrl} className="w-full h-full object-cover" /> : 
                                                        <User size={48} className="text-gray-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"/>
                                                    }
                                                </div>
                                                {!isReadOnly && (
                                                    <label className="cursor-pointer bg-primary text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition">
                                                        Carregar Foto
                                                        <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange}/>
                                                    </label>
                                                )}
                                                {editingEmp.dataNascimento && (
                                                    <div className="mt-4 text-center w-full bg-blue-50 p-2 rounded">
                                                        <p className="text-xs text-gray-500 uppercase">Idade</p>
                                                        <p className="text-xl font-bold text-primary">{age} Anos</p>
                                                        <p className="text-[10px] text-red-500 mt-1">
                                                            *Prova de vida mês {new Date(editingEmp.dataNascimento).getMonth() + 1}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="col-span-12 md:col-span-9 grid grid-cols-2 gap-4 bg-white p-6 rounded-lg shadow border">
                                                <div className="col-span-2"><h4 className="font-bold text-gray-700 border-b pb-2 mb-2">Identificação</h4></div>
                                                <input className="input-field" placeholder="Primeiro Nome" value={editingEmp.nome || ''} onChange={e => setEditingEmp({...editingEmp, nome: e.target.value})} />
                                                <input className="input-field" placeholder="Apelido" value={editingEmp.apelido || ''} onChange={e => setEditingEmp({...editingEmp, apelido: e.target.value})} />
                                                
                                                <select className="input-field" value={editingEmp.sexo} onChange={e => setEditingEmp({...editingEmp, sexo: e.target.value as any})}>
                                                    <option value="M">Masculino</option>
                                                    <option value="F">Feminino</option>
                                                </select>
                                                
                                                <div className="flex flex-col">
                                                    <label className="text-xs text-gray-500 ml-1">Data Nascimento</label>
                                                    <input type="date" className="input-field" value={editingEmp.dataNascimento || ''} onChange={e => setEditingEmp({...editingEmp, dataNascimento: e.target.value})} />
                                                </div>

                                                <input className="input-field" placeholder="Naturalidade" value={editingEmp.naturalidade || ''} onChange={e => setEditingEmp({...editingEmp, naturalidade: e.target.value})} />
                                                <input className="input-field" placeholder="Província" value={editingEmp.provincia || ''} onChange={e => setEditingEmp({...editingEmp, provincia: e.target.value})} />
                                                
                                                <div className="col-span-2 grid grid-cols-2 gap-4 mt-2">
                                                    <input className="input-field" placeholder="Nome do Pai" value={editingEmp.nomePai || ''} onChange={e => setEditingEmp({...editingEmp, nomePai: e.target.value})} />
                                                    <input className="input-field" placeholder="Nome da Mãe" value={editingEmp.nomeMae || ''} onChange={e => setEditingEmp({...editingEmp, nomeMae: e.target.value})} />
                                                </div>

                                                <div className="col-span-2"><h4 className="font-bold text-gray-700 border-b pb-2 mb-2 mt-4">Documentos Civis & Académicos</h4></div>
                                                <input className="input-field" placeholder="BI / Passaporte" value={editingEmp.bi || ''} onChange={e => setEditingEmp({...editingEmp, bi: e.target.value})} />
                                                {/* NUIT Removed */}
                                                
                                                <select className="input-field col-span-2" value={editingEmp.nivelAcademico} onChange={e => setEditingEmp({...editingEmp, nivelAcademico: e.target.value as any})}>
                                                    <option value="Elementar">Elementar</option>
                                                    <option value="Medio">Médio</option>
                                                    <option value="Licenciatura">Licenciatura</option>
                                                    <option value="Mestrado">Mestrado</option>
                                                    <option value="Doutoramento">Doutoramento</option>
                                                </select>
                                            </div>
                                        </>
                                    )}

                                    {tab === 1 && (
                                        <div className="col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="bg-white p-6 rounded-lg shadow border space-y-4">
                                                <h4 className="font-bold text-gray-700 border-b pb-2 flex items-center gap-2"><Building size={18}/> Colocação & Hierarquia</h4>
                                                
                                                <div className="space-y-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                                    <div>
                                                        <label className="text-xs text-blue-800 font-bold mb-1 block uppercase">1. Delegação</label>
                                                        <select 
                                                            className="input-field w-full" 
                                                            value={editingEmp.delegacaoId || ''} 
                                                            onChange={e => setEditingEmp(prev => ({...prev, delegacaoId: e.target.value, unidadeId: '', departamentoId: ''}))}
                                                        >
                                                            <option value="">Selecione Delegação</option>
                                                            {delegations.map(d => <option key={d.id} value={d.id}>{d.nome}</option>)}
                                                        </select>
                                                    </div>

                                                    <div>
                                                        <label className="text-xs text-blue-800 font-bold mb-1 block uppercase">2. Unidade Orgânica</label>
                                                        <select 
                                                            className={`input-field w-full ${isUnitDisabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white'}`}
                                                            disabled={isUnitDisabled} 
                                                            value={editingEmp.unidadeId || ''} 
                                                            onChange={e => setEditingEmp(prev => ({...prev, unidadeId: e.target.value, departamentoId: ''}))}
                                                        >
                                                            <option value="">{isUnitDisabled ? '↳ Selecione a Delegação Primeiro' : filteredUnits.length === 0 ? '⚠️ Nenhuma Unidade' : 'Selecione Unidade'}</option>
                                                            {filteredUnits.map(u => <option key={u.id} value={u.id}>{u.nome}</option>)}
                                                        </select>
                                                    </div>

                                                    <div>
                                                        <label className="text-xs text-blue-800 font-bold mb-1 block uppercase">3. Departamento Actual</label>
                                                        <select 
                                                            className={`input-field w-full ${isDeptDisabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white'}`}
                                                            disabled={isDeptDisabled} 
                                                            value={editingEmp.departamentoId || ''} 
                                                            onChange={e => setEditingEmp(prev => ({...prev, departamentoId: e.target.value}))}
                                                        >
                                                            <option value="">{isDeptDisabled ? '↳ Selecione a Unidade Primeiro' : filteredDepts.length === 0 ? '⚠️ Nenhum Departamento' : 'Selecione Departamento'}</option>
                                                            {filteredDepts.map(d => <option key={d.id} value={d.id}>{d.nome}</option>)}
                                                        </select>
                                                    </div>
                                                </div>
                                                    
                                                <div className="mt-4 pt-4 border-t">
                                                    <label className="text-xs text-gray-500 font-bold mb-1 block uppercase flex items-center gap-1"><ArrowRight size={12}/> Departamento Anterior</label>
                                                    <select className="input-field w-full bg-gray-50" value={editingEmp.departamentoAnteriorId || ''} onChange={e => setEditingEmp({...editingEmp, departamentoAnteriorId: e.target.value})}>
                                                        <option value="">Nenhum / Não aplicável</option>
                                                        {departments.map(d => {
                                                            const unit = units.find(u => u.id === d.unidadeId);
                                                            return (
                                                                <option key={d.id} value={d.id}>{d.nome} {unit ? `(${unit.nome})` : ''}</option>
                                                            );
                                                        })}
                                                    </select>
                                                    <input className="input-field w-full mt-2" placeholder="Carreira / Categoria Profissional" value={editingEmp.carreira || ''} onChange={e => setEditingEmp({...editingEmp, carreira: e.target.value})} />
                                                </div>
                                            </div>

                                            <div className="bg-white p-6 rounded-lg shadow border space-y-4">
                                                <h4 className="font-bold text-gray-700 border-b pb-2">Regime & Tempo de Serviço</h4>
                                                
                                                <select className="input-field w-full" value={editingEmp.regime} onChange={e => setEditingEmp({...editingEmp, regime: e.target.value as any})}>
                                                    <option value="Efectivo">Efectivo</option>
                                                    <option value="Transferencia">Transferência</option>
                                                    <option value="Mobilidade">Mobilidade</option>
                                                    <option value="Destacado">Destacado</option>
                                                </select>

                                                {editingEmp.regime !== 'Efectivo' && (
                                                    <input className="input-field w-full bg-yellow-50 border-yellow-200" placeholder="Proveniência" value={editingEmp.proveniencia || ''} onChange={e => setEditingEmp({...editingEmp, proveniencia: e.target.value})} />
                                                )}

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="text-xs text-gray-500 font-bold">Data Ingresso (Contrato)</label>
                                                        <input type="date" className="input-field w-full" value={editingEmp.dataIngressoEstado || ''} onChange={e => setEditingEmp({...editingEmp, dataIngressoEstado: e.target.value})} />
                                                        <p className="text-xs text-gray-400 mt-1 flex items-center gap-1"><Clock size={10}/> {timeContract.years} Anos, {timeContract.months} Meses</p>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs text-gray-500 font-bold">Data Nomeação</label>
                                                        <input type="date" className="input-field w-full" value={editingEmp.dataNomeacao || ''} onChange={e => setEditingEmp({...editingEmp, dataNomeacao: e.target.value})} />
                                                        <p className="text-xs text-gray-400 mt-1 flex items-center gap-1"><Clock size={10}/> {timeNominated.years} Anos, {timeNominated.months} Meses</p>
                                                    </div>
                                                </div>

                                                <div className="bg-blue-50 p-4 rounded border border-blue-100 mt-4">
                                                    <h5 className="font-bold text-blue-900 border-b border-blue-200 pb-1 mb-2 flex items-center gap-2"><Clock size={16}/> Previsão de Reforma</h5>
                                                    {retirementDetails ? (
                                                        <div className="space-y-2 text-sm">
                                                            <div className="flex justify-between items-center text-gray-600">
                                                                <span>Por Idade (60 anos):</span>
                                                                <span className="font-mono bg-white px-1 rounded">{retirementDetails.byAge}</span>
                                                            </div>
                                                            <div className="flex justify-between items-center text-gray-600">
                                                                <span>Por Tempo de Serviço (35 anos):</span>
                                                                <span className="font-mono bg-white px-1 rounded">{retirementDetails.byService}</span>
                                                            </div>
                                                            <div className="mt-2 pt-2 border-t border-blue-200 flex justify-between items-center bg-blue-100 p-2 rounded">
                                                                <span className="font-bold text-blue-800">Data Prevista:</span>
                                                                <span className="text-lg font-bold text-primary">{retirementDetails.final}</span>
                                                            </div>
                                                            <p className="text-[10px] text-blue-600 text-right mt-1 italic">Critério Aplicado: {retirementDetails.criterion}</p>
                                                        </div>
                                                    ) : (
                                                        <p className="text-xs text-blue-600 italic">Introduza a Data de Nascimento para ver a previsão.</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {tab === 2 && (
                                        <div className="col-span-12 bg-white p-6 rounded-lg shadow border grid grid-cols-2 gap-6">
                                            <div>
                                                <h4 className="font-bold text-gray-700 border-b pb-2 mb-4">Carreira & Progressão</h4>
                                                <div className="mb-4">
                                                    <label className="block text-sm text-gray-600 mb-1">Mudança de Carreira</label>
                                                    <input className="input-field w-full" placeholder="Ex: Auxiliar -> Técnico" value={editingEmp.carreira || ''} onChange={e => setEditingEmp({...editingEmp, carreira: e.target.value})} />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-sm text-gray-600 mb-1">Promoção (Escalão)</label>
                                                        <select className="input-field w-full" value={editingEmp.escalaoPromocao} onChange={e => setEditingEmp({...editingEmp, escalaoPromocao: e.target.value as any})}>
                                                            {['E','D','C','B','A'].map(o => <option key={o} value={o}>{o}</option>)}
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-600 mb-1">Progressão (Classe)</label>
                                                        <select className="input-field w-full" value={editingEmp.classeProgressao} onChange={e => setEditingEmp({...editingEmp, classeProgressao: e.target.value as any})}>
                                                            {['1','2','3'].map(o => <option key={o} value={o}>{o}</option>)}
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="space-y-6">
                                                <div>
                                                    <h4 className="font-bold text-gray-700 border-b pb-2 mb-4 flex items-center gap-2">
                                                        <Award size={18}/> Cargos de Chefia Actual
                                                    </h4>
                                                    <div className="flex items-center gap-2 mb-4">
                                                        <input type="checkbox" id="chefia" className="w-5 h-5 text-primary" checked={editingEmp.cargoChefia} onChange={e => setEditingEmp({...editingEmp, cargoChefia: e.target.checked})} />
                                                        <label htmlFor="chefia" className="font-medium text-gray-700">Exerce Cargo de Chefia (Atualmente)?</label>
                                                    </div>
                                                    {editingEmp.cargoChefia && (
                                                        <div className="bg-blue-50 p-4 rounded border border-blue-100 space-y-3 animation-fade-in">
                                                            <div>
                                                                <label className="block text-xs font-bold text-blue-800 mb-1">Nome do Cargo</label>
                                                                <input 
                                                                    className="input-field w-full border-blue-300 ring-1 ring-blue-100" 
                                                                    placeholder="Ex: Chefe de Repartição" 
                                                                    value={editingEmp.nomeCargo || ''} 
                                                                    onChange={e => setEditingEmp({...editingEmp, nomeCargo: e.target.value})} 
                                                                    autoFocus 
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-xs font-bold text-blue-800 mb-1">Data Início Funções</label>
                                                                <input 
                                                                    type="date"
                                                                    className="input-field w-full border-blue-300"
                                                                    value={editingEmp.dataInicioCargo || ''}
                                                                    onChange={e => setEditingEmp({...editingEmp, dataInicioCargo: e.target.value})}
                                                                />
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="pt-4 border-t border-gray-200">
                                                     <h4 className="font-bold text-gray-700 border-b pb-2 mb-4 flex items-center gap-2">
                                                        <History size={18}/> Cessação de Funções (Histórico)
                                                    </h4>
                                                    <div className="bg-gray-50 p-4 rounded border border-gray-200 space-y-3">
                                                        <p className="text-xs text-gray-500 mb-2">Preencha quando uma função de chefia terminar.</p>
                                                        <div>
                                                            <label className="block text-xs font-bold text-gray-600 mb-1">Cargo que Exercia (Cessado)</label>
                                                            <input 
                                                                className="input-field w-full bg-white" 
                                                                placeholder="Ex: Chefe de Secretaria (Anterior)" 
                                                                value={editingEmp.cargoCessado || ''} 
                                                                onChange={e => setEditingEmp({...editingEmp, cargoCessado: e.target.value})} 
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-xs font-bold text-gray-600 mb-1">Data de Cessação</label>
                                                            <input 
                                                                type="date"
                                                                className="input-field w-full bg-white"
                                                                value={editingEmp.dataFimCargo || ''}
                                                                onChange={e => setEditingEmp({...editingEmp, dataFimCargo: e.target.value})}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {tab === 3 && (
                                        <div className="col-span-12 grid grid-cols-2 gap-6">
                                            <div className="bg-white p-6 rounded-lg shadow border space-y-4">
                                                <h4 className="font-bold text-gray-700 border-b pb-2">Contactos</h4>
                                                <input className="input-field w-full" placeholder="Email" type="email" value={editingEmp.email || ''} onChange={e => setEditingEmp({...editingEmp, email: e.target.value})} />
                                                <input className="input-field w-full" placeholder="Telefone" value={editingEmp.telefone || ''} onChange={e => setEditingEmp({...editingEmp, telefone: e.target.value})} />
                                                <textarea className="input-field w-full" rows={3} placeholder="Endereço Completo" value={editingEmp.endereco || ''} onChange={e => setEditingEmp({...editingEmp, endereco: e.target.value})} />
                                                {!isReadOnly && <div className="bg-yellow-50 p-3 rounded text-sm text-yellow-800">Ao salvar novo funcionário, será enviado um email com a <strong>Senha Temporária</strong>.</div>}
                                            </div>
                                            <div className="bg-white p-6 rounded-lg shadow border">
                                                <h4 className="font-bold text-gray-700 border-b pb-2 mb-4">Repositório Digital</h4>
                                                <div className="space-y-4 mb-6">
                                                    {Object.values(DocType).map(type => (
                                                        <div key={type} className="flex justify-between items-center bg-gray-50 p-2 rounded hover:bg-gray-100">
                                                            <span className="text-sm font-medium text-gray-600">{type}</span>
                                                            {!isReadOnly && <label className="cursor-pointer text-primary hover:text-blue-800 flex items-center gap-1 text-xs font-bold uppercase"><Upload size={14}/> Enviar <input type="file" className="hidden" onChange={(e) => handleFileChange(e, type)} /></label>}
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="max-h-40 overflow-y-auto">
                                                    {editingEmp.documentos?.map((doc, idx) => (
                                                        <div key={idx} className="flex justify-between items-center text-sm p-2 border-b last:border-0">
                                                            <div className="flex items-center gap-2 truncate"><FileText size={14} className="text-gray-400"/><span className="truncate max-w-[150px]">{doc.nome}</span><span className="text-xs bg-gray-200 px-1 rounded">{doc.tipo}</span></div>
                                                            <button onClick={() => handleDownload(doc.url, doc.nome)} className="text-blue-500 hover:text-blue-700 flex items-center gap-1">
                                                                <Download size={14}/> {isReadOnly && "Baixar"}
                                                            </button>
                                                        </div>
                                                    ))}
                                                    {(!editingEmp.documentos || editingEmp.documentos.length === 0) && <p className="text-center text-gray-400 text-sm italic">Nenhum documento anexado.</p>}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </fieldset>
                        </div>

                        {!isReadOnly && (
                            <div className="p-4 border-t bg-white rounded-b-xl flex justify-end gap-3">
                                <button onClick={() => setIsModalOpen(false)} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 font-medium">Cancelar (Esc)</button>
                                <button onClick={handleSave} className="px-8 py-2 bg-success hover:bg-green-600 text-white rounded-lg font-bold flex items-center gap-2 shadow-lg transform transition active:scale-95"><Save size={18} /> Salvar Dados</button>
                            </div>
                        )}
                        {isReadOnly && !viewModeOnly && (
                             <div className="p-4 border-t bg-white rounded-b-xl flex justify-end gap-3">
                                <button onClick={() => setIsModalOpen(false)} className="px-6 py-2 bg-primary text-white rounded-lg font-medium">Fechar</button>
                            </div>
                        )}
                    </div>
                </div>
            )}
            <style>{`
                .input-field {
                    @apply border border-gray-300 rounded p-2 focus:ring-2 focus:ring-primary focus:border-transparent outline-none w-full text-gray-700 disabled:bg-gray-100 disabled:text-gray-500;
                }
                .animation-fade-in {
                    animation: fadeIn 0.3s ease-in-out;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-5px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};