# Sistema de Locação de Veículos

**Aluno:** Miguel Alves

---

## Descrição do Projeto

Aplicação web desenvolvida em **React + TypeScript** para gerenciamento completo das operações de uma locadora de veículos. O sistema contempla o cadastro e controle da frota (marcas, categorias tarifárias, modelos, veículos e histórico de manutenções), gestão de clientes com verificação automática da validade da CNH, abertura de locações com emissão automática de contrato e vistoria de retirada, registro de devolução com recálculo de diárias e atualização de quilometragem, controle de múltiplos pagamentos e emissão de Nota Fiscal.

---

## Tecnologias Utilizadas

- **React 19** — Biblioteca declarativa para construção da interface em componentes reutilizáveis.
- **TypeScript (Strict Mode)** — Tipagem estática rigorosa (`strict: true`, `noImplicitAny: true`, zero ocorrências de `any`).
- **Vite** — Bundler e servidor de desenvolvimento rápido.
- **React Router DOM** — Roteamento SPA client-side entre módulos e telas de detalhes/formulários.
- **Bootstrap 5** — Estilização responsiva, grids, tabelas, badges, alertas e modais controlados por estado React.
- **Axios** — Cliente HTTP centralizado em camada dedicada de serviços REST.
- **JSON Server (v0.17.4)** — API REST simulada persistindo dados em `db.json`.

---

## Estrutura de Pastas

```text
locadora-veiculos/
├── docs/
│   └── screenshots/          # Capturas de tela das principais páginas do sistema
├── public/                   # Ativos públicos estáticos
├── src/
│   ├── components/           # Biblioteca de componentes reutilizáveis tipados (Button, Input, Select, TextArea, Table<T>, Modal, Alert, Navbar, Card)
│   ├── models/               # Interfaces TypeScript das 11 entidades do MER, union types e funções auxiliares de domínio
│   ├── pages/                # Páginas da aplicação organizadas por módulo (Home, marcas, categorias, modelos, veiculos, manutencoes, clientes, locacoes)
│   ├── service/              # Instância Axios (api.ts) e serviços REST por entidade com validações de unicidade e integridade referencial
│   ├── utils/                # Formatadores de moeda (BRL), datas (DD/MM/AAAA) e tratamento seguro de erros
│   ├── App.tsx               # Definição das rotas principais e layout base com Navbar
│   └── main.tsx              # Ponto de entrada com importação do Bootstrap 5 e BrowserRouter
├── db.json                   # Banco de dados simulado contendo as 11 coleções populadas
├── package.json              # Dependências e scripts de execução (dev, server, build)
└── tsconfig.app.json         # Configuração estrita do compilador TypeScript
```

---

## Funcionalidades (RF01–RF16) e Regras de Negócio (RN01–RN06)

### Requisitos Funcionais

| Código | Funcionalidade |
| ------ | -------------- |
| **RF01** | CRUD completo de **Marcas** de veículos. |
| **RF02** | CRUD completo de **Categorias** com definição do valor da diária em R\$. |
| **RF03** | CRUD completo de **Modelos** vinculados à respectiva Marca e Categoria. |
| **RF04** | CRUD completo de **Veículos** vinculados ao Modelo, garantindo unicidade de placa e chassi. |
| **RF05** | Registro e consulta de **Manutenções** por veículo com totalizador de custos. |
| **RF06** | CRUD completo de **Clientes** garantindo unicidade de CPF e CNH e indicador visual de CNH vencida. |
| **RF07** | Abertura de **Locação** associando cliente habilitado e veículo disponível. |
| **RF08** | Cálculo automático da quantidade de diárias e do valor total previsto com base na categoria do veículo. |
| **RF09** | Geração automática do **Contrato** numerado no ato da abertura da locação. |
| **RF10** | Registro obrigatório da **Vistoria de Retirada** (quilometragem, combustível e observações) na abertura da locação. |
| **RF11** | Encerramento da locação com **Vistoria de Devolução**, recálculo automático do valor final e atualização do KM do veículo. |
| **RF12** | Gestão de múltiplos **Pagamentos** por locação (PIX, Cartão, Dinheiro, Boleto) com apuração de total pago e saldo restante. |
| **RF13** | Emissão de **Nota Fiscal** única vinculada à locação finalizada. |
| **RF14** | Listagem de locações com filtros combinados por **Status** e por **Cliente**. |
| **RF15** | Página consolidada de **Detalhes da Locação** exibindo resumo, cliente, veículo, contrato, vistorias, pagamentos e nota fiscal. |
| **RF16** | Cálculo dinâmico e exibição em tempo real do **Status do Veículo** (`Disponível`, `Locado`, `Em manutenção`). |

### Regras de Negócio

| Código | Regra Implementada |
| ------ | ------------------ |
| **RN01** | Apenas veículos com status **Disponível** (sem locação aberta e sem manutenção na data atual) podem ser selecionados em uma nova locação. |
| **RN02** | A data/hora prevista (e real) de devolução deve ser estritamente posterior à data/hora de retirada. |
| **RN03** | Clientes com **CNH vencida** são bloqueados para abertura de novas locações, com alerta imediato em tela. |
| **RN04** | Na devolução, a quilometragem informada (`kmDevolucao`) não pode ser inferior à quilometragem registrada na retirada (`kmRetirada`). |
| **RN05** | A emissão de **Nota Fiscal** é permitida exclusivamente para locações cujo status seja **Finalizada** (limitada a 1 nota por locação). |
| **RN06** | **Integridade referencial na exclusão**: impede a exclusão de registros que possuam entidades dependentes vinculadas (ex.: marcas/categorias com modelos, modelos com veículos, veículos com locações/manutenções, clientes com locações e locações com contrato/vistorias/pagamentos/nota fiscal). |

---

## Instruções para Executar o Projeto

### Pré-requisitos
- **Node.js** (versão 18 ou superior) e **npm** instalados.

### 1. Instalar as dependências

Na pasta raiz do projeto (`locadora-veiculos/`), execute:

```bash
npm install
```

### 2. Iniciar a API simulada (JSON Server na porta 3001)

Em um terminal dedicado, inicie o servidor REST:

```bash
npm run server
```

> A API ficará disponível em `http://localhost:3001`.

### 3. Iniciar a aplicação frontend (Vite na porta 5173)

Em um segundo terminal (mantendo a API ativa), inicie o servidor de desenvolvimento:

```bash
npm run dev
```

> Acesse a aplicação no navegador em `http://localhost:5173`.

---

## Prints das Principais Telas

### 1. Painel Gerencial (Home)
![Painel Gerencial](docs/screenshots/01-home.png)

### 2. Frota de Veículos e Disponibilidade (RF04 / RF16)
![Listagem de Veículos](docs/screenshots/02-veiculos.png)

### 3. Cadastro de Clientes e Indicador de CNH Vencida (RF06 / RN03)
![Listagem de Clientes](docs/screenshots/03-clientes.png)

### 4. Consulta e Filtros de Locações (RF14)
![Listagem de Locações](docs/screenshots/04-locacoes.png)

### 5. Abertura de Nova Locação com Cálculo Automático e Vistoria (RF07–RF10)
![Formulário de Nova Locação](docs/screenshots/05-nova-locacao.png)

### 6. Detalhes da Locação — Contrato, Vistorias, Pagamentos e Nota Fiscal (RF12, RF13, RF15, RN05)
![Detalhes da Locação](docs/screenshots/06-detalhes-locacao.png)
