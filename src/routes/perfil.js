const express = require('express');

const router = express.Router();

// Troca de perfil (Administrador / Mecanico) - prototipo sem autenticacao real
router.post('/', (req, res) => {
  const { perfil, mecanico_id } = req.body;

  res.cookie('perfil', perfil === 'mecanico' ? 'mecanico' : 'administrador', {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 30
  });

  if (perfil === 'mecanico' && mecanico_id) {
    res.cookie('mecanico_id', mecanico_id, { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 * 30 });
  } else {
    res.clearCookie('mecanico_id');
  }

  if (perfil === 'mecanico') {
    return res.redirect('/minhas-ordens');
  }
  res.redirect('/clientes');
});

module.exports = router;
