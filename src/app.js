const express = require('express');
require('express-async-errors');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const methodOverride = require('method-override');
const cookieParser = require('cookie-parser');

const db = require('./db');
const icon = require('./utils/icons');

const clientesRouter = require('./routes/clientes');
const veiculosRouter = require('./routes/veiculos');
const orcamentosRouter = require('./routes/orcamentos');
const ordensRouter = require('./routes/ordens');
const faturamentoRouter = require('./routes/faturamento');
const perfilRouter = require('./routes/perfil');
const minhasOrdensRouter = require('./routes/minhasOrdens');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'partials/layout');

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Garante que o schema existe antes de qualquer query (1x por cold start no Vercel, 1x por boot localmente)
app.use(async (req, res, next) => {
  try {
    await db.ensureSchema();
    next();
  } catch (err) {
    next(err);
  }
});

// Perfil ativo (Administrador / Mecanico) - prototipo sem autenticacao real, baseado em cookie.
// perfilDefinido indica se o usuario ja passou pela tela de selecao nesta sessao de cookies.
app.use(async (req, res, next) => {
  res.locals.currentPath = req.path;
  res.locals.icon = icon;

  const perfilDefinido = typeof req.cookies.perfil === 'string';
  const perfil = req.cookies.perfil === 'mecanico' ? 'mecanico' : 'administrador';
  const mecanicoId = req.cookies.mecanico_id ? Number(req.cookies.mecanico_id) : null;

  res.locals.perfilDefinido = perfilDefinido;
  res.locals.perfil = perfil;
  res.locals.mecanicoId = perfil === 'mecanico' ? mecanicoId : null;

  try {
    res.locals.mecanicos = await db.all('SELECT * FROM mecanicos ORDER BY nome');
  } catch (err) {
    return next(err);
  }

  res.locals.mecanicoAtual = res.locals.mecanicoId
    ? res.locals.mecanicos.find(m => m.id === res.locals.mecanicoId)
    : null;

  next();
});

const ROTAS_LIVRES = ['/selecionar-perfil', '/perfil'];

// Exige que o usuario passe pela tela de selecao de perfil antes de acessar qualquer modulo
app.use((req, res, next) => {
  const isRotaLivre = ROTAS_LIVRES.some(rota => req.path === rota || req.path.startsWith(rota + '/'));
  if (isRotaLivre) return next();

  if (!res.locals.perfilDefinido) {
    return res.redirect('/selecionar-perfil');
  }

  // Perfil Mecanico definido mas sem mecanico escolhido: volta para a selecao
  if (res.locals.perfil === 'mecanico' && !res.locals.mecanicoId) {
    return res.redirect('/selecionar-perfil');
  }

  next();
});

// Bloqueia acesso administrativo direto por URL quando o perfil ativo e Mecanico
function somenteAdministrador(req, res, next) {
  if (res.locals.perfil === 'mecanico') {
    return res.redirect('/minhas-ordens');
  }
  next();
}

app.use('/perfil', perfilRouter);

app.get('/selecionar-perfil', (req, res) => {
  res.render('perfil/selecionar', {
    title: 'Selecionar Perfil',
    layout: false
  });
});

app.use('/minhas-ordens', minhasOrdensRouter);

app.get('/', (req, res) => {
  res.redirect(res.locals.perfil === 'mecanico' ? '/minhas-ordens' : '/clientes');
});

app.use('/clientes', somenteAdministrador, clientesRouter);
app.use('/veiculos', somenteAdministrador, veiculosRouter);
app.use('/orcamentos', somenteAdministrador, orcamentosRouter);
app.use('/ordens-servico', somenteAdministrador, ordensRouter);
app.use('/faturamento', somenteAdministrador, faturamentoRouter);

app.use((req, res) => {
  res.status(404).render('partials/404', { title: 'Pagina nao encontrada' });
});

// Captura qualquer erro (incluindo rejeicoes de promises async, via express-async-errors)
// para nunca derrubar o processo - essencial em serverless (Vercel reaproveita a instancia).
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Erro interno. Tente novamente.');
});

module.exports = app;
