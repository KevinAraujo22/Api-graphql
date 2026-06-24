const crypto = require('crypto');
const bcrypt = require('bcryptjs');

function uuidv4() {
  return crypto.randomUUID();
}

// In-memory database (simulating a real database)
const users = [
  {
    id: '1',
    name: 'João Silva',
    email: 'joao@example.com',
    password: bcrypt.hashSync('senha123', 10),
    createdAt: new Date('2024-01-01').toISOString(),
  },
  {
    id: '2',
    name: 'Maria Santos',
    email: 'maria@example.com',
    password: bcrypt.hashSync('senha456', 10),
    createdAt: new Date('2024-02-15').toISOString(),
  },
];

const investments = [
  {
    id: 'inv-1',
    userId: '1',
    name: 'Tesouro Direto IPCA+',
    type: 'RENDA_FIXA',
    amount: 10000.0,
    currentValue: 10850.0,
    purchaseDate: new Date('2024-01-10').toISOString(),
    maturityDate: new Date('2027-01-10').toISOString(),
    status: 'ATIVO',
    createdAt: new Date('2024-01-10').toISOString(),
    updatedAt: new Date('2024-06-01').toISOString(),
  },
  {
    id: 'inv-2',
    userId: '1',
    name: 'Fundo Multimercado XP',
    type: 'FUNDO',
    amount: 5000.0,
    currentValue: 5320.0,
    purchaseDate: new Date('2024-03-01').toISOString(),
    maturityDate: null,
    status: 'ATIVO',
    createdAt: new Date('2024-03-01').toISOString(),
    updatedAt: new Date('2024-06-01').toISOString(),
  },
  {
    id: 'inv-3',
    userId: '1',
    name: 'Ações PETR4',
    type: 'ACOES',
    amount: 3000.0,
    currentValue: 2750.0,
    purchaseDate: new Date('2024-02-20').toISOString(),
    maturityDate: null,
    status: 'ATIVO',
    createdAt: new Date('2024-02-20').toISOString(),
    updatedAt: new Date('2024-06-01').toISOString(),
  },
  {
    id: 'inv-4',
    userId: '2',
    name: 'CDB Banco Inter',
    type: 'RENDA_FIXA',
    amount: 8000.0,
    currentValue: 8600.0,
    purchaseDate: new Date('2024-01-20').toISOString(),
    maturityDate: new Date('2025-01-20').toISOString(),
    status: 'ATIVO',
    createdAt: new Date('2024-01-20').toISOString(),
    updatedAt: new Date('2024-06-01').toISOString(),
  },
];

const db = {
  users,
  investments,

  findUserByEmail(email) {
    return users.find((u) => u.email === email) || null;
  },

  findUserById(id) {
    return users.find((u) => u.id === id) || null;
  },

  createUser({ name, email, password }) {
    const newUser = {
      id: uuidv4(),
      name,
      email,
      password: bcrypt.hashSync(password, 10),
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    return newUser;
  },

  getInvestmentsByUserId(userId) {
    return investments.filter((i) => i.userId === userId);
  },

  findInvestmentById(id, userId) {
    return investments.find((i) => i.id === id && i.userId === userId) || null;
  },

  createInvestment({ userId, name, type, amount, purchaseDate, maturityDate }) {
    const newInvestment = {
      id: uuidv4(),
      userId,
      name,
      type,
      amount,
      currentValue: amount,
      purchaseDate: purchaseDate || new Date().toISOString(),
      maturityDate: maturityDate || null,
      status: 'ATIVO',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    investments.push(newInvestment);
    return newInvestment;
  },

  updateInvestment(id, userId, fields) {
    const idx = investments.findIndex((i) => i.id === id && i.userId === userId);
    if (idx === -1) return null;
    investments[idx] = {
      ...investments[idx],
      ...fields,
      updatedAt: new Date().toISOString(),
    };
    return investments[idx];
  },

  deleteInvestment(id, userId) {
    const idx = investments.findIndex((i) => i.id === id && i.userId === userId);
    if (idx === -1) return false;
    investments.splice(idx, 1);
    return true;
  },
};

module.exports = db;
