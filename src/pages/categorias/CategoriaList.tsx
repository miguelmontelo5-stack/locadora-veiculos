import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Modal, Table } from '../../components';
import type { TableColumn } from '../../components';
import type { Categoria } from '../../models/Categoria';
import { categoriaService } from '../../service/categoriaService';
import { extrairMensagemErro, formatarMoeda } from '../../utils/formatters';

function CategoriaList() {
  const navigate = useNavigate();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [erro, setErro] = useState<string>('');
  const [sucesso, setSucesso] = useState<string>('');
  const [categoriaParaExcluir, setCategoriaParaExcluir] =
    useState<Categoria | null>(null);
  const [excluindo, setExcluindo] = useState<boolean>(false);

  async function carregarCategorias(): Promise<void> {
    try {
      setCarregando(true);
      setErro('');
      const dados = await categoriaService.listar();
      setCategorias(dados);
    } catch (err: unknown) {
      setErro(extrairMensagemErro(err, 'Erro ao carregar categorias.'));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregarCategorias();
  }, []);

  async function confirmarExclusao(): Promise<void> {
    if (!categoriaParaExcluir?.id) return;
    try {
      setExcluindo(true);
      setErro('');
      setSucesso('');
      await categoriaService.excluir(categoriaParaExcluir.id);
      setCategoriaParaExcluir(null);
      setSucesso('Categoria excluída com sucesso.');
      await carregarCategorias();
    } catch (err: unknown) {
      setCategoriaParaExcluir(null);
      setErro(
        extrairMensagemErro(err, 'Não foi possível excluir a categoria.'),
      );
    } finally {
      setExcluindo(false);
    }
  }

  const colunas: TableColumn<Categoria>[] = [
    { header: 'ID', accessor: 'id' },
    { header: 'Nome da Categoria', accessor: 'nome' },
    {
      header: 'Valor da Diária',
      render: (item) => formatarMoeda(item.valorLocacao),
    },
  ];

  return (
    <div>
      <Alert type="danger" message={erro} onClose={() => setErro('')} />
      <Alert type="success" message={sucesso} onClose={() => setSucesso('')} />

      <Card
        title="Categorias de Veículos"
        subtitle="Definição de faixas tarifárias de diária"
        headerAction={
          <Button
            label="Nova Categoria"
            variant="primary"
            onClick={() => navigate('/categorias/novo')}
          />
        }
      >
        {carregando ? (
          <p className="text-center text-muted my-4">
            Carregando categorias...
          </p>
        ) : (
          <Table<Categoria>
            columns={colunas}
            data={categorias}
            keyExtractor={(item) => item.id ?? item.nome}
            onEdit={(item) => navigate(`/categorias/editar/${item.id ?? ''}`)}
            onDelete={(item) => setCategoriaParaExcluir(item)}
            emptyMessage="Nenhuma categoria cadastrada."
          />
        )}
      </Card>

      <Modal
        show={categoriaParaExcluir !== null}
        title="Confirmar Exclusão"
        confirmLabel="Excluir"
        confirmVariant="danger"
        loading={excluindo}
        onClose={() => setCategoriaParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      >
        <p className="mb-0">
          Deseja realmente excluir a categoria{' '}
          <strong>{categoriaParaExcluir?.nome}</strong>?
        </p>
      </Modal>
    </div>
  );
}

export default CategoriaList;
