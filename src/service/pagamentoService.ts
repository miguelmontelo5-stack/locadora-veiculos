import api from './api';
import type { Pagamento } from '../models/Pagamento';

async function listar(): Promise<Pagamento[]> {
  const { data } = await api.get<Pagamento[]>('/pagamentos');
  return data;
}

async function buscarPorId(id: string): Promise<Pagamento> {
  const { data } = await api.get<Pagamento>(`/pagamentos/${id}`);
  return data;
}

async function listarPorLocacao(locacaoId: string): Promise<Pagamento[]> {
  const { data } = await api.get<Pagamento[]>('/pagamentos', {
    params: { locacaoId },
  });
  return data;
}

async function criar(pagamento: Pagamento): Promise<Pagamento> {
  const { data } = await api.post<Pagamento>('/pagamentos', pagamento);
  return data;
}

async function atualizar(id: string, pagamento: Pagamento): Promise<Pagamento> {
  const { data } = await api.put<Pagamento>(`/pagamentos/${id}`, pagamento);
  return data;
}

async function excluir(id: string): Promise<void> {
  await api.delete(`/pagamentos/${id}`);
}

export const pagamentoService = {
  listar,
  buscarPorId,
  listarPorLocacao,
  criar,
  atualizar,
  excluir,
};
