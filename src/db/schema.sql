-- Schema do banco de dados do ERP de Oficina
-- Reflete os data stores D1 (Cadastro Clientes/Veiculos) e D2 (Ordens de Servico) dos DFDs

CREATE TABLE IF NOT EXISTS clientes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  telefone TEXT,
  email TEXT,
  criado_em TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS veiculos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cliente_id INTEGER NOT NULL,
  placa TEXT NOT NULL,
  marca TEXT,
  modelo TEXT,
  ano TEXT,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

CREATE TABLE IF NOT EXISTS mecanicos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  especialidade TEXT
);

-- Orcamento criado a partir do "Pedido de Servico" do cliente (processo Administrar Orcamentos)
CREATE TABLE IF NOT EXISTS orcamentos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  veiculo_id INTEGER NOT NULL,
  descricao_pedido TEXT NOT NULL,
  valor_estimado REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pendente', -- Pendente | Aprovado | Rejeitado
  criado_em TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (veiculo_id) REFERENCES veiculos(id)
);

-- D2 - Ordens de Servico: criada somente quando o orcamento e aprovado
CREATE TABLE IF NOT EXISTS ordens_servico (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  orcamento_id INTEGER NOT NULL,
  mecanico_id INTEGER,
  instrucoes_trabalho TEXT,
  status TEXT NOT NULL DEFAULT 'Aberta', -- Aberta | Em Andamento | Concluida
  confirmacao_conclusao TEXT,
  aberta_em TEXT DEFAULT (datetime('now')),
  concluida_em TEXT,
  FOREIGN KEY (orcamento_id) REFERENCES orcamentos(id),
  FOREIGN KEY (mecanico_id) REFERENCES mecanicos(id)
);

-- Faturamento gerado a partir de O.S. concluida (processo Administrar Faturamento)
CREATE TABLE IF NOT EXISTS faturas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ordem_servico_id INTEGER NOT NULL UNIQUE,
  valor_total REAL NOT NULL,
  forma_pagamento TEXT,
  pago INTEGER NOT NULL DEFAULT 0,
  emitida_em TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (ordem_servico_id) REFERENCES ordens_servico(id)
);
