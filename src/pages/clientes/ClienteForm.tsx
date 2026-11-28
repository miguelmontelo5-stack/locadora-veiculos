import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, Input } from '../../components';
import { clienteInicial } from '../../models/Cliente';
import type { Cliente } from '../../models/Cliente';
import { clienteService } from '../../service/clienteService';
import { extrairMensagemErro } from '../../utils/formatters';

interface ErrosCliente {
  nome?: string;
  cpf?: string;
  cnh?: string;
  validadeCnh?: string;
  telefone?: string;
  email?: string;
  endereco?: string;
}

function ClienteForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const emEdicao = Boolean(id);

  const [cliente, setCliente] = useState<Cliente>(clienteInicial);
  const [erros, setErros] = useState<ErrosCliente>({});
  const [erroGeral, setErroGeral] = useState<string>('');
  const [salvando, setSalvando] = useState<boolean>(false);
  const [carregando, setCarregando] = useState<boolean>(emEdicao);

  useEffect(() => {
    if (!id) return;
    async function carregar(): Promise<void> {
      try {
        setCarregando(true);
        const dados = await clienteService.buscarPorId(id ?? '');
        setCliente(dados);
      } catch (err: unknown) {
        setErroGeral(
          extrairMensagemErro(err, 'Não foi possível carregar o cliente.'),
        );
      } finally {
        setCarregando(false);
      }
    }
    void carregar();
  }, [id]);

  function validar(): boolean {
    const novosErros: ErrosCliente = {};
    if (!cliente.nome.trim()) {
      novosErros.nome = 'O nome completo é obrigatório.';
    }
    if (!cliente.cpf.replace(/\D/g, '')) {
      novosErros.cpf = 'O CPF é obrigatório.';
    }
    if (!cliente.cnh.replace(/\D/g, '')) {
      novosErros.cnh = 'O número da CNH é obrigatório.';
    }
    if (!cliente.validadeCnh) {
      novosErros.validadeCnh = 'A data de validade da CNH é obrigatória.';
    }
    if (!cliente.telefone.trim()) {
      novosErros.telefone = 'O telefone é obrigatório.';
    }
    if (!cliente.email.trim() || !cliente.email.includes('@')) {
      novosErros.email = 'Informe um e-mail válido.';
    }
    if (!cliente.endereco.trim()) {
      novosErros.endereco = 'O endereço é obrigatório.';
    }
    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (!validar()) return;

    try {
      setSalvando(true);
      setErroGeral('');
      const payload: Cliente = {
        ...cliente,
        nome: cliente.nome.trim(),
        cpf: cliente.cpf.trim(),
        cnh: cliente.cnh.trim(),
        telefone: cliente.telefone.trim(),
        email: cliente.email.trim(),
        endereco: cliente.endereco.trim(),
      };
      if (emEdicao && id) {
        await clienteService.atualizar(id, payload);
      } else {
        await clienteService.criar(payload);
      }
      navigate('/clientes');
    } catch (err: unknown) {
      setErroGeral(extrairMensagemErro(err, 'Erro ao salvar o cliente.'));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div>
      <Alert type="danger" message={erroGeral} onClose={() => setErroGeral('')} />

      <Card
        title={emEdicao ? 'Editar Cliente' : 'Novo Cliente'}
        subtitle="CPF e CNH são únicos no cadastro (RF06)"
      >
        {carregando ? (
          <p className="text-center text-muted my-4">Carregando dados...</p>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} noValidate>
            <div className="row">
              <div className="col-12 col-md-6">
                <Input
                  label="Nome Completo"
                  name="nome"
                  value={cliente.nome}
                  onChange={(e) => {
                    setCliente({ ...cliente, nome: e.target.value });
                    if (erros.nome) setErros({ ...erros, nome: undefined });
                  }}
                  placeholder="Ex.: João da Silva"
                  error={erros.nome}
                  required
                  disabled={salvando}
                />
              </div>
              <div className="col-12 col-md-6">
                <Input
                  label="E-mail"
                  name="email"
                  type="email"
                  value={cliente.email}
                  onChange={(e) => {
                    setCliente({ ...cliente, email: e.target.value });
                    if (erros.email) setErros({ ...erros, email: undefined });
                  }}
                  placeholder="exemplo@email.com"
                  error={erros.email}
                  required
                  disabled={salvando}
                />
              </div>
            </div>

            <div className="row">
              <div className="col-12 col-md-4">
                <Input
                  label="CPF"
                  name="cpf"
                  value={cliente.cpf}
                  onChange={(e) => {
                    setCliente({ ...cliente, cpf: e.target.value });
                    if (erros.cpf) setErros({ ...erros, cpf: undefined });
                  }}
                  placeholder="000.000.000-00"
                  error={erros.cpf}
                  required
                  disabled={salvando}
                />
              </div>
              <div className="col-12 col-md-4">
                <Input
                  label="CNH"
                  name="cnh"
                  value={cliente.cnh}
                  onChange={(e) => {
                    setCliente({ ...cliente, cnh: e.target.value });
                    if (erros.cnh) setErros({ ...erros, cnh: undefined });
                  }}
                  placeholder="00000000000"
                  error={erros.cnh}
                  required
                  disabled={salvando}
                />
              </div>
              <div className="col-12 col-md-4">
                <Input
                  label="Validade da CNH"
                  name="validadeCnh"
                  type="date"
                  value={cliente.validadeCnh}
                  onChange={(e) => {
                    setCliente({ ...cliente, validadeCnh: e.target.value });
                    if (erros.validadeCnh) {
                      setErros({ ...erros, validadeCnh: undefined });
                    }
                  }}
                  error={erros.validadeCnh}
                  required
                  disabled={salvando}
                />
              </div>
            </div>

            <div className="row">
              <div className="col-12 col-md-4">
                <Input
                  label="Telefone"
                  name="telefone"
                  type="tel"
                  value={cliente.telefone}
                  onChange={(e) => {
                    setCliente({ ...cliente, telefone: e.target.value });
                    if (erros.telefone) {
                      setErros({ ...erros, telefone: undefined });
                    }
                  }}
                  placeholder="(11) 99999-9999"
                  error={erros.telefone}
                  required
                  disabled={salvando}
                />
              </div>
              <div className="col-12 col-md-8">
                <Input
                  label="Endereço Completo"
                  name="endereco"
                  value={cliente.endereco}
                  onChange={(e) => {
                    setCliente({ ...cliente, endereco: e.target.value });
                    if (erros.endereco) {
                      setErros({ ...erros, endereco: undefined });
                    }
                  }}
                  placeholder="Rua, número, bairro, cidade - UF"
                  error={erros.endereco}
                  required
                  disabled={salvando}
                />
              </div>
            </div>

            <div className="d-flex gap-2 justify-content-end mt-4">
              <Button
                label="Cancelar"
                variant="secondary"
                disabled={salvando}
                onClick={() => navigate('/clientes')}
              />
              <Button
                label={salvando ? 'Salvando...' : 'Salvar'}
                variant="primary"
                type="submit"
                disabled={salvando}
              />
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}

export default ClienteForm;
