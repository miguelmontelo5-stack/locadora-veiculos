import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Input,
  Select,
  TextArea,
} from '../../components';
import type { SelectOption } from '../../components';
import { manutencaoInicial } from '../../models/Manutencao';
import type { Manutencao } from '../../models/Manutencao';
import type { Veiculo } from '../../models/Veiculo';
import type { Modelo } from '../../models/Modelo';
import { manutencaoService } from '../../service/manutencaoService';
import { veiculoService } from '../../service/veiculoService';
import { modeloService } from '../../service/modeloService';
import { extrairMensagemErro } from '../../utils/formatters';

interface ErrosManutencao {
  veiculoId?: string;
  data?: string;
  descricao?: string;
  valor?: string;
}

function ManutencaoForm() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const veiculoIdPreSelecionado = searchParams.get('veiculoId') ?? '';
  const navigate = useNavigate();
  const emEdicao = Boolean(id);

  const [manutencao, setManutencao] = useState<Manutencao>({
    ...manutencaoInicial,
    veiculoId: veiculoIdPreSelecionado,
  });
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [erros, setErros] = useState<ErrosManutencao>({});
  const [erroGeral, setErroGeral] = useState<string>('');
  const [salvando, setSalvando] = useState<boolean>(false);
  const [carregando, setCarregando] = useState<boolean>(true);

  useEffect(() => {
    async function carregar(): Promise<void> {
      try {
        setCarregando(true);
        const [listaVeiculos, listaModelos] = await Promise.all([
          veiculoService.listar(),
          modeloService.listar(),
        ]);
        setVeiculos(listaVeiculos);
        setModelos(listaModelos);

        if (id) {
          const dados = await manutencaoService.buscarPorId(id);
          setManutencao(dados);
        }
      } catch (err: unknown) {
        setErroGeral(
          extrairMensagemErro(err, 'Erro ao carregar dados da manutenção.'),
        );
      } finally {
        setCarregando(false);
      }
    }
    void carregar();
  }, [id]);

  function validar(): boolean {
    const novosErros: ErrosManutencao = {};
    if (!manutencao.veiculoId) {
      novosErros.veiculoId = 'Selecione o veículo.';
    }
    if (!manutencao.data) {
      novosErros.data = 'A data da manutenção é obrigatória.';
    }
    if (!manutencao.descricao.trim()) {
      novosErros.descricao = 'A descrição do serviço é obrigatória.';
    }
    if (!Number.isFinite(manutencao.valor) || manutencao.valor <= 0) {
      novosErros.valor = 'O valor deve ser maior que zero.';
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
      const payload: Manutencao = {
        ...manutencao,
        descricao: manutencao.descricao.trim(),
        valor: Number(manutencao.valor),
      };
      if (emEdicao && id) {
        await manutencaoService.atualizar(id, payload);
      } else {
        await manutencaoService.criar(payload);
      }
      const destinoRetorno = veiculoIdPreSelecionado
        ? `/manutencoes?veiculoId=${veiculoIdPreSelecionado}`
        : '/manutencoes';
      navigate(destinoRetorno);
    } catch (err: unknown) {
      setErroGeral(extrairMensagemErro(err, 'Erro ao salvar a manutenção.'));
    } finally {
      setSalvando(false);
    }
  }

  const opcoesVeiculos: SelectOption[] = veiculos.map((v) => {
    const modelo = modelos.find((m) => m.id === v.modeloId);
    return {
      value: v.id ?? '',
      label: modelo ? `${v.placa} - ${modelo.nome}` : v.placa,
    };
  });

  const destinoCancelar = veiculoIdPreSelecionado
    ? `/manutencoes?veiculoId=${veiculoIdPreSelecionado}`
    : '/manutencoes';

  return (
    <div>
      <Alert type="danger" message={erroGeral} onClose={() => setErroGeral('')} />

      <Card
        title={emEdicao ? 'Editar Manutenção' : 'Nova Manutenção'}
        subtitle="Registre serviços preventivos ou corretivos realizados no veículo"
      >
        {carregando ? (
          <p className="text-center text-muted my-4">Carregando dados...</p>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} noValidate>
            <div className="row">
              <div className="col-12 col-md-6">
                <Select
                  label="Veículo"
                  name="veiculoId"
                  value={manutencao.veiculoId}
                  options={opcoesVeiculos}
                  onChange={(e) => {
                    setManutencao({ ...manutencao, veiculoId: e.target.value });
                    if (erros.veiculoId) {
                      setErros({ ...erros, veiculoId: undefined });
                    }
                  }}
                  placeholder="Selecione o veículo..."
                  error={erros.veiculoId}
                  required
                  disabled={salvando}
                />
              </div>
              <div className="col-12 col-md-3">
                <Input
                  label="Data"
                  name="data"
                  type="date"
                  value={manutencao.data}
                  onChange={(e) => {
                    setManutencao({ ...manutencao, data: e.target.value });
                    if (erros.data) setErros({ ...erros, data: undefined });
                  }}
                  error={erros.data}
                  required
                  disabled={salvando}
                />
              </div>
              <div className="col-12 col-md-3">
                <Input
                  label="Valor (R$)"
                  name="valor"
                  type="number"
                  min={0.01}
                  step={0.01}
                  value={manutencao.valor}
                  onChange={(e) => {
                    setManutencao({
                      ...manutencao,
                      valor: Number(e.target.value),
                    });
                    if (erros.valor) setErros({ ...erros, valor: undefined });
                  }}
                  error={erros.valor}
                  required
                  disabled={salvando}
                />
              </div>
            </div>

            <TextArea
              label="Descrição do Serviço"
              name="descricao"
              rows={3}
              value={manutencao.descricao}
              onChange={(e) => {
                setManutencao({ ...manutencao, descricao: e.target.value });
                if (erros.descricao) {
                  setErros({ ...erros, descricao: undefined });
                }
              }}
              placeholder="Descreva os serviços executados e peças substituídas..."
              error={erros.descricao}
              required
              disabled={salvando}
            />

            <div className="d-flex gap-2 justify-content-end mt-4">
              <Button
                label="Cancelar"
                variant="secondary"
                disabled={salvando}
                onClick={() => navigate(destinoCancelar)}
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

export default ManutencaoForm;
