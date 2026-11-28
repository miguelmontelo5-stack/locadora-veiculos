import api from './api';
import type { Manutencao } from '../models/Manutencao';

async function listar(): Promise<Manutencao[]> {
  const { data } = await api.get<Manutencao[]>('/manutencoes');
  return data;
}

async function buscarPorId(id: string): Promise<Manutencao> {
  const { data } = await api.get<Manutencao>(`/manutencoes/${id}`);
  return data;
}

async function listarPorVeiculo(veiculoId: string): Promise<Manutencao[]> {
  const { data } = await api.get<Manutencao[]>('/manutencoes', {
    params: { veiculoId },
  });
  return data;
}

async function criar(manutencao: Manutencao): Promise<Manutencao> {
  const { data } = await api.post<Manutencao>('/manutencoes', manutencao);
  return data;
}

async function atualizar(id: string, manutencao: Manutencao): Promise<Manutencao> {
  const { data } = await api.put<Manutencao>(`/manutencoes/${id}`, manutencao);
  return data;
}

async function excluir(id: string): Promise<void> {
  await api.delete(`/manutencoes/${id}`);
}

export const manutencaoService = {
  listar,
  buscarPorId,
  listarPorVeiculo,
  criar,
  atualizar,
  excluir,
};
