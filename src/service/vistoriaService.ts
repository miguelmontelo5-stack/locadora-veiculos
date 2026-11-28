import api from './api';
import type { Vistoria } from '../models/Vistoria';

async function listar(): Promise<Vistoria[]> {
  const { data } = await api.get<Vistoria[]>('/vistorias');
  return data;
}

async function buscarPorId(id: string): Promise<Vistoria> {
  const { data } = await api.get<Vistoria>(`/vistorias/${id}`);
  return data;
}

async function listarPorLocacao(locacaoId: string): Promise<Vistoria[]> {
  const { data } = await api.get<Vistoria[]>('/vistorias', {
    params: { locacaoId },
  });
  return data;
}

async function criar(vistoria: Vistoria): Promise<Vistoria> {
  const { data } = await api.post<Vistoria>('/vistorias', vistoria);
  return data;
}

async function atualizar(id: string, vistoria: Vistoria): Promise<Vistoria> {
  const { data } = await api.put<Vistoria>(`/vistorias/${id}`, vistoria);
  return data;
}

async function excluir(id: string): Promise<void> {
  await api.delete(`/vistorias/${id}`);
}

export const vistoriaService = {
  listar,
  buscarPorId,
  listarPorLocacao,
  criar,
  atualizar,
  excluir,
};
