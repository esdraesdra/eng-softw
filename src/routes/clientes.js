const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  const clientes = await db.all('SELECT * FROM clientes ORDER BY nome');
  res.render('clientes/index', { title: 'Clientes', clientes });
});

router.get('/novo', (req, res) => {
  res.render('clientes/form', { title: 'Novo Cliente', cliente: null });
});

router.post('/', async (req, res) => {
  const { nome, telefone, email } = req.body;
  await db.run('INSERT INTO clientes (nome, telefone, email) VALUES (?, ?, ?)', [nome, telefone, email]);
  res.redirect('/clientes');
});

router.get('/:id/editar', async (req, res) => {
  const cliente = await db.get('SELECT * FROM clientes WHERE id = ?', [req.params.id]);
  if (!cliente) return res.redirect('/clientes');
  res.render('clientes/form', { title: 'Editar Cliente', cliente });
});

router.put('/:id', async (req, res) => {
  const { nome, telefone, email } = req.body;
  await db.run('UPDATE clientes SET nome = ?, telefone = ?, email = ? WHERE id = ?', [nome, telefone, email, req.params.id]);
  res.redirect('/clientes');
});

router.delete('/:id', async (req, res) => {
  await db.run('DELETE FROM clientes WHERE id = ?', [req.params.id]);
  res.redirect('/clientes');
});

module.exports = router;
