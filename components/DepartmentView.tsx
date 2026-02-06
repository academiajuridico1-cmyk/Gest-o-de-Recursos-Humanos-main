import React from 'react';
import { AppState, Funcionario, Departamento } from '../types';
import { User, Briefcase, Mail } from 'lucide-react';

interface Props {
    state: AppState;
}

export const DepartmentView: React.FC<Props> = ({ state }) => {
    const currentUserDeptId = state.currentUser?.departamentoId;
    
    if (!currentUserDeptId) {
        return <div className="p-10 text-center text-gray-500">Você não está alocado a um departamento.</div>;
    }

    const department = state.departamentos.find(d => d.id === currentUserDeptId);
    const colleagues = state.funcionarios.filter(f => f.departamentoId === currentUserDeptId);

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Meu Departamento</h2>
            <p className="text-gray-500 mb-6 flex items-center gap-2"><Briefcase size={18}/> {department?.nome}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {colleagues.map(colleague => (
                    <div key={colleague.id} className="bg-white rounded-xl shadow-md p-4 border border-gray-100 flex items-center gap-4 hover:shadow-lg transition">
                        <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden border-2 border-gray-100">
                             {colleague.fotoUrl ? <img src={colleague.fotoUrl} alt={colleague.nome} className="w-full h-full object-cover" /> : <User size={32} className="text-gray-400"/>}
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800">{colleague.nome} {colleague.apelido}</h3>
                            <p className="text-xs text-primary font-medium">{colleague.carreira || 'Funcionário'}</p>
                            {colleague.cargoChefia && <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded mt-1 inline-block">{colleague.nomeCargo}</span>}
                            {/* Limit info: Do not show private data like Phone, Address, Salary info */}
                            <div className="mt-2 text-sm text-gray-500 flex items-center gap-1">
                                <Mail size={12}/> {colleague.email}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};