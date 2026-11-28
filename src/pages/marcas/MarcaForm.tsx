import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, Input } from '../../components';
import { marcaInicial } from '../../models/Marca';
import type { Marca } from '../../models/Marca';
import { marcaService } from '../../service/marcaService';
import { extrairMensagemErro } from '../../utils/formatters';

function MarcaForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const emEdicao = Boolean(id);

  const [marca, setMarca] = useState<Marca>(marcaInicial);
  const [erroNome, setErroNome] = useState<string>('');
  const [erroGeral, setErroGeral] = useState<string>('');
  const [salvando, setSalvando] = useState<boolean>(false);
  const [carregando, setCarregando] = useState<boolean>(emEdicao);

  useEffect(() => {
    if (!id) return;
    async function carregar(): Promise<void> {
      try {
        setCarregando(true);
        const dados = await marcaService.buscarPorId(id ?? '');
        setMarca(dados);
      } catch (err: unknown) {
        setErroGeral(
          extrairMensagemErro(err, 'Não foi possível carregar a marca.'),
        );
      } finally {
        setCarregando(false);
      }
    }
    void carregar();
  }, [id]);

  function validar(): boolean {
    if (!marca.nome.trim()) {
      setErroNome('O nome da marca é obrigatório.');
      return false;
    }
    setErroNome('');
    return true;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (!validar()) return;

    try {
      setSalvando(true);
      setErroGeral('');
      const payload: Marca = { ...marca, nome: marca.nome.trim() };
      if (emEdicao && id) {
        await marcaService.atualizar(id, payload);
      } else {
        await marcaService.criar(payload);
      }
      navigate('/marcas');
    } catch (err: unknown) {
      setErroGeral(extrairMensagemErro(err, 'Erro ao salvar a marca.'));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div>
      <Alert type="danger" message={erroGeral} onClose={() => setErroGeral('')} />

      <Card
        title={emEdicao ? 'Editar Marca' : 'Nova Marca'}
        subtitle="Preencha os dados da fabricante"
      >
        {carregando ? (
          <p className="text-center text-muted my-4">Carregando dados...</p>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} noValidate>
            <Input
              label="Nome da Marca"
              name="nome"
              value={marca.nome}
              onChange={(e) => {
                setMarca({ ...marca, nome: e.target.value });
                if (erroNome) setErroNome('');
              }}
              placeholder="Ex.: Volkswagen, Toyota, Fiat..."
              error={erroNome}
              required
              disabled={salvando}
            />

            <div className="d-flex gap-2 justify-content-end mt-4">
              <Button
                label="Cancelar"
                variant="secondary"
                disabled={salvando}
                onClick={() => navigate('/marcas')}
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

export default MarcaForm;
