const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'investimentos-secret-key-2024';
const JWT_EXPIRES_IN = '24h';

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

function getUser(req) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return null;
  return verifyToken(token);
}

function requireAuth(context) {
  if (!context.user) {
    throw new Error('Não autenticado. Faça login para continuar.');
  }
}

module.exports = { generateToken, verifyToken, getUser, requireAuth };
