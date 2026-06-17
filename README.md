# 🏆 SupraBet — Plataforma Acadêmica de Apostas Esportivas

> Trabalho Prático — Desenvolvimento Web Front-End com React
> Disciplina: Desenvolvimento de Websites

---

## 👥 Integrantes do Grupo

| Nome |
|------|
| Vinicius Raone dos Passos |
| Murilo Santos Telles |
| Rafael Andrade Medeiros |
| Tomaz Camara Jacinto |

---

## 📋 Descrição Geral do Sistema

A **SupraBet** é uma plataforma acadêmica e simulada de apostas esportivas. Todos os saldos, apostas, prêmios e movimentações são **fictícios** e têm finalidade exclusivamente educacional — não há dinheiro real, PIX, cartão, criptomoedas ou integração com sites reais de apostas.

A plataforma conta com dois perfis de usuário:

- **Administrador:** cria e gerencia eventos esportivos, define múltiplas opções de aposta (odds) por evento, encerra os eventos, registra o placar final e processa os resultados.
- **Usuário/Jogador:** visualiza os eventos disponíveis, filtra por modalidade esportiva, realiza apostas fictícias com saldo simulado, acompanha seu histórico de apostas e desbloqueia conquistas.

---

## ⭐ Funcionalidade Extra — Desbloqueio de Conquistas

O sistema conta com um sistema de **conquistas (achievements)** que recompensa a atividade do usuário na plataforma. À medida que o jogador realiza e vence apostas, o sistema verifica automaticamente se ele cumpriu os requisitos de cada conquista e a desbloqueia.

A tela de Conquistas exibe:
- Uma barra de **progresso geral** (quantas conquistas foram desbloqueadas no total)
- Um grid com todas as conquistas disponíveis, exibindo as desbloqueadas em destaque ("acesas") e as bloqueadas em escala de cinza/opacidade reduzida
- Para conquistas ainda não desbloqueadas, uma barra de progresso individual mostrando o quão perto o usuário está de conquistá-la

### Conquistas disponíveis

| Conquista | Descrição | Critério |
|---|---|---|
| Primeiros Passos | Faça sua primeira aposta | 1 aposta realizada |
| Apostador de Carteirinha | Faça 10 apostas | 10 apostas realizadas |
| Veterano | Faça 50 apostas | 50 apostas realizadas |
| Sortudo | Vença sua primeira aposta | 1 aposta vencedora |
| Em Chamas | Vença 5 apostas | 5 apostas vencedoras |
| Imparável | Vença 10 apostas | 10 apostas vencedoras |
| Apostador Ousado | Aposte R$ 500 em uma única aposta | 1 aposta com valor ≥ R$ 500 |
| Tudo ou Nada | Aposte R$ 1.000 em uma única aposta | 1 aposta com valor ≥ R$ 1.000 |
| Milionário | Acumule R$ 10.000 de lucro total | Lucro líquido ≥ R$ 10.000 |

---

## 📐 Regras de Negócio

- Cada usuário começa com um saldo fictício inicial.
- Para apostar, o usuário escolhe uma opção dentro de um evento (ex: "Mais de 2.5 gols", "Time X vence"). Cada opção possui sua própria odd (multiplicador), definida pelo administrador.
- O valor apostado é descontado imediatamente do saldo do usuário ao confirmar a aposta.
- O usuário pode visualizar apenas eventos com status `"open"`. Eventos `"closed"` não recebem novas apostas.
- O administrador encerra o evento informando o placar final. Esse placar é avaliado automaticamente, marcando cada opção do evento como `"won"` (correta) ou `"lost"` (errada).
- Após a avaliação, o sistema processa todas as apostas vinculadas ao evento:
  - Apostas em opções marcadas como `"won"` recebem `status: "won"` e um `payout` calculado como `valor apostado × odd`. O valor do `payout` é creditado de volta ao saldo do usuário.
  - Apostas em opções marcadas como `"lost"` recebem `status: "lost"` e `payout: 0`.
  - Apostas em opções ainda `"pending"` permanecem como `"pending"`.
- Após cada aposta, o sistema verifica se o usuário cumpriu os requisitos de alguma conquista ainda não desbloqueada e, em caso positivo, registra o desbloqueio.
- O administrador não realiza apostas como jogador, e o usuário comum não tem acesso às funcionalidades administrativas.

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Finalidade |
|------------|------------|
| React (via Vite) | Framework principal da aplicação |
| React Router DOM | Navegação e rotas protegidas por perfil |
| React Hooks | Gerenciamento de estado e efeitos |
| Context API | Estado global de autenticação e saldo do usuário |
| JSON Server | API REST simulada a partir do `db.json` |
| Fetch API | Consumo da API (JSON Server) |
| CSS | Estilização e responsividade |
| GitHub Classroom | Controle de versão e entrega |
| GitHub Projects (Kanban) | Controle de tarefas e planejamento |

---

## 🚀 Como Executar o React

### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão 18 ou superior recomendada)
- npm

### Passos

```bash
# Clonar o repositório
git clone <URL_DO_REPOSITÓRIO>
cd suprabet

# Instalar as dependências
npm install

# Executar a aplicação
npm run dev
```

