import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card } from '../components';
import { calcularStatusVeiculo } from '../models/Veiculo';
import type { Veiculo } from '../models/Veiculo';
import type { Cliente } from '../models/Cliente';
import type { Locacao } from '../models/Locacao';
import type { Manutencao } from '../models/Manutencao';
import { veiculoService } from '../service/veiculoService';
import { clienteService } from '../service/clienteService';
import { locacaoService } from '../service/locacaoService';
import { manutencaoService } from '../service/manutencaoService';
import { extrairMensagemErro } from '../utils/formatters';

function Home() {
  const navigate = useNavigate();
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [erro, setErro] = useState<string>('');

  useEffect(() => {
    async function carregarDashboard(): Promise<void> {
      try {
        setCarregando(true);
        setErro('');
        const [listaVeiculos, listaClientes, listaLocacoes, listaManutencoes] =
          await Promise.all([
            veiculoService.listar(),
            clienteService.listar(),
            locacaoService.listar(),
            manutencaoService.listar(),
          ]);
        setVeiculos(listaVeiculos);
        setClientes(listaClientes);
        setLocacoes(listaLocacoes);
        setManutencoes(listaManutencoes);
      } catch (err: unknown) {
        setErro(
          extrairMensagemErro(
            err,
            'Não foi possível carregar os indicadores do sistema. Verifique se o JSON Server está em execução na porta 3001.',
          ),
        );
      } finally {
        setCarregando(false);
      }
    }

    void carregarDashboard();
  }, []);

  const contagemStatus = veiculos.reduce(
    (acc, veiculo) => {
      const status = calcularStatusVeiculo(
        veiculo.id ?? '',
        locacoes,
        manutencoes,
      );
      if (status === 'DISPONIVEL') acc.disponiveis += 1;
      else if (status === 'LOCADO') acc.locados += 1;
      else if (status === 'EM_MANUTENCAO') acc.emManutencao += 1;
      return acc;
    },
    { disponiveis: 0, locados: 0, emManutencao: 0 },
  );

  const locacoesAbertas = locacoes.filter((l) => l.status === 'ABERTA').length;
  const locacoesFinalizadas = locacoes.filter(
    (l) => l.status === 'FINALIZADA',
  ).length;

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-2">
        <div>
          <h1 className="h2 mb-1">Painel Gerencial</h1>
          <p className="text-muted mb-0">
            Visão geral da frota, clientes e operações da locadora
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Button
            label="Nova Locação"
            variant="primary"
            onClick={() => navigate('/locacoes/novo')}
          />
          <Button
            label="Veículos"
            variant="outline-primary"
            onClick={() => navigate('/veiculos')}
          />
          <Button
            label="Clientes"
            variant="outline-primary"
            onClick={() => navigate('/clientes')}
          />
          <Button
            label="Manutenções"
            variant="outline-secondary"
            onClick={() => navigate('/manutencoes')}
          />
        </div>
      </div>

      <Alert type="danger" message={erro} onClose={() => setErro('')} />

      {carregando ? (
        <div className="text-center py-5 text-muted">
          Carregando indicadores...
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-12 col-md-4">
            <Card title="Frota de Veículos" subtitle="Status em tempo real" className="h-100">
              <div className="display-5 fw-bold mb-3">{veiculos.length}</div>
              <div className="d-flex flex-column gap-2">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="badge bg-success">Disponíveis</span>
                  <span className="fw-semibold">{contagemStatus.disponiveis}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="badge bg-primary">Locados</span>
                  <span className="fw-semibold">{contagemStatus.locados}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="badge bg-warning text-dark">Em manutenção</span>
                  <span className="fw-semibold">{contagemStatus.emManutencao}</span>
                </div>
              </div>
            </Card>
          </div>

          <div className="col-12 col-md-4">
            <Card title="Clientes Cadastrados" subtitle="Base ativa" className="h-100">
              <div className="display-5 fw-bold mb-3">{clientes.length}</div>
              <p className="text-muted mb-3">
                Clientes registrados aptos para consulta e histórico de locações.
              </p>
              <Button
                label="Gerenciar Clientes"
                variant="outline-primary"
                size="sm"
                onClick={() => navigate('/clientes')}
              />
            </Card>
          </div>

          <div className="col-12 col-md-4">
            <Card title="Locações" subtitle="Movimentação operacional" className="h-100">
              <div className="display-5 fw-bold mb-3">{locacoes.length}</div>
              <div className="d-flex flex-column gap-2 mb-3">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="badge bg-primary">Abertas</span>
                  <span className="fw-semibold">{locacoesAbertas}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="badge bg-success">Finalizadas</span>
                  <span className="fw-semibold">{locacoesFinalizadas}</span>
                </div>
              </div>
              <Button
                label="Ver Locações"
                variant="outline-primary"
                size="sm"
                onClick={() => navigate('/locacoes')}
              />
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
