import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Table,
} from '../../components';
import type { SelectOption, TableColumn } from '../../components';
import type { Locacao, StatusLocacao } from '../../models/Locacao';
import { isCnhVencida } from '../../models/Cliente';
import type { Cliente } from '../../models/Cliente';
import type { Veiculo } from '../../models/Veiculo';
import type { Modelo } from '../../models/Modelo';
import type { Marca } from '../../models/Marca';
import type { Categoria } from '../../models/Categoria';
import type { Contrato } from '../../models/Contrato';
import type { Vistoria } from '../../models/Vistoria';
import type {
  FormaPagamento,
  Pagamento,
  StatusPagamento,
} from '../../models/Pagamento';
import { gerarNumeroNotaFiscal } from '../../models/NotaFiscal';
import type { NotaFiscal } from '../../models/NotaFiscal';
import { locacaoService } from '../../service/locacaoService';
import { clienteService } from '../../service/clienteService';
import { veiculoService } from '../../service/veiculoService';
import { modeloService } from '../../service/modeloService';
import { marcaService } from '../../service/marcaService';
import { categoriaService } from '../../service/categoriaService';
import { contratoService } from '../../service/contratoService';
import { vistoriaService } from '../../service/vistoriaService';
import { pagamentoService } from '../../service/pagamentoService';
import { notaFiscalService } from '../../service/notaFiscalService';
import {
  extrairMensagemErro,
  formatarData,
  formatarMoeda,
  obterDataHojeIso,
  obterDataHoraLocalInput,
} from '../../utils/formatters';

interface EstadoNavegacaoLocacao {
  mensagemSucesso?: string;
}

function isEstadoNavegacaoLocacao(
  valor: unknown,
): valor is EstadoNavegacaoLocacao {
  return typeof valor === 'object' && valor !== null;
}

const OPCOES_FORMA_PAGAMENTO: SelectOption[] = [
  { value: 'PIX', label: 'PIX' },
  { value: 'CARTAO_CREDITO', label: 'Cartão de Crédito' },
  { value: 'CARTAO_DEBITO', label: 'Cartão de Débito' },
  { value: 'DINHEIRO', label: 'Dinheiro' },
  { value: 'BOLETO', label: 'Boleto' },
];

const VALORES_FORMA_PAGAMENTO: FormaPagamento[] = [
  'PIX',
  'CARTAO_CREDITO',
  'CARTAO_DEBITO',
  'DINHEIRO',
  'BOLETO',
];

function isFormaPagamento(valor: string): valor is FormaPagamento {
  return VALORES_FORMA_PAGAMENTO.some((f) => f === valor);
}

const OPCOES_STATUS_PAGAMENTO: SelectOption[] = [
  { value: 'APROVADO', label: 'Aprovado (Pago)' },
  { value: 'PENDENTE', label: 'Pendente' },
  { value: 'ESTORNADO', label: 'Estornado' },
];

const VALORES_STATUS_PAGAMENTO: StatusPagamento[] = [
  'APROVADO',
  'PENDENTE',
  'ESTORNADO',
];

function isStatusPagamento(valor: string): valor is StatusPagamento {
  return VALORES_STATUS_PAGAMENTO.some((s) => s === valor);
}

function formatarFormaPagamento(forma: FormaPagamento): string {
  const encontrado = OPCOES_FORMA_PAGAMENTO.find((op) => op.value === forma);
  return encontrado ? encontrado.label : forma;
}

function renderizarBadgeStatusLocacao(status: StatusLocacao): React.ReactNode {
  if (status === 'ABERTA') {
    return <span className="badge bg-primary">Aberta</span>;
  }
  if (status === 'FINALIZADA') {
    return <span className="badge bg-success">Finalizada</span>;
  }
  return <span className="badge bg-secondary">Cancelada</span>;
}

function renderizarBadgeStatusPagamento(
  status: StatusPagamento,
): React.ReactNode {
  if (status === 'APROVADO') {
    return <span className="badge bg-success">Aprovado</span>;
  }
  if (status === 'PENDENTE') {
    return <span className="badge bg-warning text-dark">Pendente</span>;
  }
  return <span className="badge bg-secondary">Estornado</span>;
}

