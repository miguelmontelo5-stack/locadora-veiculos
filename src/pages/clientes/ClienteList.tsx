import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Modal, Table } from '../../components';
import type { TableColumn } from '../../components';
import { isCnhVencida } from '../../models/Cliente';
import type { Cliente } from '../../models/Cliente';
import { clienteService } from '../../service/clienteService';
import { extrairMensagemErro, formatarData } from '../../utils/formatters';

function ClienteList() {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [erro, setErro] = useState<string>('');
  const [sucesso, setSucesso] = useState<string>('');
  const [clienteParaExcluir, setClienteParaExcluir] = useState<Cliente | null>(
    null,
  );
  const [excluindo, setExcluindo] = useState<boolean>(false);

  async function carregarClientes(): Promise<void> {
    try {
      setCarregando(true);
      setErro('');
      const dados = await clienteService.listar();
      setClientes(dados);
    } catch (err: unknown) {
      setErro(extrairMensagemErro(err, 'Erro ao carregar clientes.'));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregarClientes();
  }, []);

  async function confirmarExclusao(): Promise<void> {
    if (!clienteParaExcluir?.id) return;
    try {
      setExcluindo(true);
      setErro('');
      setSucesso('');
      await clienteService.excluir(clienteParaExcluir.id);
      setClienteParaExcluir(null);
      setSucesso('Cliente excluído com sucesso.');
      await carregarClientes();
    } catch (err: unknown) {
      setClienteParaExcluir(null);
      setErro(extrairMensagemErro(err, 'Não foi possível excluir o cliente.'));
    } finally {
      setExcluindo(false);
    }
  }

  const colunas: TableColumn<Cliente>[] = [
    { header: 'Nome', accessor: 'nome' },
    { header: 'CPF', accessor: 'cpf' },
    { header: 'CNH', accessor: 'cnh' },
    {
      header: 'Validade da CNH',
      render: (item) => (
        <span>
          {formatarData(item.validadeCnh)}
          {isCnhVencida(item.validadeCnh) && (
            <span className="badge bg-danger ms-2">Vencida</span>
          )}
        </span>
      ),
    },
    { header: 'Telefone', accessor: 'telefone' },
    { header: 'E-mail', accessor: 'email' },
  ];

  return (
    <div>
      <Alert type="danger" message={erro} onClose={() => setErro('')} />
      <Alert type="success" message={sucesso} onClose={() => setSucesso('')} />

      <Card
        title="Clientes"
        subtitle="Cadastro de clientes e verificação de validade da CNH (RF06)"
        headerAction={
          <Button
            label="Novo Cliente"
            variant="primary"
            onClick={() => navigate('/clientes/novo')}
          />
        }
      >
        {carregando ? (
          <p className="text-center text-muted my-4">Carregando clientes...</p>
        ) : (
          <Table<Cliente>
            columns={colunas}
            data={clientes}
            keyExtractor={(item) => item.id ?? item.cpf}
            onEdit={(item) => navigate(`/clientes/editar/${item.id ?? ''}`)}
            onDelete={(item) => setClienteParaExcluir(item)}
            emptyMessage="Nenhum cliente cadastrado."
          />
        )}
      </Card>

      <Modal
        show={clienteParaExcluir !== null}
        title="Confirmar Exclusão"
        confirmLabel="Excluir"
        confirmVariant="danger"
        loading={excluindo}
        onClose={() => setClienteParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      >
        <p className="mb-0">
          Deseja realmente excluir o cliente{' '}
          <strong>{clienteParaExcluir?.nome}</strong>?
        </p>
      </Modal>
    </div>
  );
}

export default ClienteList;
