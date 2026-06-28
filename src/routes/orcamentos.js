const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  const orcamentos = await db.all(`
    SELECT o.*, v.placa, v.marca, v.modelo, c.nome AS cliente_nome
    FROM orcamentos o
    JOIN veiculos v ON v.id = o.veiculo_id
    JOIN clientes c ON c.id = v.cliente_id
    ORDER BY o.criado_em DESC
  `);
  res.render('orcamentos/index', { title: 'Orcamentos', orcamentos });
});

router.get('/novo', async (req, res) => {
  const veiculos = await db.all(`
    SELECT v.*, c.nome AS cliente_nome
    FROM veiculos v JOIN clientes c ON c.id = v.cliente_id
    ORDER BY v.placa
  `);
  res.render('orcamentos/form', { title: 'Novo Orcamento', veiculos });
});

router.post('/', async (req, res) => {
  const { veiculo_id, descricao_pedido, valor_estimado } = req.body;
  await db.run('INSERT INTO orcamentos (veiculo_id, descricao_pedido, valor_estimado) VALUES (?, ?, ?)', [veiculo_id, descricao_pedido, valor_estimado]);
  res.redirect('/orcamentos');
});

router.post('/:id/aprovar', async (req, res) => {
  await db.run("UPDATE orcamentos SET status = 'Aprovado' WHERE id = ?", [req.params.id]);
  res.redirect('/orcamentos');
});

router.post('/:id/rejeitar', async (req, res) => {
  await db.run("UPDATE orcamentos SET status = 'Rejeitado' WHERE id = ?", [req.params.id]);
  res.redirect('/orcamentos');
});

router.delete('/:id', async (req, res) => {
  await db.run('DELETE FROM orcamentos WHERE id = ?', [req.params.id]);
  res.redirect('/orcamentos');
});

module.exports = router;
