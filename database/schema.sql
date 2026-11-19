SET NAMES utf8mb4;
DROP DATABASE IF EXISTS centermaq_ong;
CREATE DATABASE centermaq_ong CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE centermaq_ong;

-- 1. Tabela de Doadores (LGPD: apenas dados essenciais de contato)
CREATE TABLE doador (
    id_doador INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    tipo_pessoa VARCHAR(2) NOT NULL DEFAULT 'PF' CHECK (tipo_pessoa IN ('PF', 'PJ')),
    data_cadastro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabela de Categorias de Equipamentos
CREATE TABLE categoria (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(80) NOT NULL UNIQUE,
    descricao VARCHAR(255)
);

-- 3. Tabela de Equipamentos Doados
CREATE TABLE equipamento (
    id_equipamento INT AUTO_INCREMENT PRIMARY KEY,
    codigo_patrimonio VARCHAR(30) NOT NULL UNIQUE,
    descricao VARCHAR(150) NOT NULL,
    marca_modelo VARCHAR(100),
    estado_conservacao VARCHAR(20) NOT NULL DEFAULT 'bom' CHECK (estado_conservacao IN ('novo', 'bom', 'regular', 'sucata')),
    status_equipamento VARCHAR(20) NOT NULL DEFAULT 'triagem' CHECK (status_equipamento IN ('triagem', 'em_manutencao', 'disponivel', 'entregue')),
    data_entrada DATE NOT NULL,
    id_doador INT NOT NULL,
    id_categoria INT NOT NULL,
    FOREIGN KEY (id_doador) REFERENCES doador (id_doador),
    FOREIGN KEY (id_categoria) REFERENCES categoria (id_categoria)
);

-- 4. Tabela de Manutenções / Recondicionamento Técnico
CREATE TABLE manutencao (
    id_manutencao INT AUTO_INCREMENT PRIMARY KEY,
    id_equipamento INT NOT NULL,
    servico_realizado VARCHAR(255) NOT NULL,
    custo_pecas DECIMAL(10, 2) NOT NULL DEFAULT 0.00 CHECK (custo_pecas >= 0),
    data_manutencao DATE NOT NULL,
    FOREIGN KEY (id_equipamento) REFERENCES equipamento (id_equipamento) ON DELETE CASCADE
);

-- 5. Tabela de Beneficiários (Escolas, Projetos Sociais ou Alunos)
CREATE TABLE beneficiario (
    id_beneficiario INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(100) UNIQUE,
    telefone VARCHAR(20) NOT NULL,
    tipo_beneficiario VARCHAR(30) NOT NULL CHECK (tipo_beneficiario IN ('escola_publica', 'projeto_social', 'estudante')),
    data_cadastro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. Tabela de Entregas (Saída dos equipamentos recondicionados)
CREATE TABLE entrega (
    id_entrega INT AUTO_INCREMENT PRIMARY KEY,
    id_beneficiario INT NOT NULL,
    data_entrega DATE NOT NULL,
    observacao VARCHAR(255),
    FOREIGN KEY (id_beneficiario) REFERENCES beneficiario (id_beneficiario)
);

-- 7. Tabela Associativa N:N (Uma entrega pode conter vários equipamentos)
CREATE TABLE entrega_equipamento (
    id_entrega INT NOT NULL,
    id_equipamento INT NOT NULL,
    quantidade INT NOT NULL DEFAULT 1 CHECK (quantidade > 0),
    PRIMARY KEY (id_entrega, id_equipamento),
    FOREIGN KEY (id_entrega) REFERENCES entrega (id_entrega) ON DELETE CASCADE,
    FOREIGN KEY (id_equipamento) REFERENCES equipamento (id_equipamento)
);