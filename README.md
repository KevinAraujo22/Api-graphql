# API GraphQL de Gerenciamento de Investimentos

API GraphQL para clientes externos realizarem o gerenciamento completo de seus investimentos. Inclui autenticação via JWT e operações de criação, consulta, atualização e remoção de investimentos.

---

## Tecnologias

- **Node.js**
- **Apollo Server 3** — servidor GraphQL
- **GraphQL** — linguagem de consulta
- **JSON Web Token (JWT)** — autenticação
- **bcryptjs** — hash de senhas

---

## Instalação

```bash
# Clone o repositório
git clone <url-do-repositorio>
cd Api-graphql

# Instale as dependências
npm install

# Inicie o servidor
npm start
```

O servidor será iniciado em `http://localhost:4000/`

O GraphQL Playground estará disponível na mesma URL para testar as queries interativamente.

---

## Autenticação

A API utiliza **JWT (JSON Web Token)**. O fluxo é:

1. Registre um usuário via `registrar` ou faça login via `login`
2. Copie o `token` retornado
3. Envie o token no header de todas as requisições protegidas:

```
Authorization: Bearer <seu-token-aqui>
```

Os tokens expiram em **24 horas**.

---

## Estrutura do Projeto

```
Api-graphql/
├── index.js              # Entry point — configura e inicia o Apollo Server
├── package.json
└── src/
    ├── auth.js           # Geração e verificação de tokens JWT
    ├── schema.js         # Definição dos tipos, queries e mutations GraphQL
    ├── resolvers.js      # Lógica de negócio de cada operação
    └── data/
        └── database.js   # Banco de dados em memória com dados de exemplo
```

---

## Tipos GraphQL

### Enums

**TipoInvestimento**
| Valor | Descrição |
|-------|-----------|
| `RENDA_FIXA` | CDB, Tesouro Direto, LCI, LCA |
| `ACOES` | Ações da bolsa de valores |
| `FUNDO` | Fundos de investimento |
| `CRIPTOMOEDA` | Ativos digitais |
| `IMOVEIS` | Fundos imobiliários e imóveis |
| `OUTROS` | Demais ativos |

**StatusInvestimento**
| Valor | Descrição |
|-------|-----------|
| `ATIVO` | Investimento em andamento |
| `ENCERRADO` | Encerrado pelo usuário |
| `VENCIDO` | Prazo expirado |

---

## Operações Disponíveis

### Mutations (escrita)

#### `registrar` — Cria um novo usuário
```graphql
mutation {
  registrar(input: {
    name: "João Silva"
    email: "joao@email.com"
    password: "senha123"
  }) {
    token
    expiresIn
    usuario {
      id
      name
      email
    }
  }
}
```

---

#### `login` — Autentica e retorna o token JWT
```graphql
mutation {
  login(input: {
    email: "joao@email.com"
    password: "senha123"
  }) {
    token
    expiresIn
    usuario {
      id
      name
      email
    }
  }
}
```

---

#### `criarInvestimento` — Adiciona um novo investimento
> Requer autenticação

```graphql
mutation {
  criarInvestimento(input: {
    name: "Tesouro IPCA+ 2027"
    type: RENDA_FIXA
    amount: 5000.00
    purchaseDate: "2024-06-01"
    maturityDate: "2027-06-01"
  }) {
    id
    name
    type
    amount
    currentValue
    rentabilidade
    status
  }
}
```

---

#### `atualizarInvestimento` — Atualiza dados de um investimento
> Requer autenticação

```graphql
mutation {
  atualizarInvestimento(
    id: "inv-1"
    input: {
      currentValue: 5350.00
      status: ATIVO
    }
  ) {
    id
    name
    currentValue
    rentabilidade
    updatedAt
  }
}
```

---

#### `encerrarInvestimento` — Encerra um investimento
> Requer autenticação

```graphql
mutation {
  encerrarInvestimento(id: "inv-1") {
    id
    name
    status
    updatedAt
  }
}
```

---

#### `deletarInvestimento` — Remove um investimento permanentemente
> Requer autenticação

```graphql
mutation {
  deletarInvestimento(id: "inv-1")
}
```

---

### Queries (leitura)

#### `me` — Retorna os dados do usuário autenticado
> Requer autenticação

```graphql
query {
  me {
    id
    name
    email
    createdAt
  }
}
```

---

#### `meuInvestimentos` — Lista todos os investimentos
> Requer autenticação | Suporta filtros opcionais

```graphql
# Todos os investimentos
query {
  meuInvestimentos {
    id
    name
    type
    amount
    currentValue
    rentabilidade
    status
    purchaseDate
    maturityDate
  }
}

# Apenas ações ativas
query {
  meuInvestimentos(filtro: { type: ACOES, status: ATIVO }) {
    id
    name
    currentValue
    rentabilidade
  }
}
```

---

#### `investimento` — Detalhe de um investimento específico
> Requer autenticação

```graphql
query {
  investimento(id: "inv-1") {
    id
    name
    type
    amount
    currentValue
    rentabilidade
    purchaseDate
    maturityDate
    status
  }
}
```

---

#### `minhaCarteira` — Resumo consolidado da carteira
> Requer autenticação

```graphql
query {
  minhaCarteira {
    totalInvestido
    valorAtual
    rentabilidadeTotal
    quantidadeInvestimentos
    distribuicaoPorTipo {
      tipo
      valorTotal
      percentual
    }
  }
}
```

---

#### Consulta completa com dados do usuário e carteira
> Requer autenticação

```graphql
query {
  me {
    name
    email
    resumoCarteira {
      totalInvestido
      valorAtual
      rentabilidadeTotal
      quantidadeInvestimentos
    }
    investimentos {
      name
      type
      currentValue
      rentabilidade
      status
    }
  }
}
```

---

## Usuários de Teste

| Nome | E-mail | Senha |
|------|--------|-------|
| João Silva | joao@example.com | senha123 |
| Maria Santos | maria@example.com | senha456 |

---

## Variáveis de Ambiente

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `PORT` | `4000` | Porta do servidor |
| `JWT_SECRET` | `investimentos-secret-key-2024` | Chave secreta para assinar os tokens JWT |

Para produção, defina `JWT_SECRET` com uma chave segura e aleatória:

```bash
JWT_SECRET=minha-chave-super-secreta PORT=8080 npm start
```

---

## Tratamento de Erros

A API retorna erros descritivos em português. Exemplos:

| Situação | Mensagem retornada |
|----------|--------------------|
| Token ausente ou inválido | `Não autenticado. Faça login para continuar.` |
| E-mail ou senha incorretos | `E-mail ou senha inválidos.` |
| E-mail já cadastrado | `E-mail já cadastrado.` |
| Investimento não encontrado | `Investimento não encontrado.` |
| Valor inválido | `O valor do investimento deve ser positivo.` |

---

## Observações

- O banco de dados é **em memória**: os dados são resetados ao reiniciar o servidor.
- Cada usuário acessa **apenas seus próprios investimentos** — não há acesso cruzado.
- O campo `rentabilidade` é calculado automaticamente: `((valorAtual - valorInvestido) / valorInvestido) * 100`.
