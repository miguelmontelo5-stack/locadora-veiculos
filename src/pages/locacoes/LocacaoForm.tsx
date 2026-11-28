import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Input,
  Select,
  TextArea,
} from '../../components';
import type { SelectOption } from '../../components';
import { isCnhVencida } from '../../models/Cliente';
import type { Cliente } from '../../models/Cliente';
import { calcularStatusVeiculo } from '../../models/Veiculo';
import type { Veiculo } from '../../models/Veiculo';
import type { Modelo } from '../../models/Modelo';
import type { Marca } from '../../models/Marca';
import type { Categoria } from '../../models/Categoria';
import { calcularDiarias, calcularValorLocacao } from '../../models/Locacao';
import type { Locacao } from '../../models/Locacao';
import type { Manutencao } from '../../models/Manutencao';
import { gerarNumeroContrato } from '../../models/Contrato';
import type { Contrato } from '../../models/Contrato';
import type { NivelCombustivel } from '../../models/Vistoria';
import { clienteService } from '../../service/clienteService';
import { veiculoService } from '../../service/veiculoService';
import { modeloService } from '../../service/modeloService';
import { marcaService } from '../../service/marcaService';
import { categoriaService } from '../../service/categoriaService';
import { locacaoService } from '../../service/locacaoService';
import { manutencaoService } from '../../service/manutencaoService';
import { contratoService } from '../../service/contratoService';
import { vistoriaService } from '../../service/vistoriaService';
import {
  extrairMensagemErro,
  formatarData,
  formatarMoeda,
  obterDataHojeIso,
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

interface ErrosLocacaoForm {
  clienteId?: string;
  veiculoId?: string;
  dataRetirada?: string;
  dataDevolucaoPrevista?: string;
  kmRetirada?: string;
  nivelCombustivel?: string;
  observacoes?: string;
}

function LocacaoForm() {
  const navigate = useNavigate();

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [contratos, setContratos] = useState<Contrato[]>([]);

  const [clienteId, setClienteId] = useState<string>('');
  const [veiculoId, setVeiculoId] = useState<string>('');
  const [dataRetirada, setDataRetirada] = useState<string>(() =>
    obterDataHoraLocalInput(),
  );
  const [dataDevolucaoPrevista, setDataDevolucaoPrevista] = useState<string>(
    () => {
      const amanha = new Date();
      amanha.setDate(amanha.getDate() + 1);
      return obterDataHoraLocalInput(amanha);
    },
  );
  const [kmRetirada, setKmRetirada] = useState<number>(0);
  const [nivelCombustivel, setNivelCombustivel] =
    useState<NivelCombustivel>('CHEIO');
  const [observacoes, setObservacoes] = useState<string>(
    'Veículo entregue em perfeitas condições e documentação conferida.',
  );

  const [erros, setErros] = useState<ErrosLocacaoForm>({});
  const [erroGeral, setErroGeral] = useState<string>('');
  const [carregando, setCarregando] = useState<boolean>(true);
  const [salvando, setSalvando] = useState<boolean>(false);

  useEffect(() => {
    async function carregarTudo(): Promise<void> {
      try {
        setCarregando(true);
        setErroGeral('');
        const [
          listaClientes,
          listaVeiculos,
          listaModelos,
          listaMarcas,
          listaCategorias,
          listaLocacoes,
          listaManutencoes,
          listaContratos,
        ] = await Promise.all([
          clienteService.listar(),
          veiculoService.listar(),
          modeloService.listar(),
          marcaService.listar(),
          categoriaService.listar(),
          locacaoService.listar(),
          manutencaoService.listar(),
          contratoService.listar(),
        ]);
        setClientes(listaClientes);
        setVeiculos(listaVeiculos);
        setModelos(listaModelos);
        setMarcas(listaMarcas);
        setCategorias(listaCategorias);
        setLocacoes(listaLocacoes);
        setManutencoes(listaManutencoes);
        setContratos(listaContratos);
      } catch (err: unknown) {
        setErroGeral(
          extrairMensagemErro(
            err,
            'Erro ao carregar dados necessários para abertura da locação.',
          ),
        );
      } finally {
        setCarregando(false);
      }
    }
    void carregarTudo();
  }, []);

  const clienteSelecionado = clientes.find((c) => c.id === clienteId);
  const cnhClienteVencida = clienteSelecionado
    ? isCnhVencida(clienteSelecionado.validadeCnh)
    : false;

  const veiculosDisponiveis = veiculos.filter(
    (v) =>
      calcularStatusVeiculo(v.id ?? '', locacoes, manutencoes) === 'DISPONIVEL',
  );

  const veiculoSelecionado = veiculos.find((v) => v.id === veiculoId);
  const modeloSelecionado = veiculoSelecionado
    ? modelos.find((m) => m.id === veiculoSelecionado.modeloId)
    : undefined;
  const marcaSelecionada = modeloSelecionado
    ? marcas.find((ma) => ma.id === modeloSelecionado.marcaId)
    : undefined;
  const categoriaSelecionada = modeloSelecionado
    ? categorias.find((cat) => cat.id === modeloSelecionado.categoriaId)
    : undefined;

  const valorDiaria = categoriaSelecionada?.valorLocacao ?? 0;
  const quantidadeDiarias = calcularDiarias(
    dataRetirada,
    dataDevolucaoPrevista,
  );
  const valorTotalPrevisto = calcularValorLocacao(
    dataRetirada,
    dataDevolucaoPrevista,
    valorDiaria,
  );

  function handleSelecionarVeiculo(novoVeiculoId: string): void {
    setVeiculoId(novoVeiculoId);
    const encontrado = veiculos.find((v) => v.id === novoVeiculoId);
    if (encontrado) {
      setKmRetirada(encontrado.kmRodado);
    } else {
      setKmRetirada(0);
    }
    if (erros.veiculoId || erros.kmRetirada) {
      setErros({ ...erros, veiculoId: undefined, kmRetirada: undefined });
    }
  }

  function validarFormulario(
    listaLocacoesAtual: Locacao[],
    listaManutencoesAtual: Manutencao[],
  ): boolean {
    const novosErros: ErrosLocacaoForm = {};

    if (!clienteId || !clienteSelecionado) {
      novosErros.clienteId = 'Selecione o cliente.';
    } else if (isCnhVencida(clienteSelecionado.validadeCnh)) {
      novosErros.clienteId =
        'RN03: Não é permitido abrir locação para cliente com CNH vencida.';
    }

    if (!veiculoId || !veiculoSelecionado) {
      novosErros.veiculoId = 'Selecione um veículo disponível.';
    } else {
      const statusAtual = calcularStatusVeiculo(
        veiculoId,
        listaLocacoesAtual,
        listaManutencoesAtual,
      );
      if (statusAtual !== 'DISPONIVEL') {
        novosErros.veiculoId =
          'RN01: O veículo selecionado não está disponível para locação.';
      }
    }

    if (!dataRetirada) {
      novosErros.dataRetirada = 'Informe a data e hora de retirada.';
    }

    if (!dataDevolucaoPrevista) {
      novosErros.dataDevolucaoPrevista =
        'Informe a data e hora prevista de devolução.';
    } else if (dataRetirada) {
      const tsRetirada = new Date(dataRetirada).getTime();
      const tsDevolucao = new Date(dataDevolucaoPrevista).getTime();
      if (isNaN(tsRetirada) || isNaN(tsDevolucao) || tsDevolucao <= tsRetirada) {
        novosErros.dataDevolucaoPrevista =
          'RN02: A data prevista de devolução deve ser estritamente posterior à data de retirada.';
      }
    }

    if (!Number.isFinite(kmRetirada) || kmRetirada < 0) {
      novosErros.kmRetirada = 'Informe uma quilometragem de retirada válida.';
    } else if (veiculoSelecionado && kmRetirada < veiculoSelecionado.kmRodado) {
      novosErros.kmRetirada = `A quilometragem de retirada não pode ser inferior ao KM atual do veículo (${veiculoSelecionado.kmRodado} km).`;
    }

    if (!nivelCombustivel) {
      novosErros.nivelCombustivel = 'Selecione o nível de combustível.';
    }

    if (!observacoes.trim()) {
      novosErros.observacoes =
        'Informe as observações da vistoria de retirada.';
    }

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    setErroGeral('');

    try {
      setSalvando(true);
      const [locacoesFrescas, manutencoesFrescas, contratosFrescos] =
        await Promise.all([
          locacaoService.listar(),
          manutencaoService.listar(),
          contratoService.listar(),
        ]);
      setLocacoes(locacoesFrescas);
      setManutencoes(manutencoesFrescas);
      setContratos(contratosFrescos);

      if (!validarFormulario(locacoesFrescas, manutencoesFrescas)) {
        setSalvando(false);
        return;
      }

      if (!clienteSelecionado || !veiculoSelecionado) {
        setSalvando(false);
        return;
      }

      const valorCalculado = calcularValorLocacao(
        dataRetirada,
        dataDevolucaoPrevista,
        valorDiaria,
      );

      const novaLocacao = await locacaoService.criar({
        dataRetirada,
        dataDevolucaoPrevista,
        dataDevolucaoReal: null,
        kmRetirada: Number(kmRetirada),
        kmDevolucao: null,
        valorTotal: valorCalculado,
        status: 'ABERTA',
        clienteId,
        veiculoId,
      });

      const idNovaLocacao = novaLocacao.id ?? '';
      const numeroContrato = gerarNumeroContrato(contratosFrescos);
      const descricaoVeiculo = `${marcaSelecionada?.nome ?? ''} ${modeloSelecionado?.nome ?? ''}`.trim();

      const termosGerados = [
        `CONTRATO DE LOCAÇÃO DE VEÍCULO Nº ${numeroContrato}.`,
        `LOCATÁRIO: ${clienteSelecionado.nome}, CPF ${clienteSelecionado.cpf}, CNH ${clienteSelecionado.cnh} (validade ${formatarData(clienteSelecionado.validadeCnh)}).`,
        `VEÍCULO OBJETO: ${descricaoVeiculo}, Placa ${veiculoSelecionado.placa}, Chassi ${veiculoSelecionado.chassi}, KM inicial ${kmRetirada} km.`,
        `PERÍODO PREVISTO: Retirada em ${formatarData(dataRetirada)} e devolução prevista em ${formatarData(dataDevolucaoPrevista)} (${quantidadeDiarias} diária(s) a ${formatarMoeda(valorDiaria)}/dia).`,
        `VALOR TOTAL PREVISTO: ${formatarMoeda(valorCalculado)}. O locatário compromete-se a devolver o veículo nas mesmas condições da vistoria de retirada.`,
      ].join(' ');

      await contratoService.criar({
        numero: numeroContrato,
        dataEmissao: obterDataHojeIso(),
        termos: termosGerados,
        locacaoId: idNovaLocacao,
      });

      await vistoriaService.criar({
        tipo: 'RETIRADA',
        data: dataRetirada,
        km: Number(kmRetirada),
        nivelCombustivel,
        observacoes: observacoes.trim(),
        locacaoId: idNovaLocacao,
      });

      navigate(`/locacoes/${idNovaLocacao}`, {
        state: {
          mensagemSucesso: `Locação aberta com sucesso! Contrato ${numeroContrato} e vistoria de retirada registrados.`,
        },
      });
    } catch (err: unknown) {
      setErroGeral(
        extrairMensagemErro(err, 'Não foi possível registrar a locação.'),
      );
    } finally {
      setSalvando(false);
    }
  }

  const numeroContratoPrevisto = gerarNumeroContrato(contratos);

  const opcoesClientes: SelectOption[] = clientes.map((c) => {
    const vencida = isCnhVencida(c.validadeCnh);
    return {
      value: c.id ?? '',
      label: `${c.nome} - CPF: ${c.cpf}${vencida ? ' (CNH VENCIDA)' : ''}`,
    };
  });

  const opcoesVeiculosDisponiveis: SelectOption[] = veiculosDisponiveis.map(
    (v) => {
      const modelo = modelos.find((m) => m.id === v.modeloId);
      const marca = modelo
        ? marcas.find((ma) => ma.id === modelo.marcaId)
        : undefined;
      const categoria = modelo
        ? categorias.find((cat) => cat.id === modelo.categoriaId)
        : undefined;
      const nomeMarcaModelo = `${marca?.nome ?? ''} ${modelo?.nome ?? ''}`.trim();
      const infoCategoria = categoria
        ? `${categoria.nome} - ${formatarMoeda(categoria.valorLocacao)}/dia`
        : 'Sem categoria';
      return {
        value: v.id ?? '',
        label: `${v.placa} - ${nomeMarcaModelo} (${infoCategoria})`,
      };
    },
  );

  return (
    <div>
      <Alert type="danger" message={erroGeral} onClose={() => setErroGeral('')} />

      {cnhClienteVencida && clienteSelecionado && (
        <Alert
          type="danger"
          message={`RN03 — Locação bloqueada: o cliente ${clienteSelecionado.nome} está com a CNH vencida desde ${formatarData(clienteSelecionado.validadeCnh)}. Regularize a CNH antes de prosseguir.`}
        />
      )}

      {carregando ? (
        <Card title="Nova Locação">
          <p className="text-center text-muted my-4">
            Carregando dados para abertura da locação...
          </p>
        </Card>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} noValidate>
          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <Card
                title="Dados da Locação"
                subtitle="Selecione o cliente habilitado, um veículo disponível e o período (RF07 / RF08)"
                className="mb-4"
              >
                <Select
                  label="Cliente"
                  name="clienteId"
                  value={clienteId}
                  options={opcoesClientes}
                  placeholder="Selecione o cliente..."
                  onChange={(e) => {
                    setClienteId(e.target.value);
                    if (erros.clienteId) {
                      setErros({ ...erros, clienteId: undefined });
                    }
                  }}
                  error={erros.clienteId}
                  required
                  disabled={salvando}
                />

                <Select
                  label="Veículo Disponível"
                  name="veiculoId"
                  value={veiculoId}
                  options={opcoesVeiculosDisponiveis}
                  placeholder={
                    opcoesVeiculosDisponiveis.length > 0
                      ? 'Selecione um veículo disponível...'
                      : 'Nenhum veículo disponível no momento'
                  }
                  onChange={(e) => handleSelecionarVeiculo(e.target.value)}
                  error={erros.veiculoId}
                  required
                  disabled={salvando}
                />

                <div className="row">
                  <div className="col-12 col-md-6">
                    <Input
                      label="Data e Hora de Retirada"
                      name="dataRetirada"
                      type="datetime-local"
                      value={dataRetirada}
                      onChange={(e) => {
                        setDataRetirada(e.target.value);
                        if (erros.dataRetirada || erros.dataDevolucaoPrevista) {
                          setErros({
                            ...erros,
                            dataRetirada: undefined,
                            dataDevolucaoPrevista: undefined,
                          });
                        }
                      }}
                      error={erros.dataRetirada}
                      required
                      disabled={salvando}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <Input
                      label="Data e Hora Prevista de Devolução"
                      name="dataDevolucaoPrevista"
                      type="datetime-local"
                      value={dataDevolucaoPrevista}
                      onChange={(e) => {
                        const novoValor = e.target.value;
                        setDataDevolucaoPrevista(novoValor);
                        if (
                          dataRetirada &&
                          novoValor &&
                          new Date(novoValor).getTime() <=
                            new Date(dataRetirada).getTime()
                        ) {
                          setErros({
                            ...erros,
                            dataDevolucaoPrevista:
                              'RN02: A data prevista de devolução deve ser estritamente posterior à data de retirada.',
                          });
                        } else if (erros.dataDevolucaoPrevista) {
                          setErros({
                            ...erros,
                            dataDevolucaoPrevista: undefined,
                          });
                        }
                      }}
                      error={erros.dataDevolucaoPrevista}
                      required
                      disabled={salvando}
                    />
                  </div>
                </div>
              </Card>

              <Card
                title="Vistoria de Retirada (Obrigatória)"
                subtitle="Registre o estado inicial do veículo na entrega ao cliente (RF10)"
              >
                <div className="row">
                  <div className="col-12 col-md-6">
                    <Input
                      label="Quilometragem de Retirada (KM)"
                      name="kmRetirada"
                      type="number"
                      min={veiculoSelecionado?.kmRodado ?? 0}
                      step={1}
                      value={kmRetirada}
                      onChange={(e) => {
                        setKmRetirada(Number(e.target.value));
                        if (erros.kmRetirada) {
                          setErros({ ...erros, kmRetirada: undefined });
                        }
                      }}
                      error={erros.kmRetirada}
                      required
                      disabled={salvando}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <Select
                      label="Nível de Combustível"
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
                  </div>
                </div>

                <TextArea
                  label="Observações da Vistoria"
                  name="observacoes"
                  rows={3}
                  value={observacoes}
                  onChange={(e) => {
                    setObservacoes(e.target.value);
                    if (erros.observacoes) {
                      setErros({ ...erros, observacoes: undefined });
                    }
                  }}
                  placeholder="Estado da lataria, pneus, estepe, acessórios, limpeza..."
                  error={erros.observacoes}
                  required
                  disabled={salvando}
                />
              </Card>
            </div>

            <div className="col-12 col-lg-4">
              <Card
                title="Resumo Financeiro"
                subtitle="Cálculo automático de diárias (RF08)"
              >
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Contrato Previsto:</span>
                  <span className="fw-semibold">{numeroContratoPrevisto}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Categoria:</span>
                  <span className="fw-semibold">
                    {categoriaSelecionada?.nome ?? '-'}
                  </span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Valor da Diária:</span>
                  <span className="fw-semibold">
                    {formatarMoeda(valorDiaria)}
                  </span>
                </div>
                <div className="d-flex justify-content-between mb-3">
                  <span className="text-muted">Nº de Diárias:</span>
                  <span className="fw-semibold">{quantidadeDiarias}</span>
                </div>
                <hr />
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="fw-bold">Valor Total Previsto:</span>
                  <span className="fs-4 fw-bold text-success">
                    {formatarMoeda(valorTotalPrevisto)}
                  </span>
                </div>
                <p className="small text-muted mb-4">
                  Ao confirmar, o contrato de locação (RF09) e a vistoria de
                  retirada (RF10) serão emitidos automaticamente.
                </p>

                <div className="d-grid gap-2">
                  <Button
                    label={
                      salvando ? 'Registrando Locação...' : 'Confirmar Locação'
                    }
                    variant="primary"
                    type="submit"
                    disabled={salvando || cnhClienteVencida}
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
      )}
    </div>
  );
}

export default LocacaoForm;
