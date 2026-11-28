import api from './api';
import type { Categoria } from '../models/Categoria';
import type { Modelo } from '../models/Modelo';

async function listar(): Promise<Categoria[]> {
  const { data } = await api.get<Categoria[]>('/categorias');
  return data;
}

async function buscarPorId(id: string): Promise<Categoria> {
  const { data } = await api.get<Categoria>(`/categorias/${id}`);
  return data;
}

async function criar(categoria: Categoria): Promise<Categoria> {
  const { data } = await api.post<Categoria>('/categorias', categoria);
  return data;
}

async function atualizar(id: string, categoria: Categoria): Promise<Categoria> {
  const { data } = await api.put<Categoria>(`/categorias/${id}`, categoria);
  return data;
}

async function excluir(id: string): Promise<void> {
  const { data: modelos } = await api.get<Modelo[]>('/modelos', {
    params: { categoriaId: id },
  });
  if (modelos.length > 0) {
    throw new Error(
      'Não é possível excluir esta categoria pois existem modelos vinculados a ela.',
    );
  }
  await api.delete(`/categorias/${id}`);
}

export const categoriaService = {
  listar,
  buscarPorId,
  criar,
  atualizar,
  excluir,
};
