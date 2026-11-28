import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Modal, Select, Table } from '../../components';
import type { SelectOption, TableColumn } from '../../components';
import type { Locacao, StatusLocacao } from '../../models/Locacao';
import type { Cliente } from '../../models/Cliente';
import type { Veiculo } from '../../models/Veiculo';
import type { Modelo } from '../../models/Modelo';
import type { Marca } from '../../models/Marca';
import { locacaoService } from '../../service/locacaoService';
import { clienteService } from '../../service/clienteService';
import { veiculoService } from '../../service/veiculoService';
import { modeloService } from '../../service/modeloService';
import { marcaService } from '../../service/marcaService';
import {
  extrairMensagemErro,
  formatarData,
  formatarMoeda,
} from '../../utils/formatters';

function renderizarBadgeStatusLocacao(status: StatusLocacao): React.ReactNode {
  if (status === 'ABERTA') {
    return <span className="badge bg-primary">Aberta</span>;
  }
  if (status === 'FINALIZADA') {
    return <span className="badge bg-success">Finalizada</span>;
  }
  return <span className="badge bg-secondary">Cancelada</span>;
}

const OPCOES_STATUS: SelectOption[] = [
  { value: 'ABERTA', label: 'Aberta' },
  { value: 'FINALIZADA', label: 'Finalizada' },
  { value: 'CANCELADA', label: 'Cancelada' },
];

