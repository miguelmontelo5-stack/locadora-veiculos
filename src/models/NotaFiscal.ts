export interface NotaFiscal {
  id?: string;
  numero: string;
  serie: string;
  dataEmissao: string;
  valor: number;
  locacaoId: string;
}

export const notaFiscalInicial: NotaFiscal = {
  numero: '',
  serie: '001',
  dataEmissao: '',
  valor: 0,
  locacaoId: '',
};

/**
 * Gera um número de nota fiscal único no formato "NF-AAAA-XXXXXX",
 * garantindo que não colida com números já existentes.
 */
export function gerarNumeroNotaFiscal(notas: NotaFiscal[]): string {
  const ano = new Date().getFullYear();
  const prefixo = `NF-${ano}-`;

  const numerosUsados = new Set(
    notas
      .map((n) => n.numero)
      .filter((n) => n.startsWith(prefixo))
      .map((n) => parseInt(n.replace(prefixo, ''), 10))
      .filter((n) => !isNaN(n)),
  );

  let sequencia = 1;
  while (numerosUsados.has(sequencia)) {
    sequencia += 1;
  }

  return `${prefixo}${String(sequencia).padStart(6, '0')}`;
}