interface ErrosPagamentoForm {
  data?: string;
  valor?: string;
  forma?: string;
  status?: string;
}

function LocacaoDetalhe() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const mensagemInicial = isEstadoNavegacaoLocacao(location.state)
    ? (location.state.mensagemSucesso ?? '')
    : '';

  const [locacao, setLocacao] = useState<Locacao | null>(null);
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [veiculo, setVeiculo] = useState<Veiculo | null>(null);
  const [modelo, setModelo] = useState<Modelo | null>(null);
  const [marca, setMarca] = useState<Marca | null>(null);
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [contrato, setContrato] = useState<Contrato | null>(null);
  const [vistorias, setVistorias] = useState<Vistoria[]>([]);
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [notaFiscal, setNotaFiscal] = useState<NotaFiscal | null>(null);

  const [carregando, setCarregando] = useState<boolean>(true);
  const [erro, setErro] = useState<string>('');
  const [sucesso, setSucesso] = useState<string>(mensagemInicial);

  const [mostrarModalCancelamento, setMostrarModalCancelamento] =
    useState<boolean>(false);
  const [cancelandoLocacao, setCancelandoLocacao] = useState<boolean>(false);

  const [mostrarFormPagamento, setMostrarFormPagamento] =
    useState<boolean>(false);
  const [dataPagamento, setDataPagamento] = useState<string>(() =>
    obterDataHoraLocalInput(),
  );
  const [valorPagamento, setValorPagamento] = useState<number>(0);
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>('PIX');
  const [statusPagamento, setStatusPagamento] =
    useState<StatusPagamento>('APROVADO');
  const [errosPagamento, setErrosPagamento] = useState<ErrosPagamentoForm>({});
  const [salvandoPagamento, setSalvandoPagamento] = useState<boolean>(false);

  const [pagamentoParaExcluir, setPagamentoParaExcluir] =
    useState<Pagamento | null>(null);
  const [excluindoPagamento, setExcluindoPagamento] = useState<boolean>(false);

  const [emitindoNota, setEmitindoNota] = useState<boolean>(false);

  useEffect(() => {
    if (!id) return;
    async function carregarDetalhes(): Promise<void> {
      try {
        setCarregando(true);
        setErro('');
        const locacaoId = id ?? '';

        const [
          dadosLocacao,
          dadosContrato,
          listaVistorias,
          listaPagamentos,
          dadosNotaFiscal,
        ] = await Promise.all([
          locacaoService.buscarPorId(locacaoId),
          contratoService.buscarPorLocacao(locacaoId),
          vistoriaService.listarPorLocacao(locacaoId),
          pagamentoService.listarPorLocacao(locacaoId),
          notaFiscalService.buscarPorLocacao(locacaoId),
        ]);

        setLocacao(dadosLocacao);
        setContrato(dadosContrato);
        setVistorias(listaVistorias);
        setPagamentos(listaPagamentos);
        setNotaFiscal(dadosNotaFiscal);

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
        setErro(
          extrairMensagemErro(
            err,
            'Não foi possível carregar os detalhes da locação.',
          ),
        );
      } finally {
        setCarregando(false);
      }
    }

    void carregarDetalhes();
  }, [id]);

  const totalPago = pagamentos
    .filter((p) => p.status === 'APROVADO')
    .reduce((acc, p) => acc + p.valor, 0);

  const valorTotalLocacao = locacao?.valorTotal ?? 0;
  const saldoRestante = Math.max(0, valorTotalLocacao - totalPago);

  function alternarFormularioPagamento(): void {
    if (!mostrarFormPagamento) {
      setDataPagamento(obterDataHoraLocalInput());
      setValorPagamento(
        saldoRestante > 0 ? Number(saldoRestante.toFixed(2)) : 0,
      );
      setFormaPagamento('PIX');
      setStatusPagamento('APROVADO');
      setErrosPagamento({});
    }
    setMostrarFormPagamento((prev) => !prev);
  }

  async function confirmarCancelamentoLocacao(): Promise<void> {
    if (!locacao?.id) return;
    try {
      setCancelandoLocacao(true);
      setErro('');
      setSucesso('');
      const atualizada = await locacaoService.atualizar(locacao.id, {
        ...locacao,
        status: 'CANCELADA',
      });
      setLocacao(atualizada);
      setMostrarModalCancelamento(false);
      setSucesso('Locação cancelada com sucesso.');
    } catch (err: unknown) {
      setMostrarModalCancelamento(false);
      setErro(extrairMensagemErro(err, 'Erro ao cancelar a locação.'));
    } finally {
      setCancelandoLocacao(false);
    }
  }

  function validarPagamento(): boolean {
    const novosErros: ErrosPagamentoForm = {};
    if (!dataPagamento) {
      novosErros.data = 'Informe a data e hora do pagamento.';
    }
    if (!Number.isFinite(valorPagamento) || valorPagamento <= 0) {
      novosErros.valor = 'O valor do pagamento deve ser maior que zero.';
    }
    if (!formaPagamento) {
      novosErros.forma = 'Selecione a forma de pagamento.';
    }
    if (!statusPagamento) {
      novosErros.status = 'Selecione o status do pagamento.';
    }
    setErrosPagamento(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  async function handleSalvarPagamento(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    if (!locacao?.id || !validarPagamento()) return;

    try {
      setSalvandoPagamento(true);
      setErro('');
      setSucesso('');
      await pagamentoService.criar({
        data: dataPagamento,
        valor: Number(valorPagamento),
        forma: formaPagamento,
        status: statusPagamento,
        locacaoId: locacao.id,
      });

      const pagamentosAtualizados = await pagamentoService.listarPorLocacao(
        locacao.id,
      );
      setPagamentos(pagamentosAtualizados);
      setMostrarFormPagamento(false);
      setSucesso('Pagamento registrado com sucesso.');
    } catch (err: unknown) {
      setErro(extrairMensagemErro(err, 'Erro ao registrar pagamento.'));
    } finally {
      setSalvandoPagamento(false);
    }
  }

  async function confirmarExclusaoPagamento(): Promise<void> {
    if (!pagamentoParaExcluir?.id || !locacao?.id) return;
    try {
      setExcluindoPagamento(true);
      setErro('');
      setSucesso('');
      await pagamentoService.excluir(pagamentoParaExcluir.id);
      const pagamentosAtualizados = await pagamentoService.listarPorLocacao(
        locacao.id,
      );
      setPagamentos(pagamentosAtualizados);
      setPagamentoParaExcluir(null);
      setSucesso('Pagamento excluído com sucesso.');
    } catch (err: unknown) {
      setPagamentoParaExcluir(null);
      setErro(extrairMensagemErro(err, 'Erro ao excluir o pagamento.'));
    } finally {
      setExcluindoPagamento(false);
    }
  }

  async function handleEmitirNotaFiscal(): Promise<void> {
    if (!locacao?.id) return;
    if (locacao.status !== 'FINALIZADA') {
      setErro(
        'RN05: A Nota Fiscal só pode ser emitida para locações com status Finalizada.',
      );
      return;
    }

    try {
      setEmitindoNota(true);
      setErro('');
      setSucesso('');
      const todasNotas = await notaFiscalService.listar();
      const numeroGerado = gerarNumeroNotaFiscal(todasNotas);
      const novaNota = await notaFiscalService.criar({
        numero: numeroGerado,
        serie: '001',
        dataEmissao: obterDataHojeIso(),
        valor: locacao.valorTotal,
        locacaoId: locacao.id,
      });
      setNotaFiscal(novaNota);
      setSucesso(`Nota Fiscal ${novaNota.numero} emitida com sucesso!`);
    } catch (err: unknown) {
      setErro(extrairMensagemErro(err, 'Erro ao emitir a Nota Fiscal.'));
    } finally {
      setEmitindoNota(false);
    }
  }

  const colunasVistorias: TableColumn<Vistoria>[] = [
    {
      header: 'Tipo',
      render: (item) =>
        item.tipo === 'RETIRADA' ? (
          <span className="badge bg-info text-dark">Retirada</span>
        ) : (
          <span className="badge bg-success">Devolução</span>
        ),
    },
    {
      header: 'Data',
      render: (item) => formatarData(item.data),
    },
    {
      header: 'KM',
      render: (item) => `${item.km.toLocaleString('pt-BR')} km`,
    },
    {
      header: 'Nível de Combustível',
      accessor: 'nivelCombustivel',
    },
    {
      header: 'Observações',
      accessor: 'observacoes',
    },
  ];

  const colunasPagamentos: TableColumn<Pagamento>[] = [
    {
      header: 'Data',
      render: (item) => formatarData(item.data),
    },
    {
      header: 'Valor',
      render: (item) => formatarMoeda(item.valor),
    },
    {
      header: 'Forma',
      render: (item) => formatarFormaPagamento(item.forma),
    },
    {
      header: 'Status',
      render: (item) => renderizarBadgeStatusPagamento(item.status),
    },
  ];

  if (carregando) {
    return (
      <Card title="Detalhes da Locação">
        <p className="text-center text-muted my-4">
          Carregando detalhes completos da locação...
        </p>
      </Card>
    );
  }

  if (!locacao) {
    return (
      <div>
        <Alert
          type="danger"
          message={erro || 'Locação não encontrada.'}
        />
        <Button
          label="Voltar"
          variant="secondary"
          onClick={() => navigate('/locacoes')}
        />
      </div>
    );
  }

  return (
    <div>
      <Alert type="danger" message={erro} onClose={() => setErro('')} />
      <Alert type="success" message={sucesso} onClose={() => setSucesso('')} />

      {/* a) Cabeçalho da Locação */}
      <Card className="mb-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div className="d-flex align-items-center gap-3 flex-wrap">
            <h1 className="h3 mb-0">Locação #{locacao.id}</h1>
            {renderizarBadgeStatusLocacao(locacao.status)}
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Button
              label="Voltar"
              variant="secondary"
              onClick={() => navigate('/locacoes')}
            />
            {locacao.status === 'ABERTA' && (
              <>
                <Button
                  label="Registrar Devolução"
                  variant="success"
                  onClick={() =>
                    navigate(`/locacoes/${locacao.id ?? ''}/devolucao`)
                  }
                />
                <Button
                  label="Cancelar Locação"
                  variant="outline-danger"
                  onClick={() => setMostrarModalCancelamento(true)}
                />
              </>
            )}
          </div>
        </div>
      </Card>

      {/* b) Resumo da Locação + Cliente + Veículo (RF15) */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-4">
          <Card
            title="Resumo da Locação"
            subtitle="Período, quilometragem e tarifa"
            className="h-100"
          >
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Retirada:</span>
              <span className="fw-semibold">
                {formatarData(locacao.dataRetirada)}
              </span>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Devolução Prevista:</span>
              <span className="fw-semibold">
                {formatarData(locacao.dataDevolucaoPrevista)}
              </span>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Devolução Real:</span>
              <span className="fw-semibold">
                {locacao.dataDevolucaoReal
                  ? formatarData(locacao.dataDevolucaoReal)
                  : 'Em aberto'}
              </span>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">KM Retirada:</span>
              <span className="fw-semibold">
                {locacao.kmRetirada.toLocaleString('pt-BR')} km
              </span>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">KM Devolução:</span>
              <span className="fw-semibold">
                {locacao.kmDevolucao !== null &&
                locacao.kmDevolucao !== undefined
                  ? `${locacao.kmDevolucao.toLocaleString('pt-BR')} km`
                  : '-'}
              </span>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Valor da Diária:</span>
              <span className="fw-semibold">
                {categoria ? formatarMoeda(categoria.valorLocacao) : '-'}
              </span>
            </div>
            <hr />
            <div className="d-flex justify-content-between align-items-center">
              <span className="fw-bold">Valor Total:</span>
              <span className="fs-5 fw-bold text-success">
                {formatarMoeda(locacao.valorTotal)}
              </span>
            </div>
          </Card>
        </div>

        <div className="col-12 col-lg-4">
          <Card
            title="Cliente"
            subtitle="Dados do locatário"
            className="h-100"
          >
            {cliente ? (
              <>
                <div className="mb-2">
                  <span className="text-muted d-block small">Nome</span>
                  <span className="fw-semibold">{cliente.nome}</span>
                </div>
                <div className="row mb-2">
                  <div className="col-6">
                    <span className="text-muted d-block small">CPF</span>
                    <span className="fw-semibold">{cliente.cpf}</span>
                  </div>
                  <div className="col-6">
                    <span className="text-muted d-block small">CNH</span>
                    <span className="fw-semibold">{cliente.cnh}</span>
                  </div>
                </div>
                <div className="mb-2">
                  <span className="text-muted d-block small">
                    Validade da CNH
                  </span>
                  <span className="fw-semibold">
                    {formatarData(cliente.validadeCnh)}
                    {isCnhVencida(cliente.validadeCnh) && (
                      <span className="badge bg-danger ms-2">Vencida</span>
                    )}
                  </span>
                </div>
                <div className="mb-2">
                  <span className="text-muted d-block small">Telefone</span>
                  <span className="fw-semibold">{cliente.telefone}</span>
                </div>
                <div>
                  <span className="text-muted d-block small">E-mail</span>
                  <span className="fw-semibold">{cliente.email}</span>
                </div>
              </>
            ) : (
              <p className="text-muted mb-0">Cliente não localizado.</p>
            )}
          </Card>
        </div>

        <div className="col-12 col-lg-4">
          <Card
            title="Veículo"
            subtitle="Identificação do veículo locado"
            className="h-100"
          >
            {veiculo ? (
              <>
                <div className="row mb-2">
                  <div className="col-6">
                    <span className="text-muted d-block small">Placa</span>
                    <span className="fw-semibold">{veiculo.placa}</span>
                  </div>
                  <div className="col-6">
                    <span className="text-muted d-block small">Cor</span>
                    <span className="fw-semibold">{veiculo.cor}</span>
                  </div>
                </div>
                <div className="mb-2">
                  <span className="text-muted d-block small">Chassi</span>
                  <span className="fw-semibold">{veiculo.chassi}</span>
                </div>
                <div className="mb-2">
                  <span className="text-muted d-block small">
                    Marca / Modelo / Ano
                  </span>
                  <span className="fw-semibold">
                    {`${marca?.nome ?? ''} ${modelo?.nome ?? ''}`.trim()} (
                    {veiculo.anoFabricacao})
                  </span>
                </div>
                <div className="row">
                  <div className="col-6">
                    <span className="text-muted d-block small">Categoria</span>
                    <span className="fw-semibold">
                      {categoria?.nome ?? '-'}
                    </span>
                  </div>
                  <div className="col-6">
                    <span className="text-muted d-block small">KM Atual</span>
                    <span className="fw-semibold">
                      {veiculo.kmRodado.toLocaleString('pt-BR')} km
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-muted mb-0">Veículo não localizado.</p>
            )}
          </Card>
        </div>
      </div>

      {/* c) Card Contrato (RF09 + RF15) */}
      <Card
        title="Contrato de Locação"
        subtitle="Instrumento contratual vinculado à locação (RF09)"
        className="mb-4"
      >
        {contrato ? (
          <div>
            <div className="row mb-3">
              <div className="col-12 col-md-6">
                <span className="text-muted small d-block">
                  Número do Contrato
                </span>
                <span className="fw-bold">{contrato.numero}</span>
              </div>
              <div className="col-12 col-md-6">
                <span className="text-muted small d-block">Data de Emissão</span>
                <span className="fw-semibold">
                  {formatarData(contrato.dataEmissao)}
                </span>
              </div>
            </div>
            <div>
              <span className="text-muted small d-block mb-1">
                Termos e Condições
              </span>
              <div className="p-3 bg-light border rounded">
                {contrato.termos}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-muted mb-0">
            Nenhum contrato encontrado para esta locação.
          </p>
        )}
      </Card>

      {/* d) Card Vistorias (RF10, RF11, RF15) */}
      <Card
        title="Vistorias"
        subtitle="Registros de conferência na retirada e na devolução (RF10 / RF11)"
        className="mb-4"
      >
        <Table<Vistoria>
          columns={colunasVistorias}
          data={vistorias}
          keyExtractor={(item) => item.id ?? `${item.tipo}-${item.data}`}
          emptyMessage="Nenhuma vistoria registrada para esta locação."
        />
      </Card>

      {/* e) Card Pagamentos (RF12 + RF15) */}
      <Card
        title="Pagamentos"
        subtitle="Controle financeiro de cauções, parcelas e quitação (RF12)"
        headerAction={
          <Button
            label={
              mostrarFormPagamento ? 'Fechar Formulário' : 'Registrar Pagamento'
            }
            variant={mostrarFormPagamento ? 'secondary' : 'primary'}
            size="sm"
            onClick={alternarFormularioPagamento}
          />
        }
        className="mb-4"
      >
        <div className="row g-3 mb-4">
          <div className="col-12 col-md-4">
            <div className="p-3 bg-light border rounded">
              <span className="text-muted small d-block">
                Valor Total da Locação
              </span>
              <span className="fs-5 fw-bold">
                {formatarMoeda(valorTotalLocacao)}
              </span>
            </div>
          </div>
          <div className="col-12 col-md-4">
            <div className="p-3 bg-light border rounded">
              <span className="text-muted small d-block">
                Total Pago (Aprovado)
              </span>
              <span className="fs-5 fw-bold text-success">
                {formatarMoeda(totalPago)}
              </span>
            </div>
          </div>
          <div className="col-12 col-md-4">
            <div className="p-3 bg-light border rounded">
              <span className="text-muted small d-block">Saldo Restante</span>
              <span
                className={`fs-5 fw-bold ${
                  saldoRestante > 0 ? 'text-danger' : 'text-success'
                }`}
              >
                {formatarMoeda(saldoRestante)}
              </span>
            </div>
          </div>
        </div>

        {mostrarFormPagamento && (
          <div className="p-3 mb-4 border rounded bg-light">
            <h6 className="fw-bold mb-3">Novo Pagamento</h6>
            <form onSubmit={(e) => void handleSalvarPagamento(e)} noValidate>
              <div className="row">
                <div className="col-12 col-md-3">
                  <Input
                    label="Data e Hora"
                    name="dataPagamento"
                    type="datetime-local"
                    value={dataPagamento}
                    onChange={(e) => {
                      setDataPagamento(e.target.value);
                      if (errosPagamento.data) {
                        setErrosPagamento({
                          ...errosPagamento,
                          data: undefined,
                        });
                      }
                    }}
                    error={errosPagamento.data}
                    required
                    disabled={salvandoPagamento}
                  />
                </div>
                <div className="col-12 col-md-3">
                  <Input
                    label="Valor (R$)"
                    name="valorPagamento"
                    type="number"
                    min={0.01}
                    step={0.01}
                    value={valorPagamento}
                    onChange={(e) => {
                      setValorPagamento(Number(e.target.value));
                      if (errosPagamento.valor) {
                        setErrosPagamento({
                          ...errosPagamento,
                          valor: undefined,
                        });
                      }
                    }}
                    error={errosPagamento.valor}
                    required
                    disabled={salvandoPagamento}
                  />
                </div>
                <div className="col-12 col-md-3">
                  <Select
                    label="Forma de Pagamento"
                    name="formaPagamento"
                    value={formaPagamento}
                    options={OPCOES_FORMA_PAGAMENTO}
                    onChange={(e) => {
                      if (isFormaPagamento(e.target.value)) {
                        setFormaPagamento(e.target.value);
                      }
                      if (errosPagamento.forma) {
                        setErrosPagamento({
                          ...errosPagamento,
                          forma: undefined,
                        });
                      }
                    }}
                    error={errosPagamento.forma}
                    required
                    disabled={salvandoPagamento}
                  />
                </div>
                <div className="col-12 col-md-3">
                  <Select
                    label="Status"
                    name="statusPagamento"
                    value={statusPagamento}
                    options={OPCOES_STATUS_PAGAMENTO}
                    onChange={(e) => {
                      if (isStatusPagamento(e.target.value)) {
                        setStatusPagamento(e.target.value);
                      }
                      if (errosPagamento.status) {
                        setErrosPagamento({
                          ...errosPagamento,
                          status: undefined,
                        });
                      }
                    }}
                    error={errosPagamento.status}
                    required
                    disabled={salvandoPagamento}
                  />
                </div>
              </div>
              <div className="d-flex justify-content-end gap-2">
                <Button
                  label="Cancelar"
                  variant="secondary"
                  size="sm"
                  disabled={salvandoPagamento}
                  onClick={() => setMostrarFormPagamento(false)}
                />
                <Button
                  label={
                    salvandoPagamento ? 'Salvando...' : 'Salvar Pagamento'
                  }
                  variant="success"
                  size="sm"
                  type="submit"
                  disabled={salvandoPagamento}
                />
              </div>
            </form>
          </div>
        )}

        <Table<Pagamento>
          columns={colunasPagamentos}
          data={pagamentos}
          keyExtractor={(item) =>
            item.id ?? `${item.data}-${item.valor}-${item.forma}`
          }
          onDelete={(item) => setPagamentoParaExcluir(item)}
          emptyMessage="Nenhum pagamento registrado para esta locação."
        />
      </Card>

      {/* f) Card Nota Fiscal (RF13 + RN05 + RF15) */}
      <Card
        title="Nota Fiscal"
        subtitle="Documento fiscal da prestação de serviço (RF13 / RN05)"
      >
        {notaFiscal ? (
          <div className="row align-items-center g-3">
            <div className="col-12 col-md-3">
              <span className="text-muted small d-block">Número</span>
              <span className="fw-bold">{notaFiscal.numero}</span>
            </div>
            <div className="col-6 col-md-2">
              <span className="text-muted small d-block">Série</span>
              <span className="fw-semibold">{notaFiscal.serie}</span>
            </div>
            <div className="col-6 col-md-3">
              <span className="text-muted small d-block">Data de Emissão</span>
              <span className="fw-semibold">
                {formatarData(notaFiscal.dataEmissao)}
              </span>
            </div>
            <div className="col-6 col-md-2">
              <span className="text-muted small d-block">Valor</span>
              <span className="fw-bold text-success">
                {formatarMoeda(notaFiscal.valor)}
              </span>
            </div>
            <div className="col-6 col-md-2 text-md-end">
              <span className="badge bg-success fs-6">Emitida</span>
            </div>
          </div>
        ) : (
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              {locacao.status !== 'FINALIZADA' ? (
                <p className="text-muted mb-0">
                  <strong>RN05:</strong> A Nota Fiscal só pode ser emitida para
                  locações com status <strong>Finalizada</strong> (status atual:{' '}
                  {locacao.status}).
                </p>
              ) : (
                <p className="text-muted mb-0">
                  Locação finalizada e apta para emissão de Nota Fiscal no valor
                  de <strong>{formatarMoeda(locacao.valorTotal)}</strong>.
                </p>
              )}
            </div>
            <div>
              <Button
                label={emitindoNota ? 'Emitindo...' : 'Emitir Nota Fiscal'}
                variant="primary"
                disabled={locacao.status !== 'FINALIZADA' || emitindoNota}
                onClick={() => void handleEmitirNotaFiscal()}
              />
            </div>
          </div>
        )}
      </Card>

      {/* Modal Cancelamento de Locação */}
      <Modal
        show={mostrarModalCancelamento}
        title="Cancelar Locação"
        confirmLabel="Confirmar Cancelamento"
        confirmVariant="danger"
        loading={cancelandoLocacao}
        onClose={() => setMostrarModalCancelamento(false)}
        onConfirm={() => void confirmarCancelamentoLocacao()}
      >
        <p className="mb-0">
          Deseja realmente cancelar a <strong>Locação #{locacao.id}</strong>? O
          veículo voltará imediatamente ao status disponível.
        </p>
      </Modal>

      {/* Modal Exclusão de Pagamento */}
      <Modal
        show={pagamentoParaExcluir !== null}
        title="Excluir Pagamento"
        confirmLabel="Excluir"
        confirmVariant="danger"
        loading={excluindoPagamento}
        onClose={() => setPagamentoParaExcluir(null)}
        onConfirm={() => void confirmarExclusaoPagamento()}
      >
        <p className="mb-0">
          Deseja realmente excluir o pagamento de{' '}
          <strong>
            {pagamentoParaExcluir
              ? formatarMoeda(pagamentoParaExcluir.valor)
              : ''}
          </strong>
          ?
        </p>
      </Modal>
    </div>
  );
}

export default LocacaoDetalhe;