function LocacaoList() {
  const navigate = useNavigate();
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);

  const [filtroStatus, setFiltroStatus] = useState<string>('');
  const [filtroClienteId, setFiltroClienteId] = useState<string>('');

  const [carregando, setCarregando] = useState<boolean>(true);
  const [erro, setErro] = useState<string>('');
  const [sucesso, setSucesso] = useState<string>('');
  const [locacaoParaExcluir, setLocacaoParaExcluir] =
    useState<Locacao | null>(null);
  const [excluindo, setExcluindo] = useState<boolean>(false);

  async function carregarDados(): Promise<void> {
    try {
      setCarregando(true);
      setErro('');
      const [
        listaLocacoes,
        listaClientes,
        listaVeiculos,
        listaModelos,
        listaMarcas,
      ] = await Promise.all([
        locacaoService.listar(),
        clienteService.listar(),
        veiculoService.listar(),
        modeloService.listar(),
        marcaService.listar(),
      ]);
      setLocacoes(listaLocacoes);
      setClientes(listaClientes);
      setVeiculos(listaVeiculos);
      setModelos(listaModelos);
      setMarcas(listaMarcas);
    } catch (err: unknown) {
      setErro(extrairMensagemErro(err, 'Erro ao carregar locações.'));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregarDados();
  }, []);

  async function confirmarExclusao(): Promise<void> {
    if (!locacaoParaExcluir?.id) return;
    try {
      setExcluindo(true);
      setErro('');
      setSucesso('');
      await locacaoService.excluir(locacaoParaExcluir.id);
      setLocacaoParaExcluir(null);
      setSucesso('Locação excluída com sucesso.');
      await carregarDados();
    } catch (err: unknown) {
      setLocacaoParaExcluir(null);
      setErro(extrairMensagemErro(err, 'Não foi possível excluir a locação.'));
    } finally {
      setExcluindo(false);
    }
  }

  function obterNomeCliente(clienteId: string): string {
    return (
      clientes.find((c) => c.id === clienteId)?.nome ?? 'Cliente desconhecido'
    );
  }

  function formatarVeiculoCompleto(veiculoId: string): string {
    const veiculo = veiculos.find((v) => v.id === veiculoId);
    if (!veiculo) return 'Veículo desconhecido';
    const modelo = modelos.find((m) => m.id === veiculo.modeloId);
    if (!modelo) return veiculo.placa;
    const marca = marcas.find((ma) => ma.id === modelo.marcaId);
    const nomeMarcaModelo = marca
      ? `${marca.nome} ${modelo.nome}`
      : modelo.nome;
    return `${veiculo.placa} - ${nomeMarcaModelo}`;
  }

  function limparFiltros(): void {
    setFiltroStatus('');
    setFiltroClienteId('');
  }

  const opcoesClientes: SelectOption[] = clientes.map((c) => ({
    value: c.id ?? '',
    label: c.nome,
  }));

  const locacoesFiltradas = locacoes.filter((locacao) => {
    if (filtroStatus && locacao.status !== filtroStatus) return false;
    if (filtroClienteId && locacao.clienteId !== filtroClienteId) return false;
    return true;
  });

  const colunas: TableColumn<Locacao>[] = [
    {
      header: 'Cliente',
      render: (item) => obterNomeCliente(item.clienteId),
    },
    {
      header: 'Veículo',
      render: (item) => formatarVeiculoCompleto(item.veiculoId),
    },
    {
      header: 'Retirada',
      render: (item) => formatarData(item.dataRetirada),
    },
    {
      header: 'Devolução Prevista',
      render: (item) => formatarData(item.dataDevolucaoPrevista),
    },
    {
      header: 'Valor Total',
      render: (item) => formatarMoeda(item.valorTotal),
    },
    {
      header: 'Status',
      render: (item) => renderizarBadgeStatusLocacao(item.status),
    },
  ];

  return (
    <div>
      <Alert type="danger" message={erro} onClose={() => setErro('')} />
      <Alert type="success" message={sucesso} onClose={() => setSucesso('')} />

      <Card
        title="Filtros de Consulta"
        subtitle="Filtre as locações por status operacional ou cliente (RF14)"
        className="mb-4"
      >
        <div className="row align-items-end">
          <div className="col-12 col-md-4">
            <Select
              label="Status"
              name="filtroStatus"
              value={filtroStatus}
              options={OPCOES_STATUS}
              placeholder="Todos"
              onChange={(e) => setFiltroStatus(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-5">
            <Select
              label="Cliente"
              name="filtroClienteId"
              value={filtroClienteId}
              options={opcoesClientes}
              placeholder="Todos"
              onChange={(e) => setFiltroClienteId(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-3 mb-3">
            <Button
              label="Limpar Filtros"
              variant="outline-secondary"
              className="w-100"
              onClick={limparFiltros}
            />
          </div>
        </div>
      </Card>

      <Card
        title="Locações"
        subtitle="Gerenciamento de retiradas, devoluções e histórico de locações"
        headerAction={
          <Button
            label="Nova Locação"
            variant="primary"
            onClick={() => navigate('/locacoes/novo')}
          />
        }
      >
        {carregando ? (
          <p className="text-center text-muted my-4">Carregando locações...</p>
        ) : (
          <Table<Locacao>
            columns={colunas}
            data={locacoesFiltradas}
            keyExtractor={(item) =>
              item.id ?? `${item.clienteId}-${item.veiculoId}-${item.dataRetirada}`
            }
            onDelete={(item) => setLocacaoParaExcluir(item)}
            extraActions={(item) => (
              <>
                <Button
                  label="Detalhes"
                  variant="info"
                  size="sm"
                  onClick={() => navigate(`/locacoes/${item.id ?? ''}`)}
                />
                {item.status === 'ABERTA' && (
                  <Button
                    label="Devolver"
                    variant="success"
                    size="sm"
                    onClick={() =>
                      navigate(`/locacoes/${item.id ?? ''}/devolucao`)
                    }
                  />
                )}
              </>
            )}
            emptyMessage="Nenhuma locação encontrada para os filtros informados."
          />
        )}
      </Card>

      <Modal
        show={locacaoParaExcluir !== null}
        title="Confirmar Exclusão"
        confirmLabel="Excluir"
        confirmVariant="danger"
        loading={excluindo}
        onClose={() => setLocacaoParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      >
        <p className="mb-0">
          Deseja realmente excluir a locação de{' '}
          <strong>
            {locacaoParaExcluir
              ? obterNomeCliente(locacaoParaExcluir.clienteId)
              : ''}
          </strong>{' '}
          referente ao veículo{' '}
          <strong>
            {locacaoParaExcluir
              ? formatarVeiculoCompleto(locacaoParaExcluir.veiculoId)
              : ''}
          </strong>
          ?
        </p>
      </Modal>
    </div>
  );
}

export default LocacaoList;
