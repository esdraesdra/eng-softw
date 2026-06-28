const db = require('./index');

async function seed() {
  await db.ensureSchema();

  const { count } = await db.get('SELECT COUNT(*) AS count FROM clientes');

  if (Number(count) === 0) {
    const c1 = await db.run('INSERT INTO clientes (nome, telefone, email) VALUES (?, ?, ?)', ['Joao Silva', '(47) 99999-1111', 'joao@email.com']);
    const c2 = await db.run('INSERT INTO clientes (nome, telefone, email) VALUES (?, ?, ?)', ['Maria Souza', '(47) 99999-2222', 'maria@email.com']);

    await db.run('INSERT INTO veiculos (cliente_id, placa, marca, modelo, ano) VALUES (?, ?, ?, ?, ?)', [c1.lastInsertRowid, 'ABC1D23', 'Volkswagen', 'Gol', '2018']);
    await db.run('INSERT INTO veiculos (cliente_id, placa, marca, modelo, ano) VALUES (?, ?, ?, ?, ?)', [c2.lastInsertRowid, 'XYZ9E87', 'Fiat', 'Argo', '2021']);

    await db.run('INSERT INTO mecanicos (nome, especialidade) VALUES (?, ?)', ['Carlos Pereira', 'Motor']);
    await db.run('INSERT INTO mecanicos (nome, especialidade) VALUES (?, ?)', ['Ana Lima', 'Suspensao e Freios']);

    console.log('Dados iniciais (seed) inseridos com sucesso.');
  } else {
    console.log('Banco ja possui dados, seed nao executado.');
  }
}

seed()
  .then(() => process.exit(0))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
