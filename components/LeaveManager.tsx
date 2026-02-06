import React, { useState } from 'react';
import { Funcionario, Pedido, AppState, UserRole } from '../types';
import { Check, X, Calendar, Upload, FileText, AlertTriangle, Edit, Trash2, Clock, ShieldCheck, Briefcase } from 'lucide-react';

interface Props {
    state: AppState;
    onCreateRequest: (req: Partial<Pedido>) => void;
    onUpdateStatus: (id: string, status: any, reason?: string, field?: string, dateField?: string) => void;
    onDeleteRequest?: (id: string) => void;
}

const YEARS = Array.from({ length: 2060 - 2024 + 1 }, (_, i) => 2024 + i);
const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export const LeaveManager: React.FC<Props> = ({ state, onCreateRequest, onUpdateStatus, onDeleteRequest }) => {
    const [view, setView] = useState<'requests' | 'planner'>('requests');
    const [plannerYear, setPlannerYear] = useState(new Date().getFullYear());
    
    // Modal State
    const [modalOpen, setModalOpen] = useState(false);
    const [workflowModalOpen, setWorkflowModalOpen] = useState<string | null>(null); // ID do pedido para aprovar
    const [requestType, setRequestType] = useState<'FERIAS' | 'DESPENSA' | 'OUTROS'>('FERIAS');
    
    // Form States
    const [formData, setFormData] = useState<Partial<Pedido>>({});
    const [file, setFile] = useState<File | null>(null);
    const [parecerText, setParecerText] = useState('');

    const isEmployee = state.currentUser?.role === UserRole.FUNCIONARIO;
    const isAdmin = state.currentUser?.role === UserRole.ADMIN;
    const isGestor = state.currentUser?.role === UserRole.GESTOR;
    
    // Filtra pedidos baseados na role
    const visiblePedidos = state.pedidos.filter(p => {
        if (p.tipo === 'PLANO') return false;
        if (isAdmin || isGestor) return true;
        return p.funcionarioId === state.currentUser?.id;
    });

    const handlePlanClick = (emp: Funcionario, monthIndex: number) => {
        // Logic: Plan Vacation Month (PLANO)
        const isMine = emp.id === state.currentUser?.id;
        if (!isAdmin && !isGestor && !isMine) {
            return; 
        }

        const monthRef = monthIndex + 1;
        
        // Check if already planned (toggle off)
        const existingPlan = state.pedidos.find(p => 
            p.tipo === 'PLANO' && 
            p.funcionarioId === emp.id && 
            p.ano === plannerYear && 
            p.mesReferencia === monthRef
        );

        if (existingPlan) {
            if (onDeleteRequest) onDeleteRequest(existingPlan.id);
            return;
        }

        // Toggle On - Check Collision within Department
        if (emp.departamentoId) {
            const collision = state.pedidos.find(p => {
                if (p.tipo !== 'PLANO') return false;
                if (p.ano !== plannerYear) return false;
                if (p.mesReferencia !== monthRef) return false;
                
                const owner = state.funcionarios.find(f => f.id === p.funcionarioId);
                // Same department and NOT the same person
                return owner && owner.departamentoId === emp.departamentoId && owner.id !== emp.id;
            });

            if (collision) {
                const owner = state.funcionarios.find(f => f.id === collision.funcionarioId);
                alert(`Conflito! O colega ${owner?.nome} do mesmo departamento já escolheu este mês. Selecione outro.`);
                return;
            }
        }

        // Create Plan Entry
        onCreateRequest({
            tipo: 'PLANO',
            funcionarioId: emp.id,
            ano: plannerYear,
            mesReferencia: monthRef,
            estado: 'APROVADO', 
            dataCriacao: new Date().toISOString()
        });
    };

    const handleFormSubmit = () => {
        // Check constraints for Vacations
        if (requestType === 'FERIAS') {
            const startDate = new Date(formData.dataInicio || '');
            const month = startDate.getMonth() + 1;
            const year = startDate.getFullYear();
            
            // Verifica se tem plano aprovado para este mês
            const hasPlan = state.pedidos.find(p => 
                p.tipo === 'PLANO' && 
                p.funcionarioId === state.currentUser!.id && 
                p.ano === year && 
                p.mesReferencia === month
            );

            if (!hasPlan && !isAdmin) { // Admin can bypass
                alert("Você não tem férias planeadas para este mês no Plano Anual.");
                return;
            }
        }

        const payload: Partial<Pedido> = {
            ...formData,
            funcionarioId: state.currentUser!.id,
            estado: 'PENDENTE_GESTOR', // Inicia fluxo
            dataCriacao: new Date().toISOString()
        };

        if (file) {
            payload.anexoUrl = URL.createObjectURL(file); 
        }

        onCreateRequest(payload);
        setModalOpen(false);
        setFormData({});
        setFile(null);
    };

    const handleWorkflowAction = (action: 'APPROVE' | 'REJECT') => {
        if (!workflowModalOpen) return;
        const pedido = state.pedidos.find(p => p.id === workflowModalOpen);
        if (!pedido) return;

        let nextState = pedido.estado;
        let textField = '';
        let dateField = '';

        if (pedido.estado === 'PENDENTE_GESTOR') {
             if (action === 'APPROVE') nextState = 'PENDENTE_RH';
             else nextState = 'REJEITADO';
             textField = 'parecerGestor';
             dateField = 'dataParecerGestor';
        } else if (pedido.estado === 'PENDENTE_RH') {
             if (action === 'APPROVE') nextState = 'PENDENTE_REITORIA';
             else nextState = 'REJEITADO';
             textField = 'parecerRH';
             dateField = 'dataParecerRH';
        } else if (pedido.estado === 'PENDENTE_REITORIA') {
             if (action === 'APPROVE') nextState = 'APROVADO';
             else nextState = 'REJEITADO';
             textField = 'despachoReitoria';
             dateField = 'dataDespachoReitoria';
        }

        onUpdateStatus(pedido.id, nextState, parecerText, textField, dateField);
        setWorkflowModalOpen(null);
        setParecerText('');
    };

    const handleDelete = (id: string) => {
        if (window.confirm("Tem certeza que deseja apagar?") && onDeleteRequest) {
            onDeleteRequest(id);
        }
    };

    return (
        <div className="p-6">
             <div className="flex gap-6 mb-6 border-b">
                 <button onClick={() => setView('requests')} className={`pb-2 px-2 transition ${view === 'requests' ? 'border-b-4 border-primary font-bold text-primary' : 'text-gray-500'}`}>Solicitações & Pedidos</button>
                 <button onClick={() => setView('planner')} className={`pb-2 px-2 transition ${view === 'planner' ? 'border-b-4 border-primary font-bold text-primary' : 'text-gray-500'}`}>Plano de Férias (Até 2060)</button>
             </div>

             {view === 'requests' && (
                 <div>
                     <div className="mb-6 flex gap-3">
                         <button onClick={() => { setRequestType('FERIAS'); setFormData({tipo: 'FERIAS'}); setModalOpen(true); }} className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg shadow flex items-center gap-2">
                             <Calendar size={18}/> Pedir Férias
                         </button>
                         <button onClick={() => { setRequestType('DESPENSA'); setFormData({tipo: 'DESPENSA'}); setModalOpen(true); }} className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg shadow flex items-center gap-2">
                             <FileText size={18}/> Pedir Despensa
                         </button>
                         <button onClick={() => { setRequestType('OUTROS'); setFormData({tipo: 'OUTROS'}); setModalOpen(true); }} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow flex items-center gap-2">
                             <AlertTriangle size={18}/> Outros Pedidos
                         </button>
                     </div>

                     <div className="space-y-4">
                         {visiblePedidos.map(p => {
                             const emp = state.funcionarios.find(f => f.id === p.funcionarioId);
                             return (
                                 <div key={p.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-2 hover:shadow-md transition">
                                     <div className="flex justify-between items-start">
                                         <div className="flex items-center gap-4">
                                             <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white
                                                 ${p.tipo === 'FERIAS' ? 'bg-amber-500' : p.tipo === 'DESPENSA' ? 'bg-gray-500' : 'bg-blue-500'}
                                             `}>
                                                 {p.tipo.substring(0,1)}
                                             </div>
                                             <div>
                                                 <h4 className="font-bold text-gray-800">{p.tipo === 'OUTROS' ? 'OUTROS PEDIDOS' : p.tipo} <span className="text-gray-400 font-normal">| {emp?.nome}</span></h4>
                                                 <p className="text-sm text-gray-600">
                                                     {p.dataInicio} {p.dataFim ? `até ${p.dataFim}` : ''} 
                                                     {p.motivo ? ` • ${p.motivo}` : ''}
                                                 </p>
                                                 {p.anexoUrl && <span className="text-xs text-blue-600 underline cursor-pointer">Ver Anexo</span>}
                                             </div>
                                         </div>
                                         
                                         <div className="flex items-center gap-3">
                                             <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                 p.estado === 'APROVADO' ? 'bg-green-100 text-green-800' :
                                                 p.estado === 'REJEITADO' ? 'bg-red-100 text-red-800' :
                                                 'bg-yellow-100 text-yellow-800'
                                             }`}>
                                                 {p.estado.replace('_', ' ')}
                                             </span>

                                             {/* Workflow Actions */}
                                             {(isAdmin || isGestor) && p.estado !== 'APROVADO' && p.estado !== 'REJEITADO' && (
                                                 <button 
                                                    onClick={() => setWorkflowModalOpen(p.id)} 
                                                    className="bg-blue-100 text-blue-700 px-3 py-1 rounded text-xs font-bold flex items-center gap-1"
                                                 >
                                                     <Briefcase size={12}/> Analisar
                                                 </button>
                                             )}

                                             {(isAdmin || p.funcionarioId === state.currentUser?.id) && (
                                                <button onClick={() => handleDelete(p.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={18}/></button>
                                             )}
                                         </div>
                                     </div>
                                     
                                     {/* Progress Bar of Approval */}
                                     <div className="mt-2 pt-2 border-t border-gray-100 grid grid-cols-3 gap-2 text-xs">
                                        <div className={`p-1 rounded ${p.parecerGestor ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-400'}`}>
                                            <strong>Gestor Unidade:</strong> {p.parecerGestor || 'Pendente'}
                                        </div>
                                        <div className={`p-1 rounded ${p.parecerRH ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-400'}`}>
                                            <strong>RH:</strong> {p.parecerRH || 'Pendente'}
                                        </div>
                                        <div className={`p-1 rounded ${p.despachoReitoria ? (p.estado === 'APROVADO' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700') : 'bg-gray-50 text-gray-400'}`}>
                                            <strong>Reitoria:</strong> {p.despachoReitoria || 'Pendente'}
                                        </div>
                                     </div>
                                 </div>
                             );
                         })}
                         {visiblePedidos.length === 0 && (
                             <p className="text-gray-400 text-center py-10">Nenhum pedido encontrado.</p>
                         )}
                     </div>
                 </div>
             )}

             {view === 'planner' && (
                 <div>
                     <div className="mb-4 flex items-center gap-4 bg-white p-3 rounded shadow-sm inline-block">
                         <label className="font-bold text-gray-700">Ano do Plano:</label>
                         <select 
                            value={plannerYear} 
                            onChange={e => setPlannerYear(Number(e.target.value))}
                            className="border p-1 rounded font-mono"
                        >
                             {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                         </select>
                         <span className="text-xs text-gray-500 ml-2 bg-yellow-100 px-2 py-1 rounded">Nota: Funcionários do mesmo departamento não podem selecionar o mesmo mês.</span>
                     </div>

                     <div className="overflow-x-auto bg-white rounded-xl shadow border border-gray-200">
                         <table className="min-w-full text-sm">
                             <thead className="bg-gray-50">
                                 <tr>
                                     <th className="p-3 border text-left font-bold text-gray-600">Funcionário</th>
                                     <th className="p-3 border text-left font-bold text-gray-600">Departamento</th>
                                     {MONTHS.map(m => <th key={m} className="p-3 border text-center font-bold text-gray-600 w-16">{m}</th>)}
                                 </tr>
                             </thead>
                             <tbody className="divide-y">
                                 {state.funcionarios.map(f => {
                                     // Filter logic: Employees only see themselves or their department if Gestor
                                     const isMine = f.id === state.currentUser?.id;
                                     const isMyDept = isGestor && f.departamentoId === state.currentUser?.departamentoId;
                                     
                                     if (!isAdmin && !isMine && !isMyDept) return null;

                                     const deptName = state.departamentos.find(d => d.id === f.departamentoId)?.nome || '-';
                                     return (
                                        <tr key={f.id} className="hover:bg-gray-50">
                                            <td className="p-3 border font-medium text-gray-800">{f.nome}</td>
                                            <td className="p-3 border text-gray-500 text-xs">{deptName}</td>
                                            {MONTHS.map((m, idx) => {
                                                const monthNum = idx + 1;
                                                const plan = state.pedidos.find(p => 
                                                    p.tipo === 'PLANO' && 
                                                    p.funcionarioId === f.id && 
                                                    p.ano === plannerYear && 
                                                    p.mesReferencia === monthNum
                                                );
                                                
                                                const isClickable = isAdmin || isGestor || isMine;

                                                // Notification Visual: Month before
                                                const today = new Date();
                                                const isNotificationMonth = (today.getMonth() + 2) === monthNum && today.getFullYear() === plannerYear;

                                                return (
                                                    <td 
                                                        key={idx} 
                                                        onClick={() => isClickable && handlePlanClick(f, idx)}
                                                        className={`p-1 border text-center cursor-pointer transition relative h-10
                                                            ${plan ? 'bg-green-100 hover:bg-green-200' : 'hover:bg-gray-100'}
                                                            ${!isClickable ? 'cursor-not-allowed opacity-70' : ''}
                                                        `}
                                                    >
                                                        {plan && <Check className="mx-auto text-green-600" size={16}/>}
                                                        {plan && isNotificationMonth && (
                                                            <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-ping" title="Fazer Pedido Agora!"></div>
                                                        )}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                     );
                                 })}
                             </tbody>
                         </table>
                     </div>
                 </div>
             )}

             {/* Modal de Novo Pedido */}
             {modalOpen && (
                 <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 backdrop-blur-sm">
                     <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-lg">
                         <h3 className="font-bold text-xl mb-4 text-primary">
                             {requestType === 'FERIAS' ? 'Novo Pedido de Férias' : requestType === 'DESPENSA' ? 'Pedido de Despensa' : 'Outros Pedidos'}
                         </h3>
                         
                         <div className="space-y-4">
                             {requestType === 'OUTROS' && (
                                 <div>
                                     <label className="block text-sm font-bold text-gray-700 mb-1">Tipo de Pedido</label>
                                     <select className="w-full border p-2 rounded" onChange={e => setFormData({...formData, tipo: e.target.value as any})}>
                                         <option value="JUSTIFICACAO">Justificação de Falta</option>
                                         <option value="PATERNIDADE">Paternidade</option>
                                         <option value="MATERNIDADE">Maternidade</option>
                                         <option value="OUTROS">Outros</option>
                                     </select>
                                 </div>
                             )}

                             <div className="grid grid-cols-2 gap-4">
                                <div>
                                     <label className="block text-sm font-bold text-gray-700 mb-1">Data Início</label>
                                     <input 
                                        type="date" 
                                        className="w-full border p-2 rounded focus:ring-2 focus:ring-primary outline-none" 
                                        value={formData.dataInicio || ''}
                                        onChange={e => setFormData({...formData, dataInicio: e.target.value})} 
                                    />
                                </div>
                                {requestType === 'FERIAS' && (
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Data Fim</label>
                                        <input 
                                            type="date" 
                                            className="w-full border p-2 rounded focus:ring-2 focus:ring-primary outline-none" 
                                            value={formData.dataFim || ''}
                                            onChange={e => setFormData({...formData, dataFim: e.target.value})} 
                                        />
                                    </div>
                                )}
                             </div>

                             <div>
                                 <label className="block text-sm font-bold text-gray-700 mb-1">Motivo / Obs</label>
                                 <textarea 
                                    className="w-full border p-2 rounded focus:ring-2 focus:ring-primary outline-none" 
                                    rows={3}
                                    value={formData.motivo || ''}
                                    onChange={e => setFormData({...formData, motivo: e.target.value})} 
                                />
                             </div>

                             {(requestType === 'DESPENSA' || requestType === 'OUTROS') && (
                                 <div>
                                     <label className="block text-sm font-bold text-gray-700 mb-1">Anexar Documento</label>
                                     <input type="file" className="w-full border p-2 rounded bg-gray-50" onChange={e => setFile(e.target.files?.[0] || null)} />
                                 </div>
                             )}
                         </div>

                         <div className="flex justify-end gap-2 mt-6">
                             <button onClick={() => setModalOpen(false)} className="px-4 py-2 border rounded hover:bg-gray-50">Cancelar</button>
                             <button onClick={handleFormSubmit} className="px-6 py-2 bg-primary text-white rounded font-bold shadow hover:bg-blue-800">Enviar Pedido</button>
                         </div>
                     </div>
                 </div>
             )}

             {/* Modal de Workflow Aprovação */}
             {workflowModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md">
                        <h3 className="font-bold text-xl mb-4 text-primary flex items-center gap-2"><ShieldCheck/> Aprovação de Pedido</h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Você está analisando o pedido. Adicione seu parecer ou despacho.
                        </p>
                        <textarea 
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-primary outline-none"
                            rows={4}
                            placeholder="Escreva seu parecer ou despacho aqui..."
                            value={parecerText}
                            onChange={e => setParecerText(e.target.value)}
                        />
                        <div className="flex justify-end gap-2 mt-4">
                            <button onClick={() => setWorkflowModalOpen(null)} className="px-4 py-2 border rounded">Cancelar</button>
                            <button onClick={() => handleWorkflowAction('REJECT')} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">Rejeitar</button>
                            <button onClick={() => handleWorkflowAction('APPROVE')} className="px-4 py-2 bg-success text-white rounded hover:bg-green-600">Aprovar / Enviar</button>
                        </div>
                    </div>
                </div>
             )}
        </div>
    );
};