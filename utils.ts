import { differenceInYears, addYears, format, subMonths, isSameMonth, differenceInMonths } from 'date-fns';
import { Funcionario, Departamento } from './types';

export const calculateAge = (dob: string): number => {
    if (!dob) return 0;
    return differenceInYears(new Date(), new Date(dob));
};

export const calculateServiceTime = (startDate: string) => {
    if (!startDate) return { years: 0, months: 0 };
    const start = new Date(startDate);
    const now = new Date();
    const totalMonths = differenceInMonths(now, start);
    return {
        years: Math.floor(totalMonths / 12),
        months: totalMonths % 12
    };
};

export const calculateRetirementDetails = (dob: string, dataIngresso: string, dataNomeacao: string) => {
    if (!dob) return null;
    
    // Data de reforma por Idade (60 anos)
    const dobDate = new Date(dob);
    const dateByAge = addYears(dobDate, 60);

    // Considera o início mais antigo para contagem de tempo de serviço
    const startServiceStr = dataIngresso || dataNomeacao;
    let dateByService = null;
    
    if (startServiceStr) {
        dateByService = addYears(new Date(startServiceStr), 35);
    }

    // Lógica de decisão: O que ocorrer primeiro
    let finalDate = dateByAge;
    let criterion = 'Idade (60 anos)';

    if (dateByService && dateByService < dateByAge) {
        finalDate = dateByService;
        criterion = 'Tempo de Serviço (35 anos)';
    }

    return {
        byAge: format(dateByAge, 'dd/MM/yyyy'),
        byService: dateByService ? format(dateByService, 'dd/MM/yyyy') : '---',
        final: format(finalDate, 'dd/MM/yyyy'),
        criterion: criterion
    };
};

// Mantendo compatibilidade com código antigo se necessário, mas redirecionando
export const calculateRetirementDate = (dob: string, dataIngresso: string, dataNomeacao: string): string => {
    const details = calculateRetirementDetails(dob, dataIngresso, dataNomeacao);
    return details ? details.final : 'Aguardando Data';
};

export const generateEmployeeCode = (
    nome: string, 
    departamento: Departamento | undefined, 
    anoIngresso: string, 
    existingEmployees: Funcionario[]
): string => {
    if (!departamento || !nome) return 'N/A';
    
    // Lógica: Ordem alfabética. Primeiro nome com A = 1.
    // Pegamos todos do departamento + o novo nome, ordenamos, e encontramos o índice.
    
    const year = new Date(anoIngresso || new Date()).getFullYear();
    const deptCode = departamento.nome.substring(0, 3).toUpperCase();
    
    // Mockar inclusão para calcular posição
    const names = existingEmployees
        .filter(e => e.departamentoId === departamento.id)
        .map(e => e.nome)
        .concat(nome)
        .sort((a, b) => a.localeCompare(b));
        
    const index = names.indexOf(nome) + 1;
    
    return `${index}/${deptCode}/${year}`;
};

export const checkProofOfLife = (dob: string): boolean => {
    if (!dob) return false;
    const today = new Date();
    const birthDate = new Date(dob);
    
    // Mês antes do aniversário
    const notificationDate = subMonths(new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate()), 1);
    
    return isSameMonth(today, notificationDate);
};