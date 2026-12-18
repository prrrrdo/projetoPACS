const express = require('express');
const pool = require('./src/config/database');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const path = require('path');

const authRoutes = require('./src/modules/auth/auth.routes');
const authController = require('./src/modules/auth/auth.controller');
const demandsRoutes = require('./src/modules/demands/demands.routes');
const osRoutes = require('./src/modules/os/os.routes');
const contratosRoutes = require('./src/modules/contratos/contratos.routes');
const almoxarifadoRoutes = require('./src/modules/almoxarifado/almoxarifado.routes');

const { validarOrigem } = require('./src/middlewares/validarOrigem');
const { autenticar } = require('./src/middlewares/autenticar');
const { autenticarPagina } = require('./src/middlewares/autenticarPagina');
const { permitirPagina } = require('./src/middlewares/permitirPagina');
const { tratarErros } = require('./src/middlewares/tratarErros');

const app = express();
const PORT = Number(process.env.PORT || 3000);

const isProduction = process.env.NODE_ENV === 'production';


if (!process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET não definida no arquivo .env');
}
if (isProduction) app.set('trust proxy', 1);

// Impede o armazenamento em cache das respostas da API.
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

app.use(express.json({ limit: '1mb' }));

app.use(session({
  store: new PgSession({
    pool,
    tableName: 'user_sessions',
    createTableIfMissing: true,
  }),
  name: 'pacs.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000,
  },
}));

// Disponibiliza somente os arquivos públicos do frontend.
app.use(express.static(path.join(__dirname, 'public')));

// Página inicial
app.get('/', (req, res) => {
  res.redirect('/login.html');
});

// Login: acesso público
app.get('/login.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'src', 'views', 'login.html'));
});

// Painel da manutenção
app.get(
  '/manutencao.html',
  autenticarPagina,
  permitirPagina('manutencao', 'administrador'),
  (req, res) => {
      res.sendFile(path.join(__dirname, 'src', 'views', 'manutencao.html'));
  }
);

// Painel de contratos
app.get(
  '/contratos.html',
  autenticarPagina,
  permitirPagina('manutencao', 'administrador'),
  (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'views', 'contratos.html'));
  }
);

// Painel do almoxarifado
app.get(
  '/almoxarifado.html',
  autenticarPagina,
  permitirPagina('administrador', 'manutencao', 'almoxarife'),
  (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'views', 'almoxarifado.html'));
  }
);

// Painel do requisitante
app.get(
  '/requisitante.html',
  autenticarPagina,
  permitirPagina('requisitante'),
  (req, res) => {
      res.sendFile(path.join(__dirname, 'src', 'views', 'requisitante.html'));
  }
);

// Detalhes da demanda
app.get(
  '/detalhes-demanda.html',
  autenticarPagina,
  permitirPagina('manutencao', 'administrador'),
  (req, res) => {
      res.sendFile(path.join(__dirname, 'src', 'views', 'detalhes-demanda.html'));
  }
);

// Detalhes da ordem de serviço
app.get(
  '/detalhes-os.html',
  autenticarPagina,
  permitirPagina('manutencao', 'administrador'),
  (req, res) => {
      res.sendFile(path.join(__dirname, 'src', 'views', 'detalhes-os.html'));
  }
);

// Rotas públicas de autenticação
app.use('/api', authRoutes);

// Todas as demais rotas /api exigem sessão válida.
app.use('/api', autenticar);
app.use('/api', validarOrigem);

// Dados do usuário autenticado
app.get('/api/me', authController.me);

// Módulo de demandas
app.use('/api/demands', demandsRoutes);

// Módulo de ordens de serviço
app.use('/api', osRoutes);

// Módulo de contratos
app.use('/api/contratos', contratosRoutes);

// Módulo de almoxarifados
app.use('/api/almoxarifado', almoxarifadoRoutes);

// Tratamento global de erros
app.use(tratarErros);

app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));