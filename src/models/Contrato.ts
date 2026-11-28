export interface Contrato {
  id?: string;
  numero: string;
  dataEmissao: string;
  termos: string;
  locacaoId: string;
}

export const contratoInicial: Contrato = {
  numero: '',
  dataEmissao: '',
  termos: '',
  locacaoId: '',
};

/**
 * Gera um número de contrato único no formato "CONT-AAAA-XXXX",
 * garantindo que não colida com números já existentes.
 */
export function gerarNumeroContrato(contratos: Contrato[]): string {
  const ano = new Date().getFullYear();
  const prefixo = `CONT-${ano}-`;

  const numerosUsados = new Set(
    contratos
      .map((c) => c.numero)
      .filter((n) => n.startsWith(prefixo))
      .map((n) => parseInt(n.replace(prefixo, ''), 10))
      .filter((n) => !isNaN(n)),
  );

  let sequencia = 1;
  while (numerosUsados.has(sequencia)) {
    sequencia += 1;
  }

  return `${prefixo}${String(sequencia).padStart(4, '0')}`;
}
