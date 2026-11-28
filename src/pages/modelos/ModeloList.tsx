import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Modal, Table } from '../../components';
import type { TableColumn } from '../../components';
import type { Modelo } from '../../models/Modelo';
import type { Marca } from '../../models/Marca';
import type { Categoria } from '../../models/Categoria';
import { modeloService } from '../../service/modeloService';
import { marcaService } from '../../service/marcaService';
import { categoriaService } from '../../service/categoriaService';
import { extrairMensagemErro, formatarMoeda } from '../../utils/formatters';

function ModeloList() {
  const navigate = useNavigate();
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [erro, setErro] = useState<string>('');
  const [sucesso, setSucesso] = useState<string>('');
  const [modeloParaExcluir, setModeloParaExcluir] = useState<Modelo | null>(
    null,
  );
  const [excluindo, setExcluindo] = useState<boolean>(false);

  async function carregarDados(): Promise<void> {
    try {
      setCarregando(true);
      setErro('');
      const [listaModelos, listaMarcas, listaCategorias] = await Promise.all([
        modeloService.listar(),
        marcaService.listar(),
        categoriaService.listar(),
      ]);
      setModelos(listaModelos);
      setMarcas(listaMarcas);
      setCategorias(listaCategorias);
    } catch (err: unknown) {
      setErro(extrairMensagemErro(err, 'Erro ao carregar modelos.'));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregarDados();
  }, []);

  async function confirmarExclusao(): Promise<void> {
    if (!modeloParaExcluir?.id) return;
    try {
      setExcluindo(true);
      setErro('');
      setSucesso('');
      await modeloService.excluir(modeloParaExcluir.id);
      setModeloParaExcluir(null);
      setSucesso('Modelo excluído com sucesso.');
      await carregarDados();
    } catch (err: unknown) {
      setModeloParaExcluir(null);
      setErro(extrairMensagemErro(err, 'Não foi possível excluir o modelo.'));
    } finally {
      setExcluindo(false);
    }
  }

  function obterNomeMarca(marcaId: string): string {
    return marcas.find((m) => m.id === marcaId)?.nome ?? 'Desconhecida';
  }

  function obterCategoria(categoriaId: string): Categoria | undefined {
    return categorias.find((c) => c.id === categoriaId);
  }

  const colunas: TableColumn<Modelo>[] = [
    { header: 'ID', accessor: 'id' },
    { header: 'Modelo', accessor: 'nome' },
    { header: 'Ano', accessor: 'ano' },
    {
      header: 'Marca',
      render: (item) => obterNomeMarca(item.marcaId),
    },
    {
      header: 'Categoria',
      render: (item) => obterCategoria(item.categoriaId)?.nome ?? 'Desconhecida',
    },
    {
      header: 'Valor da Diária',
      render: (item) => {
        const cat = obterCategoria(item.categoriaId);
        return cat ? formatarMoeda(cat.valorLocacao) : '-';
      },
    },
  ];

  return (
    <div>
      <Alert type="danger" message={erro} onClose={() => setErro('')} />
      <Alert type="success" message={sucesso} onClose={() => setSucesso('')} />

      <Card
        title="Modelos de Veículos"
        subtitle="Associação de modelos às respectivas marcas e categorias"
        headerAction={
          <Button
            label="Novo Modelo"
            variant="primary"
            onClick={() => navigate('/modelos/novo')}
          />
        }
      >
        {carregando ? (
          <p className="text-center text-muted my-4">Carregando modelos...</p>
        ) : (
          <Table<Modelo>
            columns={colunas}
            data={modelos}
            keyExtractor={(item) => item.id ?? item.nome}
            onEdit={(item) => navigate(`/modelos/editar/${item.id ?? ''}`)}
            onDelete={(item) => setModeloParaExcluir(item)}
            emptyMessage="Nenhum modelo cadastrado."
          />
        )}
      </Card>

      <Modal
        show={modeloParaExcluir !== null}
        title="Confirmar Exclusão"
        confirmLabel="Excluir"
        confirmVariant="danger"
        loading={excluindo}
        onClose={() => setModeloParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      >
        <p className="mb-0">
          Deseja realmente excluir o modelo{' '}
          <strong>{modeloParaExcluir?.nome}</strong>?
        </p>
      </Modal>
    </div>
  );
}

export default ModeloList;
