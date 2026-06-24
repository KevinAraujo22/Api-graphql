const bcrypt = require('bcryptjs');
const { generateToken, requireAuth } = require('./auth');
const db = require('./data/database');

function calcularRentabilidade(amount, currentValue) {
  if (amount === 0) return 0;
  return ((currentValue - amount) / amount) * 100;
}

function calcularResumoCarteira(investimentos) {
  const ativos = investimentos.filter((i) => i.status === 'ATIVO');
  const totalInvestido = ativos.reduce((acc, i) => acc + i.amount, 0);
  const valorAtual = ativos.reduce((acc, i) => acc + i.currentValue, 0);
  const rentabilidadeTotal = calcularRentabilidade(totalInvestido, valorAtual);

  // Distribuição por tipo
  const porTipo = {};
  for (const inv of ativos) {
    if (!porTipo[inv.type]) porTipo[inv.type] = 0;
    porTipo[inv.type] += inv.currentValue;
  }

  const distribuicaoPorTipo = Object.entries(porTipo).map(([tipo, valorTotal]) => ({
    tipo,
    valorTotal,
    percentual: valorAtual > 0 ? (valorTotal / valorAtual) * 100 : 0,
  }));

  return {
    totalInvestido,
    valorAtual,
    rentabilidadeTotal,
    quantidadeInvestimentos: ativos.length,
    distribuicaoPorTipo,
  };
}

const resolvers = {
  Query: {
    me(_, __, context) {
      requireAuth(context);
      const user = db.findUserById(context.user.id);
      if (!user) throw new Error('Usuário não encontrado.');
      return user;
    },

    meuInvestimentos(_, { filtro }, context) {
      requireAuth(context);
      let lista = db.getInvestmentsByUserId(context.user.id);
      if (filtro?.type) lista = lista.filter((i) => i.type === filtro.type);
      if (filtro?.status) lista = lista.filter((i) => i.status === filtro.status);
      return lista;
    },

    investimento(_, { id }, context) {
      requireAuth(context);
      const inv = db.findInvestmentById(id, context.user.id);
      if (!inv) throw new Error('Investimento não encontrado.');
      return inv;
    },

    minhaCarteira(_, __, context) {
      requireAuth(context);
      const lista = db.getInvestmentsByUserId(context.user.id);
      return calcularResumoCarteira(lista);
    },
  },

  Mutation: {
    async registrar(_, { input }) {
      const { name, email, password } = input;

      if (!name || !email || !password)
        throw new Error('Todos os campos são obrigatórios.');
      if (password.length < 6)
        throw new Error('A senha deve ter no mínimo 6 caracteres.');
      if (db.findUserByEmail(email))
        throw new Error('E-mail já cadastrado.');

      const user = db.createUser({ name, email, password });
      const token = generateToken(user);
      return { token, usuario: user, expiresIn: '24h' };
    },

    async login(_, { input }) {
      const { email, password } = input;
      const user = db.findUserByEmail(email);

      if (!user || !(await bcrypt.compare(password, user.password)))
        throw new Error('E-mail ou senha inválidos.');

      const token = generateToken(user);
      return { token, usuario: user, expiresIn: '24h' };
    },

    criarInvestimento(_, { input }, context) {
      requireAuth(context);
      const { name, type, amount, purchaseDate, maturityDate } = input;

      if (amount <= 0) throw new Error('O valor do investimento deve ser positivo.');

      return db.createInvestment({
        userId: context.user.id,
        name,
        type,
        amount,
        purchaseDate,
        maturityDate,
      });
    },

    atualizarInvestimento(_, { id, input }, context) {
      requireAuth(context);
      const inv = db.findInvestmentById(id, context.user.id);
      if (!inv) throw new Error('Investimento não encontrado.');

      const updated = db.updateInvestment(id, context.user.id, input);
      if (!updated) throw new Error('Erro ao atualizar investimento.');
      return updated;
    },

    encerrarInvestimento(_, { id }, context) {
      requireAuth(context);
      const inv = db.findInvestmentById(id, context.user.id);
      if (!inv) throw new Error('Investimento não encontrado.');
      if (inv.status === 'ENCERRADO') throw new Error('Investimento já está encerrado.');

      return db.updateInvestment(id, context.user.id, { status: 'ENCERRADO' });
    },

    deletarInvestimento(_, { id }, context) {
      requireAuth(context);
      const inv = db.findInvestmentById(id, context.user.id);
      if (!inv) throw new Error('Investimento não encontrado.');
      return db.deleteInvestment(id, context.user.id);
    },
  },

  // Field resolvers
  Investimento: {
    rentabilidade(parent) {
      return calcularRentabilidade(parent.amount, parent.currentValue);
    },
  },

  Usuario: {
    investimentos(parent) {
      return db.getInvestmentsByUserId(parent.id);
    },
    resumoCarteira(parent) {
      const lista = db.getInvestmentsByUserId(parent.id);
      return calcularResumoCarteira(lista);
    },
  },
};

module.exports = resolvers;
