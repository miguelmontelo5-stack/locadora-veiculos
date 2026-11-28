import api from './api';
import type { Locacao } from '../models/Locacao';
import type { Contrato } from '../models/Contrato';
import type { Vistoria } from '../models/Vistoria';
import type { Pagamento } from '../models/Pagamento';
import type { NotaFiscal } from '../models/NotaFiscal';

async function listar(): Promise<Locacao[]> {
  const { data } = await api.get<Locacao[]>('/locacoes');
  return data;
}

async function buscarPorId(id: string): Promise<Locacao> {
  const { data } = await api.get<Locacao>(`/locacoes/${id}`);
  return data;
}

async function criar(locacao: Locacao): Promise<Locacao> {
  const { data } = await api.post<Locacao>('/locacoes', locacao);
  return data;
}

async function atualizar(id: string, locacao: Locacao): Promise<Locacao> {
  const { data } = await api.put<Locacao>(`/locacoes/${id}`, locacao);
  return data;
}

async function excluir(id: string): Promise<void> {
  const [
    { data: contratos },
    { data: vistorias },
    { data: pagamentos },
    { data: notasFiscais },
  ] = await Promise.all([
    api.get<Contrato[]>('/contratos', { params: { locacaoId: id } }),
    api.get<Vistoria[]>('/vistorias', { params: { locacaoId: id } }),
    api.get<Pagamento[]>('/pagamentos', { params: { locacaoId: id } }),
    api.get<NotaFiscal[]>('/notasFiscais', { params: { locacaoId: id } }),
  ]);

  if (contratos.length > 0) {
    throw new Error(
      'Não é possível excluir esta locação pois existem contratos vinculados a ela.',
    );
  }
  if (vistorias.length > 0) {
    throw new Error(
      'Não é possível excluir esta locação pois existem vistorias vinculadas a ela.',
    );
  }
  if (pagamentos.length > 0) {
    throw new Error(
      'Não é possível excluir esta locação pois existem pagamentos vinculados a ela.',
    );
  }
  if (notasFiscais.length > 0) {
    throw new Error(
      'Não é possível excluir esta locação pois existem notas fiscais vinculadas a ela.',
    );
  }

  await api.delete(`/locacoes/${id}`);
}

export const locacaoService = {
  listar,
  buscarPorId,
  criar,
  atualizar,
  excluir,
};
