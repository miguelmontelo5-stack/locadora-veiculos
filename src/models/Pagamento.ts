export type FormaPagamento =
  | 'PIX'
  | 'CARTAO_CREDITO'
  | 'CARTAO_DEBITO'
  | 'DINHEIRO'
  | 'BOLETO';

/**
 * "APROVADO" é o valor usado no db.json (seed).
 * "PENDENTE" e "ESTORNADO" são estados válidos do ciclo de vida do pagamento.
 */
export type StatusPagamento = 'PENDENTE' | 'APROVADO' | 'ESTORNADO';

export interface Pagamento {
  id?: string;
  data: string;
  valor: number;
  forma: FormaPagamento;
  status: StatusPagamento;
  locacaoId: string;
}

export const pagamentoInicial: Pagamento = {
  data: '',
  valor: 0,
  forma: 'PIX',
  status: 'PENDENTE',
  locacaoId: '',
};
