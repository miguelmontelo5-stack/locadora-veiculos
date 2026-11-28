const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatarMoeda(valor: number): string {
  return formatadorMoeda.format(Number.isFinite(valor) ? valor : 0);
}

export function formatarData(dataIso: string | null | undefined): string {
  if (!dataIso) return '-';
  const apenasData = dataIso.split('T')[0];
  const partes = apenasData.split('-');
  if (partes.length === 3) {
    const [ano, mes, dia] = partes;
    return `${dia}/${mes}/${ano}`;
  }
  return dataIso;
}

export function extrairMensagemErro(
  erro: unknown,
  mensagemPadrao = 'Ocorreu um erro ao processar a solicitação.',
): string {
  if (erro instanceof Error && erro.message) {
    return erro.message;
  }
  return mensagemPadrao;
}
