import type { Locacao } from './Locacao';
import type { Manutencao } from './Manutencao';

export type StatusVeiculo = 'DISPONIVEL' | 'LOCADO' | 'EM_MANUTENCAO';

export interface Veiculo {
  id?: string;
  chassi: string;
  placa: string;
  anoFabricacao: number;
  cor: string;
  kmRodado: number;
  modeloId: string;
}

export const veiculoInicial: Veiculo = {
  chassi: '',
  placa: '',
  anoFabricacao: new Date().getFullYear(),
  cor: '',
  kmRodado: 0,
  modeloId: '',
};

/**
 * Determina o status operacional de um veículo com base em locações abertas
 * e manutenções agendadas para a data de hoje.
 */
export function calcularStatusVeiculo(
  veiculoId: string,
  locacoes: Locacao[],
  manutencoes: Manutencao[],
): StatusVeiculo {
  const temLocacaoAberta = locacoes.some(
    (l) => l.veiculoId === veiculoId && l.status === 'ABERTA',
  );
  if (temLocacaoAberta) return 'LOCADO';

  const agora = new Date();
  const hoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;
  const temManutencaoHoje = manutencoes.some(
    (m) => m.veiculoId === veiculoId && m.data === hoje,
  );
  if (temManutencaoHoje) return 'EM_MANUTENCAO';

  return 'DISPONIVEL';
}
