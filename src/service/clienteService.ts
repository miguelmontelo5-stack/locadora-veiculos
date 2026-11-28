import api from './api';
import type { Cliente } from '../models/Cliente';
import type { Locacao } from '../models/Locacao';

/** Extrai somente os dígitos de uma string para comparação normalizada. */
function apenasDigitos(valor: string): string {
  return valor.replace(/\D/g, '');
}

async function listar(): Promise<Cliente[]> {
  const { data } = await api.get<Cliente[]>('/clientes');
  return data;
}

async function buscarPorId(id: string): Promise<Cliente> {
  const { data } = await api.get<Cliente>(`/clientes/${id}`);
  return data;
}

/** Valida unicidade de CPF e CNH, ignorando o próprio registro na edição. */
async function validarUnicidade(
  cliente: Cliente,
  idAtual?: string,
): Promise<void> {
  const todos = await listar();
  const outros = todos.filter((c) => c.id !== idAtual);

  const cpfNovo = apenasDigitos(cliente.cpf);
  const cpfDuplicado = outros.some(
    (c) => apenasDigitos(c.cpf) === cpfNovo,
  );
  if (cpfDuplicado) {
    throw new Error(
      `Já existe um cliente cadastrado com o CPF "${cliente.cpf}".`,
    );
  }

  const cnhNova = apenasDigitos(cliente.cnh);
  const cnhDuplicada = outros.some(
    (c) => apenasDigitos(c.cnh) === cnhNova,
  );
  if (cnhDuplicada) {
    throw new Error(
      `Já existe um cliente cadastrado com a CNH "${cliente.cnh}".`,
    );
  }
}

async function criar(cliente: Cliente): Promise<Cliente> {
  await validarUnicidade(cliente);
  const { data } = await api.post<Cliente>('/clientes', cliente);
  return data;
}

async function atualizar(id: string, cliente: Cliente): Promise<Cliente> {
  await validarUnicidade(cliente, id);
  const { data } = await api.put<Cliente>(`/clientes/${id}`, cliente);
  return data;
}

async function excluir(id: string): Promise<void> {
  const { data: locacoes } = await api.get<Locacao[]>('/locacoes', {
    params: { clienteId: id },
  });
  if (locacoes.length > 0) {
    throw new Error(
      'Não é possível excluir este cliente pois existem locações vinculadas a ele.',
    );
  }
  await api.delete(`/clientes/${id}`);
}

export const clienteService = {
  listar,
  buscarPorId,
  criar,
  atualizar,
  excluir,
};
