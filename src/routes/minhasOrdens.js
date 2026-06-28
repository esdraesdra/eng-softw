const express = require('express');
const db = require('../db');

const router = express.Router();

// Area exclusiva do Mecanico: ve e atua apenas nas O.S. atribuidas a ele
router.use((req, res, next) => {
  if (res.locals.perfil !== 'mecanico') {
    return res.redirect('/clientes');
  }
  if (!res.locals.mecanicoId) {
    return res.redirect('/clientes');
  }
  next();
});

router.get('/', async (req, res) => {
  const mecanicoId = res.locals.mecanicoId;
  const ordens = await db.all(`
    SELECT os.*, o.descricao_pedido, v.placa, v.marca, v.modelo, c.nome AS cliente_nome
    FROM ordens_servico os
    JOIN orcamentos o ON o.id = os.orcamento_id
    JOIN veiculos v ON v.id = o.veiculo_id
    JOIN clientes c ON c.id = v.cliente_id
    WHERE os.mecanico_id = ?
    ORDER BY
      CASE os.status WHEN 'Em Andamento' THEN 0 WHEN 'Aberta' THEN 1 ELSE 2 END,
      os.aberta_em DESC
  `, [mecanicoId]);
  res.render('minhasOrdens/index', { title: 'Minhas Ordens de Servico', ordens });
});

router.post('/:id/iniciar', async (req, res) => {
  const os = await db.get('SELECT * FROM ordens_servico WHERE id = ? AND mecanico_id = ?', [req.params.id, res.locals.mecanicoId]);
  if (os) {
    await db.run("UPDATE ordens_servico SET status = 'Em Andamento' WHERE id = ?", [os.id]);
  }
  res.redirect('/minhas-ordens');
});

router.post('/:id/concluir', async (req, res) => {
  const { confirmacao_conclusao } = req.body;
  const os = await db.get('SELECT * FROM ordens_servico WHERE id = ? AND mecanico_id = ?', [req.params.id, res.locals.mecanicoId]);
  if (os) {
    await db.run(`
      UPDATE ordens_servico
      SET status = 'Concluida', confirmacao_conclusao = ?, concluida_em = datetime('now')
      WHERE id = ?
    `, [confirmacao_conclusao, os.id]);
  }
  res.redirect('/minhas-ordens');
});

module.exports = router;
