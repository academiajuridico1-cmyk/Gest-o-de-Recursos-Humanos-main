import React, { useState } from 'react';
import { Delegacao, UnidadeOrganica, Departamento } from '../types';
import { Plus, Trash2, ChevronRight, Search, FolderPlus, Building2, Filter, Layers } from 'lucide-react';

interface Props {
    state: any;
    addDelegacao: (d: Delegacao) => void;
    addUnidade: (u: UnidadeOrganica) => void;
    addDepartamento: (d: Departamento) => void;
    deleteItem: (type: 'delegacao' | 'unidade' | 'departamento', id: string) => void;
}

export const OrgManager: React.FC<Props> = ({ state, addDelegacao, addUnidade, addDepartamento, deleteItem }) => {
    const [modal, setModal] = useState<{ type: string, parentId?: string } | null>(null);
    const [name, setName] = useState('');
    const [filter, setFilter] = useState('');
    const [delegationFilter, setDelegationFilter] = useState('');
    const [deptFilter, setDeptFilter] = useState('');

    // Wizard states for Global Add
    const [wizardDelId, setWizardDelId] = useState('');
    const [wizardUniId, setWizardUniId] = useState('');

    const handleSave = () => {
        if (!name) return;
        const id = Date.now().toString();

        if (modal?.type === 'delegacao') {
            addDelegacao({ id, nome: name, endereco: 'Endereço Exemplo', instituicaoId: state.instituicao.id });
        } else if (modal?.type === 'unidade') {
            addUnidade({ id, nome: name, delegacaoId: modal.parentId! });
        } else if (modal?.type === 'departamento') {
            addDepartamento({ id, nome: name, unidadeId: modal.parentId! });
        } else if (modal?.type === 'global_unidade') {
             if (!wizardDelId) {
                 alert("Selecione a Delegação");
                 return;
             }
             addUnidade({ id, nome: name, delegacaoId: wizardDelId });
        } else if (modal?.type === 'global_departamento') {
             if (!wizardUniId) {
                 alert("Selecione a Unidade Orgânica");
                 return;
             }
             addDepartamento({ id, nome: name, unidadeId: wizardUniId });
        }
        
        setModal(null);
        setName('');
        setWizardDelId('');
        setWizardUniId('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleSave();
        if (e.key === 'Escape') setModal(null);
    };

    // Derived Lists for Filters
    const availableDepts = state.departamentos.filter((dp: Departamento) => {
        if (!delegationFilter) return true;
        const unit = state.unidades.find((u: UnidadeOrganica) => u.id === dp.unidadeId);
        return unit && unit.delegacaoId === delegationFilter;
    });

    // Filter logic
    const filterText = filter.toLowerCase();
    const filteredDelegacoes = state.delegacoes.filter((d: Delegacao) => {
        // Filter by Delegation Dropdown
        if (delegationFilter && d.id !== delegationFilter) return false;

        // Check Department Dropdown
        if (deptFilter) {
            const units = state.unidades.filter((u: UnidadeOrganica) => u.delegacaoId === d.id);
            const hasDept = units.some((u: UnidadeOrganica) => {
                 const depts = state.departamentos.filter((dp: Departamento) => dp.unidadeId === u.id);
                 return depts.some((dp: Departamento) => dp.id === deptFilter);
            });
            if (!hasDept) return false;
        }

        if (!filter) return true;
        
        // Text Search Logic
        if (d.nome.toLowerCase().includes(filterText)) return true;
        const units = state.unidades.filter((u: UnidadeOrganica) => u.delegacaoId === d.id);
        const hasUnit = units.some((u: UnidadeOrganica) => {
             if (u.nome.toLowerCase().includes(filterText)) return true;
             const depts = state.departamentos.filter((dp: Departamento) => dp.unidadeId === u.id);
             return depts.some((dp: Departamento) => dp.nome.toLowerCase().includes(filterText));
        });
        return hasUnit;
    });

    const getWizardUnits = () => {
        return state.unidades.filter((u: UnidadeOrganica) => u.delegacaoId === wizardDelId);
    };

    const getModalTitle = () => {
        switch(modal?.type) {
            case 'delegacao': return 'Nova Delegação';
            case 'global_unidade': return 'Nova Unidade Orgânica';
            case 'global_departamento': return 'Novo Departamento';
            default: return `Adicionar ${modal?.type}`;
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Estrutura Orgânica</h2>
                <div className="flex gap-2">
                     <button onClick={() => setModal({ type: 'delegacao' })} className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow hover:bg-blue-800 transition">
                        <Plus size={18} /> Nova Delegação
                    </button>
                    <button onClick={() => setModal({ type: 'global_unidade' })} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow hover:bg-indigo-700 transition">
                        <Layers size={18} /> Nova Unidade
                    </button>
                    <button onClick={() => setModal({ type: 'global_departamento' })} className="bg-secondary text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow hover:bg-blue-700 transition">
                        <FolderPlus size={18} /> Novo Departamento
                    </button>
                </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div className="relative">
                     <Search className="absolute left-3 top-3 text-gray-400" size={20}/>
                     <input 
                        type="text" 
                        placeholder="Pesquisar..." 
                        className="w-full pl-10 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                    />
                 </div>
                 <div className="relative">
                     <Filter className="absolute left-3 top-3 text-gray-400" size={20}/>
                     <select 
                        className="w-full pl-10 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none appearance-none bg-white"
                        value={delegationFilter}
                        onChange={e => { setDelegationFilter(e.target.value); setDeptFilter(''); }}
                     >
                         <option value="">Todas Delegações</option>
                         {state.delegacoes.map((d: Delegacao) => <option key={d.id} value={d.id}>{d.nome}</option>)}
                     </select>
                 </div>
                 <div className="relative">
                     <Filter className="absolute left-3 top-3 text-gray-400" size={20}/>
                     <select 
                        className="w-full pl-10 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none appearance-none bg-white"
                        value={deptFilter}
                        onChange={e => setDeptFilter(e.target.value)}
                     >
                         <option value="">Todos Departamentos</option>
                         {availableDepts.map((d: Departamento) => <option key={d.id} value={d.id}>{d.nome}</option>)}
                     </select>
                 </div>
            </div>

            <div className="space-y-4">
                {filteredDelegacoes.map((del: Delegacao) => (
                    <div key={del.id} className="border border-gray-200 rounded-lg bg-white p-4 shadow-sm">
                        <div className="flex justify-between items-center border-b pb-2 mb-2 bg-gray-50 -mx-4 px-4 py-2 rounded-t-lg">
                            <h3 className="font-bold text-lg text-primary flex items-center gap-2">
                                <Building2 size={20}/> {del.nome}
                            </h3>
                            <div className="flex gap-2">
                                <button onClick={() => setModal({ type: 'unidade', parentId: del.id })} className="text-xs bg-white border border-gray-300 px-3 py-1.5 rounded hover:bg-gray-50 flex items-center gap-1 font-medium text-gray-700">
                                    <Plus size={14}/> Unidade
                                </button>
                                <button onClick={() => deleteItem('delegacao', del.id)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 size={16} /></button>
                            </div>
                        </div>
                        
                        <div className="pl-4 space-y-3 ml-2">
                            {state.unidades.filter((u: UnidadeOrganica) => u.delegacaoId === del.id).map((uni: UnidadeOrganica) => {
                                // Logic to determine if opacity is needed or hide entirely based on department filter
                                const childrenDepts = state.departamentos.filter((d: Departamento) => d.unidadeId === uni.id);
                                
                                // If Dept Filter is active, hide units that don't have the dept
                                if (deptFilter) {
                                    const hasTargetDept = childrenDepts.some(d => d.id === deptFilter);
                                    if (!hasTargetDept) return null;
                                }

                                const matchesSelf = uni.nome.toLowerCase().includes(filterText);
                                const matchesChild = childrenDepts.some((d: Departamento) => d.nome.toLowerCase().includes(filterText));
                                const shouldDim = filter && !matchesSelf && !matchesChild && !del.nome.toLowerCase().includes(filterText);

                                return (
                                    <div key={uni.id} className={`${shouldDim ? 'opacity-40' : ''}`}>
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="font-semibold text-gray-700 flex items-center text-sm">
                                                <ChevronRight size={16} className="text-gray-400"/> {uni.nome}
                                            </span>
                                            <div className="flex gap-2">
                                                <button onClick={() => setModal({ type: 'departamento', parentId: uni.id })} className="text-xs text-blue-600 hover:bg-blue-50 px-2 py-1 rounded flex items-center gap-1">
                                                    <FolderPlus size={14}/> Add Dept
                                                </button>
                                                <button onClick={() => deleteItem('unidade', uni.id)} className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                                            </div>
                                        </div>
                                        <div className="pl-6 mt-1 space-y-1 border-l border-dashed border-gray-300 ml-2">
                                            {childrenDepts.map((dept: Departamento) => {
                                                // Dept Filter
                                                if (deptFilter && dept.id !== deptFilter) return null;

                                                if (filter && !dept.nome.toLowerCase().includes(filterText) && !matchesSelf && !del.nome.toLowerCase().includes(filterText)) return null;
                                                return (
                                                    <div key={dept.id} className="flex justify-between items-center text-sm bg-gray-50 hover:bg-gray-100 p-2 rounded transition">
                                                        <span className="text-gray-600">{dept.nome}</span>
                                                        <button onClick={() => deleteItem('departamento', dept.id)} className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
                {filteredDelegacoes.length === 0 && (
                    <div className="text-center text-gray-500 py-10">
                        Nenhum resultado encontrado para o filtro.
                    </div>
                )}
            </div>

            {modal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-white p-6 rounded-xl shadow-2xl w-96 transform transition-all scale-100" onKeyDown={handleKeyDown}>
                        <h3 className="font-bold mb-4 capitalize text-xl text-primary">
                            {getModalTitle()}
                        </h3>

                        {modal.type === 'global_unidade' && (
                            <div className="space-y-4 mb-4">
                                <div>
                                    <label className="block text-sm text-gray-600 mb-1">Selecione a Delegação</label>
                                    <select 
                                        className="w-full border p-2 rounded"
                                        value={wizardDelId}
                                        onChange={e => setWizardDelId(e.target.value)}
                                    >
                                        <option value="">Selecione...</option>
                                        {state.delegacoes.map((d: Delegacao) => <option key={d.id} value={d.id}>{d.nome}</option>)}
                                    </select>
                                </div>
                            </div>
                        )}

                        {modal.type === 'global_departamento' && (
                            <div className="space-y-4 mb-4">
                                <div>
                                    <label className="block text-sm text-gray-600 mb-1">1. Selecione a Delegação</label>
                                    <select 
                                        className="w-full border p-2 rounded"
                                        value={wizardDelId}
                                        onChange={e => { setWizardDelId(e.target.value); setWizardUniId(''); }}
                                    >
                                        <option value="">Selecione...</option>
                                        {state.delegacoes.map((d: Delegacao) => <option key={d.id} value={d.id}>{d.nome}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-600 mb-1">2. Selecione a Unidade</label>
                                    <select 
                                        className="w-full border p-2 rounded"
                                        value={wizardUniId}
                                        onChange={e => setWizardUniId(e.target.value)}
                                        disabled={!wizardDelId}
                                    >
                                        <option value="">Selecione...</option>
                                        {getWizardUnits().map((u: UnidadeOrganica) => <option key={u.id} value={u.id}>{u.nome}</option>)}
                                    </select>
                                </div>
                            </div>
                        )}

                        <div className="mb-6">
                             <label className="block text-sm text-gray-600 mb-1">Nome {modal.type.includes('unidade') ? 'da Unidade' : modal.type.includes('departamento') ? 'do Departamento' : 'da Delegação'}</label>
                            <input 
                                autoFocus
                                className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-primary outline-none" 
                                placeholder="Nome..."
                                value={name}
                                onChange={e => setName(e.target.value)}
                            />
                        </div>

                        <div className="flex justify-end gap-2">
                            <button onClick={() => setModal(null)} className="text-gray-500 hover:text-gray-700 px-4 py-2">Cancelar</button>
                            <button onClick={handleSave} className="bg-primary hover:bg-blue-800 text-white px-6 py-2 rounded-lg shadow font-medium">Salvar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};