A aplicação estará disponível em: `http://localhost:5173`

---

## 🗄️ Como Executar o JSON Server

Em um terminal **separado**, na raiz do projeto:

```bash
npx json-server --watch db.json --port 7777
```

A API simulada estará disponível em: `http://localhost:7777`

> ⚠️ A variável `VITE_API_URL` no arquivo `.env` deve apontar para essa mesma URL/porta (ex: `VITE_API_URL=http://localhost:7777`).

> ⚠️ Sempre que o `db.json` for editado manualmente, reinicie o JSON Server para que as alterações sejam carregadas.

---

## 🔐 Usuários de Teste

| Perfil | E-mail | Senha |
|--------|--------|-------|
| Administrador | admin@suprabet.com | admin123 |
| Usuário | joao@email.com | 123456 |

> Novos usuários podem ser criados pela tela de cadastro (`/register`).

---

## 🗺️ Principais Rotas

| Rota | Acesso | Descrição |
|------|--------|-----------|
| `/login` | Público | Tela de autenticação |
| `/register` | Público | Cadastro de novo usuário |
| `/dashboard` | Usuário | Página inicial — listagem de eventos abertos, filtro por esporte e realização de apostas |
| `/bets` | Usuário | Meus Palpites — histórico de apostas com resumo (total apostado, ganho, perdido e lucro líquido) |
| `/ranking` | Usuário | Ranking entre os usuários |
| `/achievements` | Usuário | Conquistas — progresso geral e medalhas desbloqueadas/bloqueadas |
| `/admin` | Administrador | Painel administrativo |
| `/admin/events` | Administrador | Gerenciamento de eventos (criação, edição, listagem) |
| `/admin/events/:id/result` | Administrador | Definição do placar final e processamento dos resultados das apostas |

---

## 📌 Divisão de Tarefas entre os Integrantes

| Integrante | Responsabilidades |
|------------|-------------------|
| **Vinicius Raone dos Passos** | Criação do projeto Vite, configuração do JSON Server, estrutura base do projeto, tela de eventos do usuário |
| **Murilo Santos Telles** | Tela inicial de apostas (Dashboard com grid de eventos, filtro por esporte e modal de confirmação de aposta), Histórico de Apostas (My Bets), Tela de Conquistas (Achievements) e serviços `eventsService`, `betsServices`, `usersServices` e `achievementsService` |
| **Rafael Andrade Medeiros** | Tela administrativa de gerenciamento de eventos (CRUD de eventos) |
| **Tomaz Camara Jacinto** | Tela administrativa de resultado de eventos, alternância de status (aberto/fechado) e liquidação automática das apostas |

---

## 🖼️ Principais Funcionalidades

- **Login e cadastro simulados**, com diferenciação entre perfil de administrador e usuário comum.
- **Dashboard do usuário:** grid de partidas ativas com filtro por modalidade esportiva. Cada partida exibe suas opções de aposta com as respectivas odds.
- **Modal de aposta:** ao selecionar uma odd, abre um modal com os dados da partida, a seleção escolhida, campo para valor da aposta e cálculo automático do retorno potencial. Há validação de saldo insuficiente.
- **Meus Palpites (histórico):** cards de resumo com total apostado, total ganho, total perdido e lucro líquido, além de uma tabela com todas as apostas realizadas, exibindo partida, evento (opção apostada), odd, valor, status (ganhou/perdeu/pendente) e resultado.
- **Conquistas:** barra de progresso geral e grid de medalhas. Medalhas desbloqueadas ficam em destaque visual; bloqueadas ficam em escala de cinza com baixa opacidade e exibem uma barra de progresso individual.
- **Painel administrativo:** criação de eventos com múltiplas opções de aposta e odds numéricas, edição de odds, alternância de status do evento (aberto/fechado) e definição do placar final.
- **Liquidação automática:** ao salvar o resultado de um evento, o sistema avalia automaticamente cada opção de aposta, atualiza o status de todas as apostas vinculadas, calcula o prêmio das apostas vencedoras e credita o valor no saldo dos usuários.

---

## 🔮 Observações, Dificuldades e Melhorias Futuras

- Durante o desenvolvimento, identificamos que o JSON Server mantém o `db.json` em memória ao ser iniciado — alterações feitas diretamente no arquivo enquanto o servidor está rodando exigem reinicialização para serem refletidas na API.
- O React, em modo de desenvolvimento (StrictMode), executa efeitos (`useEffect`) duas vezes na montagem do componente. Isso exigiu cuidado especial na lógica de verificação de conquistas, para evitar registros duplicados — resolvido com controle via `useRef`.

### Possíveis melhorias futuras
- Implementar apostas múltiplas (acumuladas), com multiplicação de odds entre seleções.
- Adicionar notificações em tempo real quando uma conquista é desbloqueada.
- Expandir o sistema de ranking com base no desempenho histórico dos usuários.
- Adicionar paginação e filtros mais avançados ao histórico de apostas.

---

> **SupraBet** — Projeto acadêmico sem fins lucrativos. Todos os valores, saldos e apostas são fictícios.
