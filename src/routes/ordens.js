const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  const ordens = await db.all(`
    SELECT os.*, o.descricao_pedido, o.valor_estimado, v.placa, c.nome AS cliente_nome, m.nome AS mecanico_nome
    FROM ordens_servico os
    JOIN orcamentos o ON o.id = os.orcamento_id
    JOIN veiculos v ON v.id = o.veiculo_id
    JOIN clientes c ON c.id = v.cliente_id
    LEFT JOIN mecanicos m ON m.id = os.mecanico_id
    ORDER BY os.aberta_em DESC
  `);
  res.render('ordens/index', { title: 'Ordens de Servico', ordens });
});

router.get('/novo', async (req, res) => {
  const orcamentoId = req.query.orcamento_id;
  const orcamentos = await db.all(`
    SELECT o.*, v.placa, c.nome AS cliente_nome
    FROM orcamentos o
    JOIN veiculos v ON v.id = o.veiculo_id
    JOIN clientes c ON c.id = v.cliente_id
    WHERE o.status = 'Aprovado'
      AND o.id NOT IN (SELECT orcamento_id FROM ordens_servico)
    ORDER BY o.criado_em DESC
  `);
  const mecanicos = await db.all('SELECT * FROM mecanicos ORDER BY nome');
  res.render('ordens/form', { title: 'Nova Ordem de Servico', orcamentos, mecanicos, orcamentoId });
});

router.post('/', async (req, res) => {
  const { orcamento_id, mecanico_id, instrucoes_trabalho } = req.body;
  await db.run('INSERT INTO ordens_servico (orcamento_id, mecanico_id, instrucoes_trabalho) VALUES (?, ?, ?)', [orcamento_id, mecanico_id || null, instrucoes_trabalho]);
  res.redirect('/ordens-servico');
});

router.post('/:id/iniciar', async (req, res) => {
  await db.run("UPDATE ordens_servico SET status = 'Em Andamento' WHERE id = ?", [req.params.id]);
  res.redirect('/ordens-servico');
});

router.post('/:id/concluir', async (req, res) => {
  const { confirmacao_conclusao } = req.body;
  await db.run(`
    UPDATE ordens_servico
    SET status = 'Concluida', confirmacao_conclusao = ?, concluida_em = datetime('now')
    WHERE id = ?
  `, [confirmacao_conclusao, req.params.id]);
  res.redirect('/ordens-servico');
});

router.delete('/:id', async (req, res) => {
  await db.run('DELETE FROM ordens_servico WHERE id = ?', [req.params.id]);
  res.redirect('/ordens-servico');
});

module.exports = router;
