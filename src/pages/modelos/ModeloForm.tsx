import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, Input, Select } from '../../components';
import type { SelectOption } from '../../components';
import { modeloInicial } from '../../models/Modelo';
import type { Modelo } from '../../models/Modelo';
import type { Marca } from '../../models/Marca';
import type { Categoria } from '../../models/Categoria';
import { modeloService } from '../../service/modeloService';
import { marcaService } from '../../service/marcaService';
import { categoriaService } from '../../service/categoriaService';
import { extrairMensagemErro, formatarMoeda } from '../../utils/formatters';

interface ErrosModelo {
  nome?: string;
  ano?: string;
  marcaId?: string;
  categoriaId?: string;
}

function ModeloForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const emEdicao = Boolean(id);

  const [modelo, setModelo] = useState<Modelo>(modeloInicial);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [erros, setErros] = useState<ErrosModelo>({});
  const [erroGeral, setErroGeral] = useState<string>('');
  const [salvando, setSalvando] = useState<boolean>(false);
  const [carregando, setCarregando] = useState<boolean>(true);

  useEffect(() => {
    async function carregar(): Promise<void> {
      try {
        setCarregando(true);
        const [listaMarcas, listaCategorias] = await Promise.all([
          marcaService.listar(),
          categoriaService.listar(),
        ]);
        setMarcas(listaMarcas);
        setCategorias(listaCategorias);

        if (id) {
          const dados = await modeloService.buscarPorId(id);
          setModelo(dados);
        }
      } catch (err: unknown) {
        setErroGeral(
          extrairMensagemErro(err, 'Erro ao carregar dados do formulário.'),
        );
      } finally {
        setCarregando(false);
      }
    }
    void carregar();
  }, [id]);

  function validar(): boolean {
    const novosErros: ErrosModelo = {};
    if (!modelo.nome.trim()) {
      novosErros.nome = 'O nome do modelo é obrigatório.';
    }
    if (!Number.isInteger(modelo.ano) || modelo.ano < 1980 || modelo.ano > 2100) {
      novosErros.ano = 'Informe um ano válido (entre 1980 e 2100).';
    }
    if (!modelo.marcaId) {
      novosErros.marcaId = 'Selecione uma marca.';
    }
    if (!modelo.categoriaId) {
      novosErros.categoriaId = 'Selecione uma categoria.';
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
      const payload: Modelo = {
        ...modelo,
        nome: modelo.nome.trim(),
        ano: Number(modelo.ano),
      };
      if (emEdicao && id) {
        await modeloService.atualizar(id, payload);
      } else {
        await modeloService.criar(payload);
      }
      navigate('/modelos');
    } catch (err: unknown) {
      setErroGeral(extrairMensagemErro(err, 'Erro ao salvar o modelo.'));
    } finally {
      setSalvando(false);
    }
  }

  const opcoesMarcas: SelectOption[] = marcas.map((m) => ({
    value: m.id ?? '',
    label: m.nome,
  }));

  const opcoesCategorias: SelectOption[] = categorias.map((c) => ({
    value: c.id ?? '',
    label: `${c.nome} (${formatarMoeda(c.valorLocacao)}/dia)`,
  }));

  return (
    <div>
      <Alert type="danger" message={erroGeral} onClose={() => setErroGeral('')} />

      <Card
        title={emEdicao ? 'Editar Modelo' : 'Novo Modelo'}
        subtitle="Vincule o modelo a uma marca e categoria"
      >
        {carregando ? (
          <p className="text-center text-muted my-4">Carregando dados...</p>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} noValidate>
            <div className="row">
              <div className="col-12 col-md-8">
                <Input
                  label="Nome do Modelo"
                  name="nome"
                  value={modelo.nome}
                  onChange={(e) => {
                    setModelo({ ...modelo, nome: e.target.value });
                    if (erros.nome) setErros({ ...erros, nome: undefined });
                  }}
                  placeholder="Ex.: Corolla, Polo, Compass..."
                  error={erros.nome}
                  required
                  disabled={salvando}
                />
              </div>
              <div className="col-12 col-md-4">
                <Input
                  label="Ano do Modelo"
                  name="ano"
                  type="number"
                  min={1980}
                  max={2100}
                  value={modelo.ano}
                  onChange={(e) => {
                    setModelo({ ...modelo, ano: Number(e.target.value) });
                    if (erros.ano) setErros({ ...erros, ano: undefined });
                  }}
                  error={erros.ano}
                  required
                  disabled={salvando}
                />
              </div>
            </div>

            <div className="row">
              <div className="col-12 col-md-6">
                <Select
                  label="Marca"
                  name="marcaId"
                  value={modelo.marcaId}
                  options={opcoesMarcas}
                  onChange={(e) => {
                    setModelo({ ...modelo, marcaId: e.target.value });
                    if (erros.marcaId) setErros({ ...erros, marcaId: undefined });
                  }}
                  placeholder="Selecione uma marca..."
                  error={erros.marcaId}
                  required
                  disabled={salvando}
                />
              </div>
              <div className="col-12 col-md-6">
                <Select
                  label="Categoria"
                  name="categoriaId"
                  value={modelo.categoriaId}
                  options={opcoesCategorias}
                  onChange={(e) => {
                    setModelo({ ...modelo, categoriaId: e.target.value });
                    if (erros.categoriaId) {
                      setErros({ ...erros, categoriaId: undefined });
                    }
                  }}
                  placeholder="Selecione uma categoria..."
                  error={erros.categoriaId}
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
                onClick={() => navigate('/modelos')}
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

export default ModeloForm;
