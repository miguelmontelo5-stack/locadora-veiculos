import api from './api';
import type { Contrato } from '../models/Contrato';

async function listar(): Promise<Contrato[]> {
  const { data } = await api.get<Contrato[]>('/contratos');
  return data;
}

async function buscarPorId(id: string): Promise<Contrato> {
  const { data } = await api.get<Contrato>(`/contratos/${id}`);
  return data;
}

async function buscarPorLocacao(locacaoId: string): Promise<Contrato | null> {
  const { data } = await api.get<Contrato[]>('/contratos', {
    params: { locacaoId },
  });
  return data.length > 0 ? data[0] : null;
}

async function criar(contrato: Contrato): Promise<Contrato> {
  const { data } = await api.post<Contrato>('/contratos', contrato);
  return data;
}

async function atualizar(id: string, contrato: Contrato): Promise<Contrato> {
  const { data } = await api.put<Contrato>(`/contratos/${id}`, contrato);
  return data;
}

async function excluir(id: string): Promise<void> {
  await api.delete(`/contratos/${id}`);
}

export const contratoService = {
  listar,
  buscarPorId,
  buscarPorLocacao,
  criar,
  atualizar,
  excluir,
};
