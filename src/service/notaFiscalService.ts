import api from './api';
import type { NotaFiscal } from '../models/NotaFiscal';

async function listar(): Promise<NotaFiscal[]> {
  const { data } = await api.get<NotaFiscal[]>('/notasFiscais');
  return data;
}

async function buscarPorId(id: string): Promise<NotaFiscal> {
  const { data } = await api.get<NotaFiscal>(`/notasFiscais/${id}`);
  return data;
}

async function buscarPorLocacao(locacaoId: string): Promise<NotaFiscal | null> {
  const { data } = await api.get<NotaFiscal[]>('/notasFiscais', {
    params: { locacaoId },
  });
  return data.length > 0 ? data[0] : null;
}

async function criar(nota: NotaFiscal): Promise<NotaFiscal> {
  const { data } = await api.post<NotaFiscal>('/notasFiscais', nota);
  return data;
}

async function atualizar(id: string, nota: NotaFiscal): Promise<NotaFiscal> {
  const { data } = await api.put<NotaFiscal>(`/notasFiscais/${id}`, nota);
  return data;
}

async function excluir(id: string): Promise<void> {
  await api.delete(`/notasFiscais/${id}`);
}

export const notaFiscalService = {
  listar,
  buscarPorId,
  buscarPorLocacao,
  criar,
  atualizar,
  excluir,
};
