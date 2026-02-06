import React from 'react';
import { AppState, UserRole } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Users, Building, FileText, Calendar, Activity, TrendingUp } from 'lucide-react';

interface DashboardProps {
    state: AppState;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export const Dashboard: React.FC<DashboardProps> = ({ state }) => {
    const { funcionarios, departamentos, pedidos, currentUser } = state;
    const isEmployee = currentUser?.role === UserRole.FUNCIONARIO;

    // --- ADMIN / GESTOR VIEW ---
    if (!isEmployee) {
        const totalFuncionarios = funcionarios.length;
        const totalDepts = departamentos.length;
        const pendingVacation = pedidos.filter(p => p.tipo === 'FERIAS' && p.estado.startsWith('PENDENTE')).length;
        
        const dataDept = departamentos.map(d => ({
            name: d.nome.substring(0, 10) + '...',
            count: funcionarios.filter(f => f.departamentoId === d.id).length
        }));

        const dataPedidos = [
            { name: 'Aprovados', value: pedidos.filter(p => p.estado === 'APROVADO').length },
            { name: 'Pendentes', value: pedidos.filter(p => p.estado.startsWith('PENDENTE')).length },
            { name: 'Rejeitados', value: pedidos.filter(p => p.estado === 'REJEITADO').length },
        ];

        return (
            <div className="p-6 space-y-6">
                <h2 className="text-2xl font-bold text-gray-800">Painel de Controle</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-xl shadow border-l-4 border-blue-500 flex items-center justify-between">
                        <div><p className="text-sm text-gray-500">Total Funcionários</p><h3 className="text-2xl font-bold">{totalFuncionarios}</h3></div>
                        <Users className="text-blue-300 w-10 h-10" />
                    </div>
                    <div className="bg-white p-4 rounded-xl shadow border-l-4 border-green-500 flex items-center justify-between">
                        <div><p className="text-sm text-gray-500">Departamentos</p><h3 className="text-2xl font-bold">{totalDepts}</h3></div>
                        <Building className="text-green-300 w-10 h-10" />
                    </div>
                    <div className="bg-white p-4 rounded-xl shadow border-l-4 border-amber-500 flex items-center justify-between">
                        <div><p className="text-sm text-gray-500">Férias Pendentes</p><h3 className="text-2xl font-bold">{pendingVacation}</h3></div>
                        <Calendar className="text-amber-300 w-10 h-10" />
                    </div>
                    <div className="bg-white p-4 rounded-xl shadow border-l-4 border-purple-500 flex items-center justify-between">
                        <div><p className="text-sm text-gray-500">Total Pedidos</p><h3 className="text-2xl font-bold">{pedidos.length}</h3></div>
                        <FileText className="text-purple-300 w-10 h-10" />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow">
                        <h3 className="text-lg font-semibold mb-4">Funcionários por Departamento</h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={dataDept}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="count" fill="#1e3a8a" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow">
                        <h3 className="text-lg font-semibold mb-4">Estado dos Pedidos</h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={dataPedidos} cx="50%" cy="50%" innerRadius={60} outerRadius={80} fill="#8884d8" paddingAngle={5} dataKey="value">
                                        {dataPedidos.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- EMPLOYEE VIEW ---
    // Simulating evolution data based on static user info for demo
    const evolutionData = [
        { year: '2020', nivel: 1 },
        { year: '2021', nivel: 1 },
        { year: '2022', nivel: 2 },
        { year: '2023', nivel: 2 },
        { year: '2024', nivel: Number(currentUser?.classeProgressao || 2) },
    ];

    return (
        <div className="p-6 space-y-6">
             <h2 className="text-2xl font-bold text-gray-800">Bem-vindo, {currentUser?.nome}</h2>
             
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow border-t-4 border-primary">
                    <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2"><Activity size={20}/> Resumo Profissional</h3>
                    <div className="mt-4 space-y-2">
                        <p className="text-sm text-gray-500">Carreira Atual</p>
                        <p className="text-xl font-bold text-primary">{currentUser?.carreira || 'Não Definido'}</p>
                        <p className="text-sm text-gray-500 mt-2">Categoria/Classe</p>
                        <p className="font-medium">{currentUser?.classeProgressao}ª Classe / Escalão {currentUser?.escalaoPromocao}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow border-t-4 border-green-500">
                    <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2"><Calendar size={20}/> Status Férias</h3>
                    <div className="mt-4">
                        <p className="text-sm text-gray-500">Próximo período planeado</p>
                        <p className="text-lg font-bold text-green-600">
                             {pedidos.find(p => p.tipo === 'PLANO' && p.funcionarioId === currentUser?.id && p.ano === new Date().getFullYear())?.mesReferencia 
                             ? `Mês ${pedidos.find(p => p.tipo === 'PLANO' && p.funcionarioId === currentUser?.id)?.mesReferencia}` 
                             : 'Não planeado'}
                        </p>
                    </div>
                </div>
             </div>

             <div className="bg-white p-6 rounded-xl shadow">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><TrendingUp/> Evolução Profissional (Classe)</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={evolutionData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="year" />
                            <YAxis domain={[0, 5]} />
                            <Tooltip />
                            <Line type="monotone" dataKey="nivel" stroke="#1e3a8a" strokeWidth={3} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
             </div>
        </div>
    );
};