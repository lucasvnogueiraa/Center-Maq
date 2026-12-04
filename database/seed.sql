SET NAMES utf8mb4;
USE centermaq_ong;

INSERT INTO usuario (nome, email, senha_hash) VALUES
('Operador Teste', 'operador.centermaq@exemplo.com', '$2b$10$q06HyXa2yiEwskbUXPjYiO5H4zlH3TKjtBojUGFAttZbDx.X/qicm');

INSERT INTO categoria (nome) VALUES
('Computadores'),
('Impressoras e Scanners'),
('Periféricos e Monitores'),
('Peças para Recondicionamento');

INSERT INTO item (id_categoria, nome, unidade) VALUES
(1, 'Desktop Completo (CPU)', 'unidade'),
(1, 'Notebook Usado', 'unidade'),
(2, 'Impressora Multifuncional Laser', 'unidade'),
(2, 'Impressora Tanque de Tinta', 'unidade'),
(3, 'Monitor LED 19"', 'unidade'),
(3, 'Kit Teclado e Mouse USB', 'kit'),
(4, 'Memória RAM DDR4 8GB', 'pente'),
(4, 'SSD SATA 240GB', 'unidade'),
(4, 'Fonte ATX 500W', 'unidade');

INSERT INTO doador (nome, email, telefone) VALUES
('Escritório Contábil Horizonte', 'contato@horizonte.exemplo.com', '(14) 3433-1000'),
('Ana Souza', 'ana.souza@exemplo.com', '(14) 98888-1001'),
('Carlos Lima', NULL, '(14) 97777-1002'),
('Escola Técnica Estadual', 'secretaria@etec.exemplo.com', NULL);

INSERT INTO doacao (id_doador, data_doacao, observacao) VALUES
(1, '2026-10-05', 'Renovação do parque de informática do escritório'),
(2, '2026-10-12', 'Equipamentos revisados para laboratório'),
(4, '2026-10-18', 'Lote de peças para recondicionamento');

INSERT INTO doacao_item (id_doacao, id_item, quantidade) VALUES
(1, 1, 3),
(1, 5, 3),
(1, 6, 3),
(2, 2, 2),
(2, 3, 1),
(3, 7, 6),
(3, 8, 4);