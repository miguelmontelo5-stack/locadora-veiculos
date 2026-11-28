import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Modal, Table } from '../../components';
import type { TableColumn } from '../../components';
import { calcularStatusVeiculo } from '../../models/Veiculo';
import type { StatusVeiculo, Veiculo } from '../../models/Veiculo';
import type { Modelo } from '../../models/Modelo';
import type { Marca } from '../../models/Marca';
import type { Locacao } from '../../models/Locacao';
import type { Manutencao } from '../../models/Manutencao';
import { veiculoService } from '../../service/veiculoService';
import { modeloService } from '../../service/modeloService';
import { marcaService } from '../../service/marcaService';
import { locacaoService } from '../../service/locacaoService';
import { manutencaoService } from '../../service/manutencaoService';
import { extrairMensagemErro } from '../../utils/formatters';

function renderizarBadgeStatus(status: StatusVeiculo): React.ReactNode {
  if (status === 'LOCADO') {
    return <span className="badge bg-primary">Locado</span>;
  }
  if (status === 'EM_MANUTENCAO') {
    return <span className="badge bg-warning text-dark">Em manutenção</span>;
  }
  return <span className="badge bg-success">Disponível</span>;
}

function VeiculoList() {
  const navigate = useNavigate();
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [erro, setErro] = useState<string>('');
  const [sucesso, setSucesso] = useState<string>('');
  const [veiculoParaExcluir, setVeiculoParaExcluir] = useState<Veiculo | null>(
    null,
  );
  const [excluindo, setExcluindo] = useState<boolean>(false);

  async function carregarDados(): Promise<void> {
    try {
      setCarregando(true);
      setErro('');
      const [
        listaVeiculos,
        listaModelos,
        listaMarcas,
        listaLocacoes,
        listaManutencoes,
      ] = await Promise.all([
        veiculoService.listar(),
        modeloService.listar(),
        marcaService.listar(),
        locacaoService.listar(),
        manutencaoService.listar(),
      ]);
      setVeiculos(listaVeiculos);
      setModelos(listaModelos);
      setMarcas(listaMarcas);
      setLocacoes(listaLocacoes);
      setManutencoes(listaManutencoes);
    } catch (err: unknown) {
      setErro(extrairMensagemErro(err, 'Erro ao carregar a frota de veículos.'));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregarDados();
  }, []);

  async function confirmarExclusao(): Promise<void> {
    if (!veiculoParaExcluir?.id) return;
    try {
      setExcluindo(true);
      setErro('');
      setSucesso('');
      await veiculoService.excluir(veiculoParaExcluir.id);
      setVeiculoParaExcluir(null);
      setSucesso('Veículo excluído com sucesso.');
      await carregarDados();
    } catch (err: unknown) {
      setVeiculoParaExcluir(null);
      setErro(extrairMensagemErro(err, 'Não foi possível excluir o veículo.'));
    } finally {
      setExcluindo(false);
    }
  }

  function formatarModeloComMarca(modeloId: string): string {
    const modelo = modelos.find((m) => m.id === modeloId);
    if (!modelo) return 'Modelo desconhecido';
    const marca = marcas.find((ma) => ma.id === modelo.marcaId);
    return marca ? `${marca.nome} ${modelo.nome}` : modelo.nome;
  }

  const colunas: TableColumn<Veiculo>[] = [
    { header: 'Placa', accessor: 'placa' },
    {
      header: 'Modelo',
      render: (item) => formatarModeloComMarca(item.modeloId),
    },
    { header: 'Ano', accessor: 'anoFabricacao' },
    { header: 'Cor', accessor: 'cor' },
    {
      header: 'KM Rodado',
      render: (item) => `${item.kmRodado.toLocaleString('pt-BR')} km`,
    },
    {
      header: 'Status',
      render: (item) =>
        renderizarBadgeStatus(
          calcularStatusVeiculo(item.id ?? '', locacoes, manutencoes),
        ),
    },
  ];

  return (
    <div>
      <Alert type="danger" message={erro} onClose={() => setErro('')} />
      <Alert type="success" message={sucesso} onClose={() => setSucesso('')} />

      <Card
        title="Frota de Veículos"
        subtitle="Acompanhamento de veículos, quilometragem e disponibilidade (RF04 / RF16)"
        headerAction={
          <Button
            label="Novo Veículo"
            variant="primary"
            onClick={() => navigate('/veiculos/novo')}
          />
        }
      >
        {carregando ? (
          <p className="text-center text-muted my-4">Carregando veículos...</p>
        ) : (
          <Table<Veiculo>
            columns={colunas}
            data={veiculos}
            keyExtractor={(item) => item.id ?? item.placa}
            onEdit={(item) => navigate(`/veiculos/editar/${item.id ?? ''}`)}
            onDelete={(item) => setVeiculoParaExcluir(item)}
            extraActions={(item) => (
              <Button
                label="Manutenções"
                variant="info"
                size="sm"
                onClick={() =>
                  navigate(`/manutencoes?veiculoId=${item.id ?? ''}`)
                }
              />
            )}
            emptyMessage="Nenhum veículo cadastrado."
          />
        )}
      </Card>

      <Modal
        show={veiculoParaExcluir !== null}
        title="Confirmar Exclusão"
        confirmLabel="Excluir"
        confirmVariant="danger"
        loading={excluindo}
        onClose={() => setVeiculoParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      >
        <p className="mb-0">
          Deseja realmente excluir o veículo de placa{' '}
          <strong>{veiculoParaExcluir?.placa}</strong>?
        </p>
      </Modal>
    </div>
  );
}

export default VeiculoList;
