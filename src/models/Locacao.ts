export type StatusLocacao = 'ABERTA' | 'FINALIZADA' | 'CANCELADA';

export interface Locacao {
  id?: string;
  dataRetirada: string;
  dataDevolucaoPrevista: string;
  dataDevolucaoReal: string | null;
  kmRetirada: number;
  kmDevolucao: number | null;
  valorTotal: number;
  status: StatusLocacao;
  clienteId: string;
  veiculoId: string;
}

export const locacaoInicial: Locacao = {
  dataRetirada: '',
  dataDevolucaoPrevista: '',
  dataDevolucaoReal: null,
  kmRetirada: 0,
  kmDevolucao: null,
  valorTotal: 0,
  status: 'ABERTA',
  clienteId: '',
  veiculoId: '',
};

/**
 * Calcula o número de diárias entre duas datas (formato YYYY-MM-DD).
 * Retorna 0 se as datas forem inválidas ou se dataDevolucao <= dataRetirada.
 * Usa Math.ceil para arredondar para cima com mínimo de 1 diária.
 */
export function calcularDiarias(
  dataRetirada: string,
  dataDevolucao: string,
): number {
  if (!dataRetirada || !dataDevolucao) return 0;
  const retirada = new Date(dataRetirada).getTime();
  const devolucao = new Date(dataDevolucao).getTime();
  if (isNaN(retirada) || isNaN(devolucao)) return 0;
  const diffMs = devolucao - retirada;
  if (diffMs <= 0) return 0;
  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

/**
 * Calcula o valor total de uma locação com base no número de diárias
 * e no valor diário da categoria do veículo.
 */
export function calcularValorLocacao(
  dataRetirada: string,
  dataDevolucao: string,
  valorDiaria: number,
): number {
  return calcularDiarias(dataRetirada, dataDevolucao) * valorDiaria;
}
