import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, Input, Select } from '../../components';
import type { SelectOption } from '../../components';
import { veiculoInicial } from '../../models/Veiculo';
import type { Veiculo } from '../../models/Veiculo';
import type { Modelo } from '../../models/Modelo';
import type { Marca } from '../../models/Marca';
import { veiculoService } from '../../service/veiculoService';
import { modeloService } from '../../service/modeloService';
import { marcaService } from '../../service/marcaService';
import { extrairMensagemErro } from '../../utils/formatters';

interface ErrosVeiculo {
  modeloId?: string;
  placa?: string;
  chassi?: string;
  anoFabricacao?: string;
  cor?: string;
  kmRodado?: string;
}

function VeiculoForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const emEdicao = Boolean(id);

  const [veiculo, setVeiculo] = useState<Veiculo>(veiculoInicial);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [erros, setErros] = useState<ErrosVeiculo>({});
  const [erroGeral, setErroGeral] = useState<string>('');
  const [salvando, setSalvando] = useState<boolean>(false);
  const [carregando, setCarregando] = useState<boolean>(true);

  useEffect(() => {
    async function carregar(): Promise<void> {
      try {
        setCarregando(true);
        const [listaModelos, listaMarcas] = await Promise.all([
          modeloService.listar(),
          marcaService.listar(),
        ]);
        setModelos(listaModelos);
        setMarcas(listaMarcas);

        if (id) {
          const dados = await veiculoService.buscarPorId(id);
          setVeiculo(dados);
        }
      } catch (err: unknown) {
        setErroGeral(
          extrairMensagemErro(err, 'Erro ao carregar dados do veículo.'),
        );
      } finally {
        setCarregando(false);
      }
    }
    void carregar();
  }, [id]);

  function validar(): boolean {
    const novosErros: ErrosVeiculo = {};
    if (!veiculo.modeloId) {
      novosErros.modeloId = 'Selecione o modelo do veículo.';
    }
    if (!veiculo.placa.trim()) {
      novosErros.placa = 'A placa é obrigatória.';
    }
    if (!veiculo.chassi.trim()) {
      novosErros.chassi = 'O chassi é obrigatório.';
    }
    if (
      !Number.isInteger(veiculo.anoFabricacao) ||
      veiculo.anoFabricacao < 1980 ||
      veiculo.anoFabricacao > 2100
    ) {
      novosErros.anoFabricacao = 'Informe um ano de fabricação válido.';
    }
    if (!veiculo.cor.trim()) {
      novosErros.cor = 'A cor é obrigatória.';
    }
    if (!Number.isFinite(veiculo.kmRodado) || veiculo.kmRodado < 0) {
      novosErros.kmRodado = 'A quilometragem não pode ser negativa.';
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
      const payload: Veiculo = {
        ...veiculo,
        placa: veiculo.placa.trim().toUpperCase(),
        chassi: veiculo.chassi.trim().toUpperCase(),
        cor: veiculo.cor.trim(),
        anoFabricacao: Number(veiculo.anoFabricacao),
        kmRodado: Number(veiculo.kmRodado),
      };
      if (emEdicao && id) {
        await veiculoService.atualizar(id, payload);
      } else {
        await veiculoService.criar(payload);
      }
      navigate('/veiculos');
    } catch (err: unknown) {
      setErroGeral(extrairMensagemErro(err, 'Erro ao salvar o veículo.'));
    } finally {
      setSalvando(false);
    }
  }

  const opcoesModelos: SelectOption[] = modelos.map((m) => {
    const marca = marcas.find((ma) => ma.id === m.marcaId);
    const prefixoMarca = marca ? `${marca.nome} - ` : '';
    return {
      value: m.id ?? '',
      label: `${prefixoMarca}${m.nome} (${m.ano})`,
    };
  });

  return (
    <div>
      <Alert type="danger" message={erroGeral} onClose={() => setErroGeral('')} />

      <Card
        title={emEdicao ? 'Editar Veículo' : 'Novo Veículo'}
        subtitle="Placa e chassi são únicos na frota (RF04)"
      >
        {carregando ? (
          <p className="text-center text-muted my-4">Carregando dados...</p>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} noValidate>
            <div className="row">
              <div className="col-12 col-md-6">
                <Select
                  label="Modelo"
                  name="modeloId"
                  value={veiculo.modeloId}
                  options={opcoesModelos}
                  onChange={(e) => {
                    setVeiculo({ ...veiculo, modeloId: e.target.value });
                    if (erros.modeloId) {
                      setErros({ ...erros, modeloId: undefined });
                    }
                  }}
                  placeholder="Selecione o modelo..."
                  error={erros.modeloId}
                  required
                  disabled={salvando}
                />
              </div>
              <div className="col-12 col-md-3">
                <Input
                  label="Placa"
                  name="placa"
                  value={veiculo.placa}
                  onChange={(e) => {
                    setVeiculo({ ...veiculo, placa: e.target.value });
                    if (erros.placa) setErros({ ...erros, placa: undefined });
                  }}
                  placeholder="Ex.: ABC1D23"
                  error={erros.placa}
                  required
                  disabled={salvando}
                />
              </div>
              <div className="col-12 col-md-3">
                <Input
                  label="Ano de Fabricação"
                  name="anoFabricacao"
                  type="number"
                  min={1980}
                  max={2100}
                  value={veiculo.anoFabricacao}
                  onChange={(e) => {
                    setVeiculo({
                      ...veiculo,
                      anoFabricacao: Number(e.target.value),
                    });
                    if (erros.anoFabricacao) {
                      setErros({ ...erros, anoFabricacao: undefined });
                    }
                  }}
                  error={erros.anoFabricacao}
                  required
                  disabled={salvando}
                />
              </div>
            </div>

            <div className="row">
              <div className="col-12 col-md-5">
                <Input
                  label="Chassi"
                  name="chassi"
                  value={veiculo.chassi}
                  onChange={(e) => {
                    setVeiculo({ ...veiculo, chassi: e.target.value });
                    if (erros.chassi) setErros({ ...erros, chassi: undefined });
                  }}
                  placeholder="Ex.: 9BWZZZ377VT004251"
                  error={erros.chassi}
                  required
                  disabled={salvando}
                />
              </div>
              <div className="col-12 col-md-4">
                <Input
                  label="Cor"
                  name="cor"
                  value={veiculo.cor}
                  onChange={(e) => {
                    setVeiculo({ ...veiculo, cor: e.target.value });
                    if (erros.cor) setErros({ ...erros, cor: undefined });
                  }}
                  placeholder="Ex.: Branco, Prata, Preto..."
                  error={erros.cor}
                  required
                  disabled={salvando}
                />
              </div>
              <div className="col-12 col-md-3">
                <Input
                  label="KM Rodado"
                  name="kmRodado"
                  type="number"
                  min={0}
                  step={1}
                  value={veiculo.kmRodado}
                  onChange={(e) => {
                    setVeiculo({
                      ...veiculo,
                      kmRodado: Number(e.target.value),
                    });
                    if (erros.kmRodado) {
                      setErros({ ...erros, kmRodado: undefined });
                    }
                  }}
                  error={erros.kmRodado}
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
                onClick={() => navigate('/veiculos')}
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

export default VeiculoForm;
