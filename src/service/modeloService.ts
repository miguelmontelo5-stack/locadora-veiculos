import api from './api';
import type { Modelo } from '../models/Modelo';
import type { Veiculo } from '../models/Veiculo';

async function listar(): Promise<Modelo[]> {
  const { data } = await api.get<Modelo[]>('/modelos');
  return data;
}

async function buscarPorId(id: string): Promise<Modelo> {
  const { data } = await api.get<Modelo>(`/modelos/${id}`);
  return data;
}

async function criar(modelo: Modelo): Promise<Modelo> {
  const { data } = await api.post<Modelo>('/modelos', modelo);
  return data;
}

async function atualizar(id: string, modelo: Modelo): Promise<Modelo> {
  const { data } = await api.put<Modelo>(`/modelos/${id}`, modelo);
  return data;
}

async function excluir(id: string): Promise<void> {
  const { data: veiculos } = await api.get<Veiculo[]>('/veiculos', {
    params: { modeloId: id },
  });
  if (veiculos.length > 0) {
    throw new Error(
      'Não é possível excluir este modelo pois existem veículos vinculados a ele.',
    );
  }
  await api.delete(`/modelos/${id}`);
}

export const modeloService = { listar, buscarPorId, criar, atualizar, excluir };
