const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  const faturas = await db.all(`
    SELECT f.*, os.id AS os_id, v.placa, c.nome AS cliente_nome
    FROM faturas f
    JOIN ordens_servico os ON os.id = f.ordem_servico_id
    JOIN orcamentos o ON o.id = os.orcamento_id
    JOIN veiculos v ON v.id = o.veiculo_id
    JOIN clientes c ON c.id = v.cliente_id
    ORDER BY f.emitida_em DESC
  `);

  const totalFaturado = faturas.reduce((sum, f) => sum + f.valor_total, 0);
  const totalPago = faturas.filter(f => f.pago).reduce((sum, f) => sum + f.valor_total, 0);

  res.render('faturamento/index', {
    title: 'Faturamento',
    faturas,
    totalFaturado,
    totalPago,
    totalPendente: totalFaturado - totalPago
  });
});

router.get('/novo', async (req, res) => {
  const ordemId = req.query.ordem_id;
  const ordens = await db.all(`
    SELECT os.*, o.valor_estimado, v.placa, c.nome AS cliente_nome
    FROM ordens_servico os
    JOIN orcamentos o ON o.id = os.orcamento_id
    JOIN veiculos v ON v.id = o.veiculo_id
    JOIN clientes c ON c.id = v.cliente_id
    WHERE os.status = 'Concluida'
      AND os.id NOT IN (SELECT ordem_servico_id FROM faturas)
    ORDER BY os.concluida_em DESC
  `);
  res.render('faturamento/form', { title: 'Gerar Fatura', ordens, ordemId });
});

router.post('/', async (req, res) => {
  const { ordem_servico_id, valor_total, forma_pagamento } = req.body;
  await db.run('INSERT INTO faturas (ordem_servico_id, valor_total, forma_pagamento) VALUES (?, ?, ?)', [ordem_servico_id, valor_total, forma_pagamento]);
  res.redirect('/faturamento');
});

router.post('/:id/pagar', async (req, res) => {
  await db.run('UPDATE faturas SET pago = 1 WHERE id = ?', [req.params.id]);
  res.redirect('/faturamento');
});

module.exports = router;
