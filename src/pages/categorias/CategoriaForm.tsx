import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, Input } from '../../components';
import { categoriaInicial } from '../../models/Categoria';
import type { Categoria } from '../../models/Categoria';
import { categoriaService } from '../../service/categoriaService';
import { extrairMensagemErro } from '../../utils/formatters';

interface ErrosCategoria {
  nome?: string;
  valorLocacao?: string;
}

function CategoriaForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const emEdicao = Boolean(id);

  const [categoria, setCategoria] = useState<Categoria>(categoriaInicial);
  const [erros, setErros] = useState<ErrosCategoria>({});
  const [erroGeral, setErroGeral] = useState<string>('');
  const [salvando, setSalvando] = useState<boolean>(false);
  const [carregando, setCarregando] = useState<boolean>(emEdicao);

  useEffect(() => {
    if (!id) return;
    async function carregar(): Promise<void> {
      try {
        setCarregando(true);
        const dados = await categoriaService.buscarPorId(id ?? '');
        setCategoria(dados);
      } catch (err: unknown) {
        setErroGeral(
          extrairMensagemErro(err, 'Não foi possível carregar a categoria.'),
        );
      } finally {
        setCarregando(false);
      }
    }
    void carregar();
  }, [id]);

  function validar(): boolean {
    const novosErros: ErrosCategoria = {};
    if (!categoria.nome.trim()) {
      novosErros.nome = 'O nome da categoria é obrigatório.';
    }
    if (!Number.isFinite(categoria.valorLocacao) || categoria.valorLocacao <= 0) {
      novosErros.valorLocacao = 'O valor da diária deve ser maior que zero.';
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
      const payload: Categoria = {
        ...categoria,
        nome: categoria.nome.trim(),
        valorLocacao: Number(categoria.valorLocacao),
      };
      if (emEdicao && id) {
        await categoriaService.atualizar(id, payload);
      } else {
        await categoriaService.criar(payload);
      }
      navigate('/categorias');
    } catch (err: unknown) {
      setErroGeral(extrairMensagemErro(err, 'Erro ao salvar a categoria.'));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div>
      <Alert type="danger" message={erroGeral} onClose={() => setErroGeral('')} />

      <Card
        title={emEdicao ? 'Editar Categoria' : 'Nova Categoria'}
        subtitle="Informe o nome e o valor da diária em R$"
      >
        {carregando ? (
          <p className="text-center text-muted my-4">Carregando dados...</p>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} noValidate>
            <div className="row">
              <div className="col-12 col-md-8">
                <Input
                  label="Nome da Categoria"
                  name="nome"
                  value={categoria.nome}
                  onChange={(e) => {
                    setCategoria({ ...categoria, nome: e.target.value });
                    if (erros.nome) setErros({ ...erros, nome: undefined });
                  }}
                  placeholder="Ex.: Econômico, SUV, Executivo..."
                  error={erros.nome}
                  required
                  disabled={salvando}
                />
              </div>
              <div className="col-12 col-md-4">
                <Input
                  label="Valor da Diária (R$)"
                  name="valorLocacao"
                  type="number"
                  min={0.01}
                  step={0.01}
                  value={categoria.valorLocacao}
                  onChange={(e) => {
                    setCategoria({
                      ...categoria,
                      valorLocacao: Number(e.target.value),
                    });
                    if (erros.valorLocacao) {
                      setErros({ ...erros, valorLocacao: undefined });
                    }
                  }}
                  error={erros.valorLocacao}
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
                onClick={() => navigate('/categorias')}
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

export default CategoriaForm;
