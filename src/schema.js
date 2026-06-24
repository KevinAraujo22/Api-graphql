const { gql } = require('apollo-server');

const typeDefs = gql`
  # ─── Enums ───────────────────────────────────────────────────────
  enum TipoInvestimento {
    RENDA_FIXA
    ACOES
    FUNDO
    CRIPTOMOEDA
    IMOVEIS
    OUTROS
  }

  enum StatusInvestimento {
    ATIVO
    ENCERRADO
    VENCIDO
  }

  # ─── Types ───────────────────────────────────────────────────────
  type Usuario {
    id: ID!
    name: String!
    email: String!
    createdAt: String!
    investimentos: [Investimento!]!
    resumoCarteira: ResumoCarteira!
  }

  type Investimento {
    id: ID!
    name: String!
    type: TipoInvestimento!
    amount: Float!
    currentValue: Float!
    rentabilidade: Float!
    purchaseDate: String!
    maturityDate: String
    status: StatusInvestimento!
    createdAt: String!
    updatedAt: String!
  }

  type ResumoCarteira {
    totalInvestido: Float!
    valorAtual: Float!
    rentabilidadeTotal: Float!
    quantidadeInvestimentos: Int!
    distribuicaoPorTipo: [DistribuicaoTipo!]!
  }

  type DistribuicaoTipo {
    tipo: TipoInvestimento!
    valorTotal: Float!
    percentual: Float!
  }

  type AuthPayload {
    token: String!
    usuario: Usuario!
    expiresIn: String!
  }

  # ─── Inputs ──────────────────────────────────────────────────────
  input LoginInput {
    email: String!
    password: String!
  }

  input RegistroInput {
    name: String!
    email: String!
    password: String!
  }

  input CriarInvestimentoInput {
    name: String!
    type: TipoInvestimento!
    amount: Float!
    purchaseDate: String
    maturityDate: String
  }

  input AtualizarInvestimentoInput {
    name: String
    currentValue: Float
    maturityDate: String
    status: StatusInvestimento
  }

  input FiltroInvestimentoInput {
    type: TipoInvestimento
    status: StatusInvestimento
  }

  # ─── Query ───────────────────────────────────────────────────────
  type Query {
    # Retorna os dados do usuário autenticado
    me: Usuario!

    # Lista todos os investimentos do usuário autenticado
    meuInvestimentos(filtro: FiltroInvestimentoInput): [Investimento!]!

    # Retorna um investimento específico por ID
    investimento(id: ID!): Investimento

    # Resumo da carteira do usuário
    minhaCarteira: ResumoCarteira!
  }

  # ─── Mutation ────────────────────────────────────────────────────
  type Mutation {
    # Registra um novo usuário
    registrar(input: RegistroInput!): AuthPayload!

    # Autentica um usuário e retorna o token JWT
    login(input: LoginInput!): AuthPayload!

    # Cria um novo investimento
    criarInvestimento(input: CriarInvestimentoInput!): Investimento!

    # Atualiza um investimento existente
    atualizarInvestimento(id: ID!, input: AtualizarInvestimentoInput!): Investimento!

    # Encerra um investimento
    encerrarInvestimento(id: ID!): Investimento!

    # Remove um investimento
    deletarInvestimento(id: ID!): Boolean!
  }
`;

module.exports = typeDefs;
