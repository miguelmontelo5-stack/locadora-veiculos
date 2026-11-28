const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatarMoeda(valor: number): string {
  return formatadorMoeda.format(Number.isFinite(valor) ? valor : 0);
}

export function formatarData(dataIso: string | null | undefined): string {
  if (!dataIso) return '-';
  const [apenasData, parteHora] = dataIso.split('T');
  const partes = apenasData.split('-');
  if (partes.length === 3) {
    const [ano, mes, dia] = partes;
    if (parteHora && parteHora.length >= 5) {
      return `${dia}/${mes}/${ano} ${parteHora.slice(0, 5)}`;
    }
    return `${dia}/${mes}/${ano}`;
  }
  return dataIso;
}

export function obterDataHoraLocalInput(data: Date = new Date()): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  const horas = String(data.getHours()).padStart(2, '0');
  const minutos = String(data.getMinutes()).padStart(2, '0');
  return `${ano}-${mes}-${dia}T${horas}:${minutos}`;
}

export function obterDataHojeIso(data: Date = new Date()): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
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
