import api from './api';
import type { Marca } from '../models/Marca';
import type { Modelo } from '../models/Modelo';

async function listar(): Promise<Marca[]> {
  const { data } = await api.get<Marca[]>('/marcas');
  return data;
}

async function buscarPorId(id: string): Promise<Marca> {
  const { data } = await api.get<Marca>(`/marcas/${id}`);
  return data;
}

async function criar(marca: Marca): Promise<Marca> {
  const { data } = await api.post<Marca>('/marcas', marca);
  return data;
}

async function atualizar(id: string, marca: Marca): Promise<Marca> {
  const { data } = await api.put<Marca>(`/marcas/${id}`, marca);
  return data;
}

async function excluir(id: string): Promise<void> {
  const { data: modelos } = await api.get<Modelo[]>('/modelos', {
    params: { marcaId: id },
  });
  if (modelos.length > 0) {
    throw new Error(
      'Não é possível excluir esta marca pois existem modelos vinculados a ela.',
    );
  }
  await api.delete(`/marcas/${id}`);
}

export const marcaService = { listar, buscarPorId, criar, atualizar, excluir };
