export enum UserRole {
    ADMIN = 'ADMIN',
    GESTOR = 'GESTOR',
    FUNCIONARIO = 'FUNCIONARIO',
}

export enum DocType {
    PESSOAL = 'Pessoal',
    ACADEMICO = 'Académico',
    ADMINISTRATIVO = 'Actos Administrativos',
    AVALIACAO = 'Avaliação de Desempenho',
    OUTROS = 'Outros',
}

export interface Documento {
    id: string;
    nome: string;
    tipo: DocType;
    dataUpload: string;
    url: string; // Mock url
}

export interface Instituicao {
    id: string;
    nome: string;
    endereco: string;
    logotipo: string | null;
}

export interface Delegacao {
    id: string;
    nome: string;
    endereco: string;
    instituicaoId: string;
}

export interface UnidadeOrganica {
    id: string;
    nome: string;
    delegacaoId: string;
}

export interface Departamento {
    id: string;
    nome: string;
    unidadeId: string;
}

export interface Funcionario {
    id: string;
    // nuit removido, login via email
    password?: string; // Senha do sistema
    nome: string;
    apelido: string;
    email: string;
    telefone: string;
    endereco: string;
    sexo: 'M' | 'F';
    
    // Dados Pessoais Estendidos
    dataNascimento: string;
    naturalidade: string;
    provincia: string;
    nomePai: string;
    nomeMae: string;
    bi: string;
    fotoUrl?: string;
    
    // Académico
    nivelAcademico: 'Elementar' | 'Medio' | 'Licenciatura' | 'Mestrado' | 'Doutoramento';
    
    // Profissional
    codigo: string; // Gerado auto
    delegacaoId: string;
    unidadeId: string;
    departamentoId: string;
    departamentoAnteriorId?: string;
    
    carreira: string; // Categoria
    regime: 'Efectivo' | 'Transferencia' | 'Mobilidade' | 'Destacado';
    proveniencia?: string; // Obrigatório se não for Efectivo
    
    dataIngressoEstado: string; // Data Contratado
    dataNomeacao: string; // Data Definitiva/Provisória
    
    // Evolução
    classeProgressao: '1' | '2' | '3';
    escalaoPromocao: 'A' | 'B' | 'C' | 'D' | 'E';
    
    // Cargo / Chefia
    cargoChefia: boolean;
    nomeCargo?: string;          // Cargo Atual
    dataInicioCargo?: string;    // Inicio Cargo Atual
    
    // Cessação
    cargoCessado?: string;       // Cargo que exercia
    dataFimCargo?: string;       // Data que cessou

    documentos: Documento[];
    role: UserRole;
    senhaTemporaria: boolean;
    ativo: boolean;
}

export interface Pedido {
    id: string;
    funcionarioId: string;
    tipo: 'PLANO' | 'FERIAS' | 'DESPENSA' | 'JUSTIFICACAO' | 'PATERNIDADE' | 'MATERNIDADE' | 'OUTROS';
    dataInicio?: string;
    dataFim?: string;
    ano?: number; // Para o Plano
    mesReferencia?: number; // Para o Plano (1-12)
    motivo?: string;
    
    // Fluxo de Aprovação
    estado: 'PENDENTE_GESTOR' | 'PENDENTE_RH' | 'PENDENTE_REITORIA' | 'APROVADO' | 'REJEITADO';
    
    parecerGestor?: string;
    dataParecerGestor?: string;
    
    parecerRH?: string;
    dataParecerRH?: string;
    
    despachoReitoria?: string; // Aprova/Rejeita final
    dataDespachoReitoria?: string;

    anexoUrl?: string;
    dataCriacao: string;
}

export interface Notificacao {
    id: string;
    funcionarioId: string;
    mensagem: string;
    lida: boolean;
    data: string;
    tipo: 'PROVA_VIDA' | 'FERIAS' | 'SISTEMA';
}

export interface AppState {
    instituicao: Instituicao | null;
    delegacoes: Delegacao[];
    unidades: UnidadeOrganica[];
    departamentos: Departamento[];
    funcionarios: Funcionario[];
    pedidos: Pedido[];
    notificacoes: Notificacao[];
    currentUser: Funcionario | null;
}