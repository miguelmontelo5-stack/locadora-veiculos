import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Modal, Table } from '../../components';
import type { TableColumn } from '../../components';
import type { Marca } from '../../models/Marca';
import { marcaService } from '../../service/marcaService';
import { extrairMensagemErro } from '../../utils/formatters';

function MarcaList() {
  const navigate = useNavigate();
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [erro, setErro] = useState<string>('');
  const [sucesso, setSucesso] = useState<string>('');
  const [marcaParaExcluir, setMarcaParaExcluir] = useState<Marca | null>(null);
  const [excluindo, setExcluindo] = useState<boolean>(false);

  async function carregarMarcas(): Promise<void> {
    try {
      setCarregando(true);
      setErro('');
      const dados = await marcaService.listar();
      setMarcas(dados);
    } catch (err: unknown) {
      setErro(extrairMensagemErro(err, 'Erro ao carregar marcas.'));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregarMarcas();
  }, []);

  async function confirmarExclusao(): Promise<void> {
    if (!marcaParaExcluir?.id) return;
    try {
      setExcluindo(true);
      setErro('');
      setSucesso('');
      await marcaService.excluir(marcaParaExcluir.id);
      setMarcaParaExcluir(null);
      setSucesso('Marca excluída com sucesso.');
      await carregarMarcas();
    } catch (err: unknown) {
      setMarcaParaExcluir(null);
      setErro(extrairMensagemErro(err, 'Não foi possível excluir a marca.'));
    } finally {
      setExcluindo(false);
    }
  }

  const colunas: TableColumn<Marca>[] = [
    { header: 'ID', accessor: 'id' },
    { header: 'Nome da Marca', accessor: 'nome' },
  ];

  return (
    <div>
      <Alert type="danger" message={erro} onClose={() => setErro('')} />
      <Alert type="success" message={sucesso} onClose={() => setSucesso('')} />

      <Card
        title="Marcas de Veículos"
        subtitle="Gerenciamento de fabricantes da frota"
        headerAction={
          <Button
            label="Nova Marca"
            variant="primary"
            onClick={() => navigate('/marcas/novo')}
          />
        }
      >
        {carregando ? (
          <p className="text-center text-muted my-4">Carregando marcas...</p>
        ) : (
          <Table<Marca>
            columns={colunas}
            data={marcas}
            keyExtractor={(item) => item.id ?? item.nome}
            onEdit={(item) => navigate(`/marcas/editar/${item.id ?? ''}`)}
            onDelete={(item) => setMarcaParaExcluir(item)}
            emptyMessage="Nenhuma marca cadastrada."
          />
        )}
      </Card>

      <Modal
        show={marcaParaExcluir !== null}
        title="Confirmar Exclusão"
        confirmLabel="Excluir"
        confirmVariant="danger"
        loading={excluindo}
        onClose={() => setMarcaParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      >
        <p className="mb-0">
          Deseja realmente excluir a marca{' '}
          <strong>{marcaParaExcluir?.nome}</strong>?
        </p>
      </Modal>
    </div>
  );
}

export default MarcaList;
