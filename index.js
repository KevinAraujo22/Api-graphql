const { ApolloServer } = require('apollo-server');
const typeDefs = require('./src/schema');
const resolvers = require('./src/resolvers');
const { getUser } = require('./src/auth');

const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: ({ req }) => {
    const user = getUser(req);
    return { user };
  },
  formatError: (error) => {
    // Oculta detalhes internos em produção
    console.error('[GraphQL Error]', error.message);
    return {
      message: error.message,
      locations: error.locations,
      path: error.path,
    };
  },
  introspection: true,
  playground: true,
});

const PORT = process.env.PORT || 4000;

server.listen({ port: PORT }).then(({ url }) => {
  console.log(`\n🚀 API GraphQL de Investimentos rodando em ${url}`);
  console.log(`📊 GraphQL Playground disponível em ${url}\n`);
  console.log('Usuários de teste:');
  console.log('  - joao@example.com / senha123');
  console.log('  - maria@example.com / senha456\n');
});
