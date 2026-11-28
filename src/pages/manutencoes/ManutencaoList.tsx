import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, Button, Card, Modal, Select, Table } from '../../components';
import type { SelectOption, TableColumn } from '../../components';
import type { Manutencao } from '../../models/Manutencao';
import type { Veiculo } from '../../models/Veiculo';
import type { Modelo } from '../../models/Modelo';
import { manutencaoService } from '../../service/manutencaoService';
import { veiculoService } from '../../service/veiculoService';
import { modeloService } from '../../service/modeloService';
import {
  extrairMensagemErro,
  formatarData,
  formatarMoeda,
} from '../../utils/formatters';

function ManutencaoList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const veiculoIdUrl = searchParams.get('veiculoId') ?? '';

  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [filtroVeiculoId, setFiltroVeiculoId] = useState<string>(veiculoIdUrl);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [erro, setErro] = useState<string>('');
  const [sucesso, setSucesso] = useState<string>('');
  const [manutencaoParaExcluir, setManutencaoParaExcluir] =
    useState<Manutencao | null>(null);
  const [excluindo, setExcluindo] = useState<boolean>(false);

  useEffect(() => {
    setFiltroVeiculoId(veiculoIdUrl);
  }, [veiculoIdUrl]);

  async function carregarDados(veiculoIdFiltro: string): Promise<void> {
    try {
      setCarregando(true);
      setErro('');
      const [listaManutencoes, listaVeiculos, listaModelos] = await Promise.all(
        [
          veiculoIdFiltro
            ? manutencaoService.listarPorVeiculo(veiculoIdFiltro)
            : manutencaoService.listar(),
          veiculoService.listar(),
          modeloService.listar(),
        ],
      );
      setManutencoes(listaManutencoes);
      setVeiculos(listaVeiculos);
      setModelos(listaModelos);
    } catch (err: unknown) {
      setErro(extrairMensagemErro(err, 'Erro ao carregar manutenções.'));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregarDados(filtroVeiculoId);
  }, [filtroVeiculoId]);

  function handleChangeFiltroVeiculo(novoVeiculoId: string): void {
    setFiltroVeiculoId(novoVeiculoId);
    if (novoVeiculoId) {
      setSearchParams({ veiculoId: novoVeiculoId });
    } else {
      setSearchParams({});
    }
  }

  async function confirmarExclusao(): Promise<void> {
    if (!manutencaoParaExcluir?.id) return;
    try {
      setExcluindo(true);
      setErro('');
      setSucesso('');
      await manutencaoService.excluir(manutencaoParaExcluir.id);
      setManutencaoParaExcluir(null);
      setSucesso('Manutenção excluída com sucesso.');
      await carregarDados(filtroVeiculoId);
    } catch (err: unknown) {
      setManutencaoParaExcluir(null);
      setErro(
        extrairMensagemErro(err, 'Não foi possível excluir a manutenção.'),
      );
    } finally {
      setExcluindo(false);
    }
  }

  function formatarVeiculo(veiculoId: string): string {
    const veiculo = veiculos.find((v) => v.id === veiculoId);
    if (!veiculo) return 'Veículo desconhecido';
    const modelo = modelos.find((m) => m.id === veiculo.modeloId);
    return modelo ? `${veiculo.placa} - ${modelo.nome}` : veiculo.placa;
  }

  const opcoesVeiculos: SelectOption[] = veiculos.map((v) => {
    const modelo = modelos.find((m) => m.id === v.modeloId);
    return {
      value: v.id ?? '',
      label: modelo ? `${v.placa} - ${modelo.nome}` : v.placa,
    };
  });

  const custoTotal = manutencoes.reduce((acc, m) => acc + m.valor, 0);

  const colunas: TableColumn<Manutencao>[] = [
    {
      header: 'Data',
      render: (item) => formatarData(item.data),
    },
    {
      header: 'Veículo',
      render: (item) => formatarVeiculo(item.veiculoId),
    },
    { header: 'Descrição', accessor: 'descricao' },
    {
      header: 'Valor',
      render: (item) => formatarMoeda(item.valor),
    },
  ];

  const destinoNovaManutencao = filtroVeiculoId
    ? `/manutencoes/novo?veiculoId=${filtroVeiculoId}`
    : '/manutencoes/novo';

  return (
    <div>
      <Alert type="danger" message={erro} onClose={() => setErro('')} />
      <Alert type="success" message={sucesso} onClose={() => setSucesso('')} />

      <Card
        title="Histórico de Manutenções"
        subtitle="Controle de revisões e reparos da frota (RF05)"
        headerAction={
          <Button
            label="Nova Manutenção"
            variant="primary"
            onClick={() => navigate(destinoNovaManutencao)}
          />
        }
      >
        <div className="row align-items-end mb-3">
          <div className="col-12 col-md-6">
            <Select
              label="Filtrar por Veículo"
              name="filtroVeiculoId"
              value={filtroVeiculoId}
              options={opcoesVeiculos}
              placeholder="Todos os veículos"
              onChange={(e) => handleChangeFiltroVeiculo(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-6 mb-3">
            <div className="p-3 bg-light border rounded d-flex justify-content-between align-items-center">
              <span className="text-muted fw-semibold">
                Custo total ({manutencoes.length}{' '}
                {manutencoes.length === 1 ? 'registro' : 'registros'}):
              </span>
              <span className="fs-5 fw-bold text-dark">
                {formatarMoeda(custoTotal)}
              </span>
            </div>
          </div>
        </div>

        {carregando ? (
          <p className="text-center text-muted my-4">
            Carregando manutenções...
          </p>
        ) : (
          <Table<Manutencao>
            columns={colunas}
            data={manutencoes}
            keyExtractor={(item) =>
              item.id ?? `${item.veiculoId}-${item.data}-${item.descricao}`
            }
            onEdit={(item) =>
              navigate(`/manutencoes/editar/${item.id ?? ''}`)
            }
            onDelete={(item) => setManutencaoParaExcluir(item)}
            emptyMessage="Nenhuma manutenção encontrada para o filtro selecionado."
          />
        )}
      </Card>

      <Modal
        show={manutencaoParaExcluir !== null}
        title="Confirmar Exclusão"
        confirmLabel="Excluir"
        confirmVariant="danger"
        loading={excluindo}
        onClose={() => setManutencaoParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      >
        <p className="mb-0">
          Deseja realmente excluir o registro de manutenção{' '}
          <strong>{manutencaoParaExcluir?.descricao}</strong>?
        </p>
      </Modal>
    </div>
  );
}

export default ManutencaoList;
