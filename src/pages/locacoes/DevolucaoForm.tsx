import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Input,
  Select,
  TextArea,
} from '../../components';
import type { SelectOption } from '../../components';
import { calcularDiarias, calcularValorLocacao } from '../../models/Locacao';
import type { Locacao } from '../../models/Locacao';
import type { Cliente } from '../../models/Cliente';
import type { Veiculo } from '../../models/Veiculo';
import type { Modelo } from '../../models/Modelo';
import type { Marca } from '../../models/Marca';
import type { Categoria } from '../../models/Categoria';
import type { NivelCombustivel } from '../../models/Vistoria';
import { locacaoService } from '../../service/locacaoService';
import { clienteService } from '../../service/clienteService';
import { veiculoService } from '../../service/veiculoService';
import { modeloService } from '../../service/modeloService';
import { marcaService } from '../../service/marcaService';
import { categoriaService } from '../../service/categoriaService';
import { vistoriaService } from '../../service/vistoriaService';
import {
  extrairMensagemErro,
  formatarData,
  formatarMoeda,
  obterDataHoraLocalInput,
} from '../../utils/formatters';

const OPCOES_COMBUSTIVEL: SelectOption[] = [
  { value: 'RESERVA', label: 'Reserva' },
  { value: '1/4', label: '1/4 de tanque' },
  { value: '1/2', label: '1/2 tanque' },
  { value: '3/4', label: '3/4 de tanque' },
  { value: 'CHEIO', label: 'Tanque cheio' },
];

const VALORES_COMBUSTIVEL: NivelCombustivel[] = [
  'RESERVA',
  '1/4',
  '1/2',
  '3/4',
  'CHEIO',
];

function isNivelCombustivel(valor: string): valor is NivelCombustivel {
  return VALORES_COMBUSTIVEL.some((item) => item === valor);
}

interface ErrosDevolucao {
  dataDevolucaoReal?: string;
  kmDevolucao?: string;
  nivelCombustivel?: string;
  observacoes?: string;
}

function DevolucaoForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [locacao, setLocacao] = useState<Locacao | null>(null);
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [veiculo, setVeiculo] = useState<Veiculo | null>(null);
  const [modelo, setModelo] = useState<Modelo | null>(null);
  const [marca, setMarca] = useState<Marca | null>(null);
  const [categoria, setCategoria] = useState<Categoria | null>(null);

  const [dataDevolucaoReal, setDataDevolucaoReal] = useState<string>(() =>
    obterDataHoraLocalInput(),
  );
  const [kmDevolucao, setKmDevolucao] = useState<number>(0);
  const [nivelCombustivel, setNivelCombustivel] =
    useState<NivelCombustivel>('CHEIO');
  const [observacoes, setObservacoes] = useState<string>(
    'Veículo devolvido sem avarias e em condições normais de uso.',
  );

  const [erros, setErros] = useState<ErrosDevolucao>({});
  const [erroGeral, setErroGeral] = useState<string>('');
  const [carregando, setCarregando] = useState<boolean>(true);
  const [salvando, setSalvando] = useState<boolean>(false);

  useEffect(() => {
    if (!id) return;
    async function carregar(): Promise<void> {
      try {
        setCarregando(true);
        setErroGeral('');
        const dadosLocacao = await locacaoService.buscarPorId(id ?? '');
        setLocacao(dadosLocacao);
        setKmDevolucao(dadosLocacao.kmRetirada);

        const [dadosCliente, dadosVeiculo] = await Promise.all([
          clienteService.buscarPorId(dadosLocacao.clienteId),
          veiculoService.buscarPorId(dadosLocacao.veiculoId),
        ]);
        setCliente(dadosCliente);
        setVeiculo(dadosVeiculo);

        const dadosModelo = await modeloService.buscarPorId(
          dadosVeiculo.modeloId,
        );
        setModelo(dadosModelo);

        const [dadosMarca, dadosCategoria] = await Promise.all([
          marcaService.buscarPorId(dadosModelo.marcaId),
          categoriaService.buscarPorId(dadosModelo.categoriaId),
        ]);
        setMarca(dadosMarca);
        setCategoria(dadosCategoria);
      } catch (err: unknown) {
        setErroGeral(
          extrairMensagemErro(
            err,
            'Não foi possível carregar os dados da locação para devolução.',
          ),
        );
      } finally {
        setCarregando(false);
      }
    }
    void carregar();
  }, [id]);

  const valorDiaria = categoria?.valorLocacao ?? 0;
  const diariasReais = locacao
    ? calcularDiarias(locacao.dataRetirada, dataDevolucaoReal)
    : 0;
  const valorRecalculado = locacao
    ? calcularValorLocacao(
        locacao.dataRetirada,
        dataDevolucaoReal,
        valorDiaria,
      )
    : 0;
  const kmPercorridos = locacao
    ? Math.max(0, kmDevolucao - locacao.kmRetirada)
    : 0;

  const kmInvalidoRn04 = Boolean(
    locacao && Number.isFinite(kmDevolucao) && kmDevolucao < locacao.kmRetirada,
  );

  function validar(): boolean {
    if (!locacao) return false;
    const novosErros: ErrosDevolucao = {};

    if (!dataDevolucaoReal) {
      novosErros.dataDevolucaoReal =
        'Informe a data e hora real da devolução.';
    } else {
      const tsRetirada = new Date(locacao.dataRetirada).getTime();
      const tsDevolucao = new Date(dataDevolucaoReal).getTime();
      if (isNaN(tsRetirada) || isNaN(tsDevolucao) || tsDevolucao <= tsRetirada) {
        novosErros.dataDevolucaoReal =
          'A data real de devolução deve ser posterior à data de retirada.';
      }
    }

    if (!Number.isFinite(kmDevolucao) || kmDevolucao < locacao.kmRetirada) {
      const msgRn04 = `RN04: A quilometragem de devolução (${kmDevolucao} km) não pode ser menor que a quilometragem de retirada (${locacao.kmRetirada} km).`;
      novosErros.kmDevolucao = msgRn04;
      setErroGeral(msgRn04);
    }

    if (!nivelCombustivel) {
      novosErros.nivelCombustivel = 'Selecione o nível de combustível.';
    }

    if (!observacoes.trim()) {
      novosErros.observacoes =
        'Informe as observações da vistoria de devolução.';
    }

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    setErroGeral('');
    if (!validar() || !locacao?.id || !veiculo?.id) return;

    try {
      setSalvando(true);

      await vistoriaService.criar({
        tipo: 'DEVOLUCAO',
        data: dataDevolucaoReal,
        km: Number(kmDevolucao),
        nivelCombustivel,
        observacoes: observacoes.trim(),
        locacaoId: locacao.id,
      });

      await locacaoService.atualizar(locacao.id, {
        ...locacao,
        dataDevolucaoReal,
        kmDevolucao: Number(kmDevolucao),
        valorTotal: valorRecalculado,
        status: 'FINALIZADA',
      });

      await veiculoService.atualizar(veiculo.id, {
        ...veiculo,
        kmRodado: Number(kmDevolucao),
      });

      navigate(`/locacoes/${locacao.id}`, {
        state: {
          mensagemSucesso:
            'Devolução concluída com sucesso! Vistoria registrada e veículo liberado.',
        },
      });
    } catch (err: unknown) {
      setErroGeral(
        extrairMensagemErro(err, 'Erro ao finalizar a devolução do veículo.'),
      );
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <Card title="Devolução de Veículo">
        <p className="text-center text-muted my-4">
          Carregando informações da locação...
        </p>
      </Card>
    );
  }

  if (!locacao) {
    return (
      <div>
        <Alert
          type="danger"
          message={erroGeral || 'Locação não encontrada.'}
        />
        <Button
          label="Voltar para Locações"
          variant="secondary"
          onClick={() => navigate('/locacoes')}
        />
      </div>
    );
  }

  if (locacao.status !== 'ABERTA') {
    return (
      <div>
        <Alert
          type="warning"
          message={`Esta locação não pode receber devolução pois já se encontra com status "${locacao.status}".`}
        />
        <Button
          label="Voltar para Locações"
          variant="secondary"
          onClick={() => navigate('/locacoes')}
        />
      </div>
    );
  }

  const descricaoVeiculo = veiculo
    ? `${veiculo.placa} - ${marca?.nome ?? ''} ${modelo?.nome ?? ''}`.trim()
    : '-';

  return (
    <div>
      <Alert type="danger" message={erroGeral} onClose={() => setErroGeral('')} />

      {kmInvalidoRn04 && !erroGeral && (
        <Alert
          type="danger"
          message={`RN04: O KM de devolução (${kmDevolucao} km) não pode ser menor que o KM de retirada (${locacao.kmRetirada} km).`}
        />
      )}

      <Card
        title="Resumo da Locação"
        subtitle={`Locação #${locacao.id ?? ''} — Conferência para encerramento`}
        className="mb-4"
      >
        <div className="row g-3">
          <div className="col-12 col-md-4">
            <div className="text-muted small">Cliente</div>
            <div className="fw-semibold">{cliente?.nome ?? '-'}</div>
          </div>
          <div className="col-12 col-md-4">
            <div className="text-muted small">Veículo</div>
            <div className="fw-semibold">{descricaoVeiculo}</div>
          </div>
          <div className="col-12 col-md-4">
            <div className="text-muted small">Categoria / Diária</div>
            <div className="fw-semibold">
              {categoria?.nome ?? '-'} ({formatarMoeda(valorDiaria)}/dia)
            </div>
          </div>
          <div className="col-12 col-md-3">
            <div className="text-muted small">Data de Retirada</div>
            <div className="fw-semibold">
              {formatarData(locacao.dataRetirada)}
            </div>
          </div>
          <div className="col-12 col-md-3">
            <div className="text-muted small">Devolução Prevista</div>
            <div className="fw-semibold">
              {formatarData(locacao.dataDevolucaoPrevista)}
            </div>
          </div>
          <div className="col-12 col-md-3">
            <div className="text-muted small">KM de Retirada</div>
            <div className="fw-semibold">
              {locacao.kmRetirada.toLocaleString('pt-BR')} km
            </div>
          </div>
          <div className="col-12 col-md-3">
            <div className="text-muted small">Valor Previsto</div>
            <div className="fw-semibold">
              {formatarMoeda(locacao.valorTotal)}
            </div>
          </div>
        </div>
      </Card>

      <form onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className="row g-4">
          <div className="col-12 col-lg-8">
            <Card
              title="Vistoria de Devolução"
              subtitle="Preencha os dados reais de retorno do veículo (RF11 / RN04)"
            >
              <div className="row">
                <div className="col-12 col-md-6">
                  <Input
                    label="Data e Hora Real da Devolução"
                    name="dataDevolucaoReal"
                    type="datetime-local"
                    value={dataDevolucaoReal}
                    onChange={(e) => {
                      setDataDevolucaoReal(e.target.value);
                      if (erros.dataDevolucaoReal) {
                        setErros({ ...erros, dataDevolucaoReal: undefined });
                      }
                    }}
                    error={erros.dataDevolucaoReal}
                    required
                    disabled={salvando}
                  />
                </div>
                <div className="col-12 col-md-6">
                  <Input
                    label="Quilometragem de Devolução (KM)"
                    name="kmDevolucao"
                    type="number"
                    min={locacao.kmRetirada}
                    step={1}
                    value={kmDevolucao}
                    onChange={(e) => {
                      const novoKm = Number(e.target.value);
                      setKmDevolucao(novoKm);
                      if (novoKm < locacao.kmRetirada) {
                        setErros({
                          ...erros,
                          kmDevolucao: `RN04: Não pode ser menor que ${locacao.kmRetirada} km.`,
                        });
                      } else if (erros.kmDevolucao) {
                        setErros({ ...erros, kmDevolucao: undefined });
                        setErroGeral('');
                      }
                    }}
                    error={erros.kmDevolucao}
                    required
                    disabled={salvando}
                  />
                </div>
              </div>

              <Select
                label="Nível de Combustível na Devolução"
                name="nivelCombustivel"
                value={nivelCombustivel}
                options={OPCOES_COMBUSTIVEL}
                onChange={(e) => {
                  if (isNivelCombustivel(e.target.value)) {
                    setNivelCombustivel(e.target.value);
                  }
                  if (erros.nivelCombustivel) {
                    setErros({ ...erros, nivelCombustivel: undefined });
                  }
                }}
                error={erros.nivelCombustivel}
                required
                disabled={salvando}
              />

              <TextArea
                label="Observações da Vistoria de Devolução"
                name="observacoes"
                rows={3}
                value={observacoes}
                onChange={(e) => {
                  setObservacoes(e.target.value);
                  if (erros.observacoes) {
                    setErros({ ...erros, observacoes: undefined });
                  }
                }}
                placeholder="Descreva condições da carroceria, interior, combustível e eventuais avarias..."
                error={erros.observacoes}
                required
                disabled={salvando}
              />
            </Card>
          </div>

          <div className="col-12 col-lg-4">
            <Card
              title="Fechamento da Locação"
              subtitle="Recálculo automático em tempo real (RF11)"
            >
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Diárias Reais:</span>
                <span className="fw-semibold">{diariasReais}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">KM Percorridos:</span>
                <span className="fw-semibold">
                  {kmPercorridos.toLocaleString('pt-BR')} km
                </span>
              </div>
              <div className="d-flex justify-content-between mb-3">
                <span className="text-muted">Valor Previsto Inicial:</span>
                <span className="fw-semibold">
                  {formatarMoeda(locacao.valorTotal)}
                </span>
              </div>
              <hr />
              <div className="d-flex justify-content-between align-items-center mb-4">
                <span className="fw-bold">Valor Total Recalculado:</span>
                <span className="fs-4 fw-bold text-success">
                  {formatarMoeda(valorRecalculado)}
                </span>
              </div>

              <div className="d-grid gap-2">
                <Button
                  label={
                    salvando
                      ? 'Finalizando Locação...'
                      : 'Confirmar Devolução'
                  }
                  variant="success"
                  type="submit"
                  disabled={salvando || kmInvalidoRn04}
                />
                <Button
                  label="Cancelar"
                  variant="secondary"
                  disabled={salvando}
                  onClick={() => navigate('/locacoes')}
                />
              </div>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}

export default DevolucaoForm;
