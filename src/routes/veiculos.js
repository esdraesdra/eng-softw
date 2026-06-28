const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  const veiculos = await db.all(`
    SELECT v.*, c.nome AS cliente_nome
    FROM veiculos v
    JOIN clientes c ON c.id = v.cliente_id
    ORDER BY v.placa
  `);
  res.render('veiculos/index', { title: 'Veiculos', veiculos });
});

router.get('/novo', async (req, res) => {
  const clientes = await db.all('SELECT * FROM clientes ORDER BY nome');
  res.render('veiculos/form', { title: 'Novo Veiculo', veiculo: null, clientes });
});

router.post('/', async (req, res) => {
  const { cliente_id, placa, marca, modelo, ano } = req.body;
  await db.run('INSERT INTO veiculos (cliente_id, placa, marca, modelo, ano) VALUES (?, ?, ?, ?, ?)', [cliente_id, placa, marca, modelo, ano]);
  res.redirect('/veiculos');
});

router.get('/:id/editar', async (req, res) => {
  const veiculo = await db.get('SELECT * FROM veiculos WHERE id = ?', [req.params.id]);
  if (!veiculo) return res.redirect('/veiculos');
  const clientes = await db.all('SELECT * FROM clientes ORDER BY nome');
  res.render('veiculos/form', { title: 'Editar Veiculo', veiculo, clientes });
});

router.put('/:id', async (req, res) => {
  const { cliente_id, placa, marca, modelo, ano } = req.body;
  await db.run('UPDATE veiculos SET cliente_id = ?, placa = ?, marca = ?, modelo = ?, ano = ? WHERE id = ?', [cliente_id, placa, marca, modelo, ano, req.params.id]);
  res.redirect('/veiculos');
});

router.delete('/:id', async (req, res) => {
  await db.run('DELETE FROM veiculos WHERE id = ?', [req.params.id]);
  res.redirect('/veiculos');
});

module.exports = router;
