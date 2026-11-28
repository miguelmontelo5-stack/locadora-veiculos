import api from './api';
import type { Veiculo } from '../models/Veiculo';
import type { Manutencao } from '../models/Manutencao';
import type { Locacao } from '../models/Locacao';

/** Normaliza placa para comparação: uppercase sem espaços e hífens. */
function normalizarPlaca(placa: string): string {
  return placa.toUpperCase().replace(/[\s-]/g, '');
}

/** Normaliza chassi para comparação: uppercase sem espaços. */
function normalizarChassi(chassi: string): string {
  return chassi.toUpperCase().replace(/\s/g, '');
}

async function listar(): Promise<Veiculo[]> {
  const { data } = await api.get<Veiculo[]>('/veiculos');
  return data;
}

async function buscarPorId(id: string): Promise<Veiculo> {
  const { data } = await api.get<Veiculo>(`/veiculos/${id}`);
  return data;
}

/** Valida unicidade de placa e chassi, ignorando o próprio registro na edição. */
async function validarUnicidade(
  veiculo: Veiculo,
  idAtual?: string,
): Promise<void> {
  const todos = await listar();
  const outros = todos.filter((v) => v.id !== idAtual);

  const placaNova = normalizarPlaca(veiculo.placa);
  const placaDuplicada = outros.some(
    (v) => normalizarPlaca(v.placa) === placaNova,
  );
  if (placaDuplicada) {
    throw new Error(
      `Já existe um veículo cadastrado com a placa "${veiculo.placa}".`,
    );
  }

  const chassiNovo = normalizarChassi(veiculo.chassi);
  const chassiDuplicado = outros.some(
    (v) => normalizarChassi(v.chassi) === chassiNovo,
  );
  if (chassiDuplicado) {
    throw new Error(
      `Já existe um veículo cadastrado com o chassi "${veiculo.chassi}".`,
    );
  }
}

async function criar(veiculo: Veiculo): Promise<Veiculo> {
  await validarUnicidade(veiculo);
  const { data } = await api.post<Veiculo>('/veiculos', veiculo);
  return data;
}

async function atualizar(id: string, veiculo: Veiculo): Promise<Veiculo> {
  await validarUnicidade(veiculo, id);
  const { data } = await api.put<Veiculo>(`/veiculos/${id}`, veiculo);
  return data;
}

async function excluir(id: string): Promise<void> {
  const [{ data: manutencoes }, { data: locacoes }] = await Promise.all([
    api.get<Manutencao[]>('/manutencoes', { params: { veiculoId: id } }),
    api.get<Locacao[]>('/locacoes', { params: { veiculoId: id } }),
  ]);

  if (manutencoes.length > 0) {
    throw new Error(
      'Não é possível excluir este veículo pois existem manutenções vinculadas a ele.',
    );
  }
  if (locacoes.length > 0) {
    throw new Error(
      'Não é possível excluir este veículo pois existem locações vinculadas a ele.',
    );
  }

  await api.delete(`/veiculos/${id}`);
}

export const veiculoService = {
  listar,
  buscarPorId,
  criar,
  atualizar,
  excluir,
};
