import React, { useState, useRef } from 'react';
import { Funcionario, UserRole } from '../types';
import { 
  Eye, 
  EyeOff, 
  Lock, 
  User, 
  Mail, 
  Building, 
  ArrowLeft, 
  LogIn, 
  ChevronRight, 
  Users, 
  Calendar, 
  BarChart3, 
  Fingerprint, 
  ShieldCheck,
  Menu,
  X
} from 'lucide-react';

interface AuthProps {
    onLogin: (credentials: any) => void;
    onRegisterAdmin: (adminData: Partial<Funcionario>, instData: any) => void;
    hasAdmin: boolean;
    loginError?: string;
}

export const Auth: React.FC<AuthProps> = ({ onLogin, onRegisterAdmin, hasAdmin, loginError }) => {
    const [view, setView] = useState<'landing' | 'login' | 'register' | 'recover'>('landing');
    const [showPassword, setShowPassword] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const featuresRef = useRef<HTMLDivElement>(null);

    const [formData, setFormData] = useState({
        password: '',
        email: '',
        nome: '',
        instituicao: '',
    });

    const scrollToFeatures = () => {
        featuresRef.current?.scrollIntoView({ behavior: 'smooth' });
        setIsMobileMenuOpen(false);
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        onLogin({ email: formData.email, password: formData.password });
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.password || formData.password.length > 8) {
            alert("A senha deve ter no máximo 8 dígitos.");
            return;
        }
        onRegisterAdmin({
            nome: formData.nome,
            email: formData.email,
            password: formData.password,
            role: UserRole.ADMIN,
        }, {
            nome: formData.instituicao
        });
    };

    if (view === 'landing') {
        return (
            <div className="min-h-screen bg-white font-sans text-gray-900">
                {/* Navigation */}
                <nav className="fixed w-full bg-white/90 backdrop-blur-md z-50 border-b border-gray-100">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between h-20 items-center">
                            <div className="flex items-center gap-2">
                                <div className="bg-primary p-2 rounded-xl shadow-lg shadow-blue-200">
                                    <Building size={24} className="text-white" />
                                </div>
                                <span className="text-2xl font-black text-primary tracking-tighter">Gestão RH</span>
                            </div>
                            
                            <div className="hidden md:flex items-center gap-8">
                                <button onClick={scrollToFeatures} className="text-gray-600 hover:text-primary font-bold transition">Funcionalidades</button>
                                <button onClick={() => setView('login')} className="text-primary font-black hover:text-blue-800 transition">Entrar</button>
                                <button 
                                    onClick={() => setView('register')}
                                    className="bg-primary hover:bg-blue-800 text-white px-8 py-3 rounded-2xl font-black shadow-xl shadow-blue-100 transition-all hover:-translate-y-1"
                                >
                                    Começar Agora
                                </button>
                            </div>

                            <div className="md:hidden">
                                <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-gray-600 p-2">
                                    {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {isMobileMenuOpen && (
                        <div className="md:hidden bg-white border-b border-gray-100 p-6 space-y-4 animate-in slide-in-from-top duration-300">
                            <button onClick={scrollToFeatures} className="block w-full text-left py-2 text-gray-600 font-bold">Funcionalidades</button>
                            <button onClick={() => setView('login')} className="block w-full text-left py-2 text-primary font-black">Entrar</button>
                            <button onClick={() => setView('register')} className="block w-full bg-primary text-white text-center py-4 rounded-2xl font-black shadow-lg">Começar Agora</button>
                        </div>
                    )}
                </nav>

                {/* Hero Section */}
                <section className="pt-48 pb-24 px-4 bg-gradient-to-b from-blue-50/50 to-white">
                    <div className="max-w-5xl mx-auto text-center">
                        <h2 className="text-blue-600 font-black uppercase tracking-widest text-sm mb-6">Gestão Inteligente de Pessoas</h2>
                        <h1 className="text-4xl md:text-7xl font-black text-gray-900 mb-8 leading-tight">
                            Controle funcionários, férias, relatórios e <br className="hidden md:block" />
                            provas de vida em um só sistema.
                        </h1>
                        <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed font-medium">
                            Automatize seu departamento de recursos humanos com segurança e integração Gmail para notificações em tempo real.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-6 justify-center">
                            <button 
                                onClick={() => setView('register')}
                                className="bg-primary hover:bg-blue-800 text-white px-12 py-6 rounded-[2rem] font-black text-2xl shadow-2xl shadow-blue-200 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3"
                            >
                                Começar Agora <ChevronRight size={28} />
                            </button>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section ref={featuresRef} className="py-24 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-20">
                            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">Funcionalidades Principais</h2>
                            <div className="w-24 h-2 bg-amber-500 mx-auto rounded-full"></div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                            {/* Feature 1 */}
                            <div className="group p-10 bg-gray-50 rounded-[3rem] transition-all duration-500 hover:bg-white hover:shadow-[0_40px_80px_-15px_rgba(30,58,138,0.1)] border border-transparent hover:border-blue-50">
                                <div className="bg-blue-600 w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-white mb-8 group-hover:rotate-6 transition-transform">
                                    <Users size={32} />
                                </div>
                                <h3 className="text-2xl font-black mb-4">Cadastro de Funcionários</h3>
                                <p className="text-gray-500 leading-relaxed font-medium">
                                    Gerencie dados pessoais, cargos, departamentos e todo o histórico profissional em uma base de dados centralizada.
                                </p>
                            </div>

                            {/* Feature 2 */}
                            <div className="group p-10 bg-gray-50 rounded-[3rem] transition-all duration-500 hover:bg-white hover:shadow-[0_40px_80px_-15px_rgba(245,158,11,0.1)] border border-transparent hover:border-amber-50">
                                <div className="bg-amber-500 w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-white mb-8 group-hover:rotate-6 transition-transform">
                                    <Calendar size={32} />
                                </div>
                                <h3 className="text-2xl font-black mb-4">Gestão de Férias</h3>
                                <p className="text-gray-500 leading-relaxed font-medium">
                                    O funcionário planeja as férias e recebe uma notificação automática via Gmail 1 mês antes para realizar o pedido formal.
                                </p>
                            </div>

                            {/* Feature 3 */}
                            <div className="group p-10 bg-gray-50 rounded-[3rem] transition-all duration-500 hover:bg-white hover:shadow-[0_40px_80px_-15px_rgba(16,185,129,0.1)] border border-transparent hover:border-green-50">
                                <div className="bg-green-600 w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-white mb-8 group-hover:rotate-6 transition-transform">
                                    <BarChart3 size={32} />
                                </div>
                                <h3 className="text-2xl font-black mb-4">Relatórios</h3>
                                <p className="text-gray-500 leading-relaxed font-medium">
                                    Análises detalhadas de pessoal e indicadores de RH em tempo real para apoiar a tomada de decisão da reitoria.
                                </p>
                            </div>

                            {/* Feature 4 */}
                            <div className="group p-10 bg-gray-50 rounded-[3rem] transition-all duration-500 hover:bg-white hover:shadow-[0_40px_80px_-15px_rgba(147,51,234,0.1)] border border-transparent hover:border-purple-50">
                                <div className="bg-purple-600 w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-white mb-8 group-hover:rotate-6 transition-transform">
                                    <ShieldCheck size={32} />
                                </div>
                                <h3 className="text-2xl font-black mb-4">Gestão de Usuários</h3>
                                <p className="text-gray-500 leading-relaxed font-medium">
                                    Criação de perfis com permissões específicas e seguras para administradores, RH e colaboradores.
                                </p>
                            </div>

                            {/* Feature 5 */}
                            <div className="group p-10 bg-gray-50 rounded-[3rem] transition-all duration-500 hover:bg-white hover:shadow-[0_40px_80px_-15px_rgba(239,68,68,0.1)] border border-transparent hover:border-red-50">
                                <div className="bg-red-600 w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-white mb-8 group-hover:rotate-6 transition-transform">
                                    <Fingerprint size={32} />
                                </div>
                                <h3 className="text-2xl font-black mb-4">Prova de Vida</h3>
                                <p className="text-gray-500 leading-relaxed font-medium">
                                    Integrada ao BioPv no mês de aniversário. Notificações via Gmail para o funcionário e o Gestor de RH automaticamente.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="bg-gray-900 text-white py-20">
                    <div className="max-w-7xl mx-auto px-4 text-center">
                        <div className="flex items-center justify-center gap-2 mb-8">
                            <Building size={32} className="text-blue-400" />
                            <span className="text-3xl font-black tracking-tighter">Gestão RH</span>
                        </div>
                        <p className="text-gray-400 font-medium mb-12">
                            A solução definitiva para o departamento de pessoal da sua instituição.
                        </p>
                        <div className="pt-8 border-t border-gray-800 text-sm text-gray-500 font-bold">
                            © 2026 Gestão RH – Sistema de Gestão de Recursos Humanos
                        </div>
                    </div>
                </footer>
            </div>
        );
    }

    if (view === 'login') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="bg-white p-12 rounded-[3rem] shadow-2xl w-full max-w-md relative border border-gray-100 animate-in fade-in zoom-in duration-300">
                    <button onClick={() => setView('landing')} className="absolute top-10 left-10 text-gray-400 hover:text-primary transition p-2 bg-gray-50 rounded-2xl">
                        <ArrowLeft size={24} />
                    </button>

                    <div className="text-center mb-12 mt-8">
                        <div className="w-20 h-20 bg-blue-50 text-primary rounded-[1.5rem] flex items-center justify-center mx-auto mb-6">
                            <LogIn size={40} />
                        </div>
                        <h2 className="text-4xl font-black text-gray-900 tracking-tight">Entrar</h2>
                        <p className="text-gray-400 mt-2 font-bold">Introduza os dados de acesso</p>
                    </div>

                    {loginError && (
                        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-8 text-sm rounded-2xl font-bold">
                            {loginError}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-black text-gray-700 ml-2">E-mail</label>
                            <div className="relative">
                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={24} />
                                <input 
                                    type="email" 
                                    required
                                    className="w-full pl-14 pr-6 py-5 border border-gray-100 rounded-3xl focus:outline-none focus:ring-4 focus:ring-blue-100 transition bg-gray-50 font-bold"
                                    placeholder="exemplo@gmail.com"
                                    value={formData.email}
                                    onChange={e => setFormData({...formData, email: e.target.value})}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center ml-2">
                                <label className="text-sm font-black text-gray-700">Senha</label>
                                <button type="button" onClick={() => setView('recover')} className="text-xs text-primary font-black hover:underline">
                                    Recuperar Senha?
                                </button>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={24} />
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    required
                                    className="w-full pl-14 pr-14 py-5 border border-gray-100 rounded-3xl focus:outline-none focus:ring-4 focus:ring-blue-100 transition bg-gray-50 font-bold"
                                    placeholder="Senha de 8 dígitos"
                                    value={formData.password}
                                    onChange={e => setFormData({...formData, password: e.target.value})}
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition p-1">
                                    {showPassword ? <EyeOff size={24} /> : <Eye size={24} />}
                                </button>
                            </div>
                        </div>
                        <button type="submit" className="w-full bg-primary text-white py-6 rounded-3xl font-black text-xl hover:bg-blue-800 transition-all shadow-2xl shadow-blue-100 mt-4">
                            Entrar no Sistema
                        </button>
                    </form>

                    <div className="mt-12 text-center text-sm font-bold text-gray-400">
                        Não tem registro? <button onClick={() => setView('register')} className="text-primary font-black hover:underline">Começar Agora</button>
                    </div>
                </div>
            </div>
        );
    }

    if (view === 'register') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-16">
                <div className="bg-white p-12 rounded-[3rem] shadow-2xl w-full max-w-lg relative border border-gray-100 animate-in fade-in zoom-in duration-300">
                     <button onClick={() => setView('landing')} className="absolute top-10 left-10 text-gray-400 hover:text-primary transition p-2 bg-gray-50 rounded-2xl">
                        <ArrowLeft size={24} />
                    </button>
                    <div className="text-center mb-12 mt-8">
                        <h2 className="text-4xl font-black text-gray-900 tracking-tight">Criar Conta</h2>
                        <p className="text-gray-400 mt-2 font-bold">Preencha os dados da instituição</p>
                    </div>
                    <form onSubmit={handleRegister} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-sm font-black text-gray-700 ml-2">Nome da Instituição</label>
                            <div className="relative">
                                <Building className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={24} />
                                <input 
                                    required 
                                    type="text" 
                                    className="w-full pl-14 p-5 border border-gray-100 rounded-3xl focus:ring-4 focus:ring-blue-100 outline-none bg-gray-50 font-bold" 
                                    placeholder="Ex: Universidade Tech"
                                    value={formData.instituicao} 
                                    onChange={e => setFormData({...formData, instituicao: e.target.value})} 
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-black text-gray-700 ml-2">Nome Completo</label>
                            <div className="relative">
                                <User className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={24} />
                                <input 
                                    required 
                                    type="text" 
                                    className="w-full pl-14 p-5 border border-gray-100 rounded-3xl focus:ring-4 focus:ring-blue-100 outline-none bg-gray-50 font-bold" 
                                    placeholder="Introduza o nome"
                                    value={formData.nome} 
                                    onChange={e => setFormData({...formData, nome: e.target.value})} 
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-black text-gray-700 ml-2">E-mail</label>
                            <div className="relative">
                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={24} />
                                <input 
                                    required 
                                    type="email" 
                                    className="w-full pl-14 p-5 border border-gray-100 rounded-3xl focus:ring-4 focus:ring-blue-100 outline-none bg-gray-50 font-bold" 
                                    placeholder="exemplo@gmail.com"
                                    value={formData.email} 
                                    onChange={e => setFormData({...formData, email: e.target.value})} 
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-black text-gray-700 ml-2">Senha (Até 8 dígitos)</label>
                            <div className="relative">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={24} />
                                <input 
                                    required 
                                    type={showPassword ? "text" : "password"} 
                                    maxLength={8}
                                    className="w-full pl-14 pr-14 p-5 border border-gray-100 rounded-3xl focus:ring-4 focus:ring-blue-100 outline-none bg-gray-50 font-bold" 
                                    value={formData.password} 
                                    onChange={e => setFormData({...formData, password: e.target.value})} 
                                    placeholder="Máximo 8 caracteres"
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition p-1">
                                    {showPassword ? <EyeOff size={24} /> : <Eye size={24} />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="w-full bg-success text-white py-6 rounded-3xl font-black text-2xl hover:bg-green-600 transition-all shadow-2xl shadow-green-100 mt-8">
                            Criar Conta e Entrar
                        </button>
                    </form>
                    <div className="mt-12 text-center text-sm font-bold text-gray-400">
                        Já possui registro? <button onClick={() => setView('login')} className="text-primary font-black hover:underline">Entrar agora</button>
                    </div>
                </div>
            </div>
        );
    }

    // Recover View
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="bg-white p-12 rounded-[3rem] shadow-2xl w-full max-w-md text-center relative border border-gray-100 animate-in fade-in zoom-in duration-300">
                <button onClick={() => setView('login')} className="absolute top-10 left-10 text-gray-400 hover:text-primary transition p-2 bg-gray-50 rounded-2xl">
                    <ArrowLeft size={24} />
                </button>
                <div className="w-24 h-24 bg-amber-50 text-amber-600 rounded-[2rem] flex items-center justify-center mx-auto mb-10">
                    <Lock size={48} />
                </div>
                <h2 className="text-4xl font-black mb-4 text-gray-900 tracking-tight">Recuperar</h2>
                <p className="mb-10 text-gray-400 font-bold leading-relaxed px-4">Introduza o e-mail cadastrado para enviarmos os passos via Gmail.</p>
                <div className="relative mb-10 text-left space-y-2">
                    <label className="text-sm font-black text-gray-700 ml-2">E-mail Cadastrado</label>
                    <div className="relative">
                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={24} />
                        <input 
                            type="email" 
                            className="w-full pl-14 p-5 border border-gray-100 rounded-3xl focus:ring-4 focus:ring-blue-100 outline-none bg-gray-50 font-bold" 
                            placeholder="seu@gmail.com" 
                        />
                    </div>
                </div>
                <button 
                    onClick={() => { alert('Instruções enviadas para o seu Gmail com sucesso.'); setView('login'); }}
                    className="w-full bg-primary text-white py-6 rounded-3xl font-black text-xl hover:bg-blue-800 transition shadow-2xl shadow-blue-100"
                >
                    Enviar Recuperação
                </button>
            </div>
        </div>
    );
};