/**
 * Compara validadeCnh com a data atual (formato YYYY-MM-DD).
 * Retorna true se a CNH está vencida (validadeCnh < hoje).
 */
export function isCnhVencida(validadeCnh: string): boolean {
  const agora = new Date();
  const hoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;
  return validadeCnh < hoje;
}

export interface Cliente {
  id?: string;
  nome: string;
  cpf: string;
  cnh: string;
  validadeCnh: string;
  telefone: string;
  email: string;
  endereco: string;
}

export const clienteInicial: Cliente = {
  nome: '',
  cpf: '',
  cnh: '',
  validadeCnh: '',
  telefone: '',
  email: '',
  endereco: '',
};
