# CenterMaq

Aplicação web desenvolvida para o Projeto Integrador de Extensão II (PIE II) — controle de doadores e registro de doações da CenterMaq (Centermaq Comércio de Máquinas e Papéis Ltda).

## Como rodar o projeto

### 1. Clonar o repositório e instalar as dependências

```bash
git clone https://github.com/lucasvnogueiraa/Center-Maq.git && cd Center-Maq
vp install
```

### 2. Configurar o banco de dados (MySQL)

Execute os scripts `database/schema.sql` (criação do banco `centermaq_ong` e das tabelas) e `database/seed.sql` (carga dos dados iniciais e usuário de demonstração), nessa ordem:

* **Via MySQL Workbench:** abra cada arquivo (`File > Open SQL Script...`) e execute-os (`Execute` / ícone de raio).
* **Via terminal do MySQL** (na pasta raiz do projeto):
  ```sql
  SOURCE database/schema.sql;
  SOURCE database/seed.sql;
  ```

### 3. Configurar as variáveis de ambiente

Copie o arquivo `.env.example` para `.env` e preencha as variáveis de conexão e autenticação (`DB_PASSWORD`, `JWT_SECRET` e, se necessário, `DB_USER`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `PORT` e `JWT_EXPIRES_IN`).

### 4. Iniciar a API e o frontend

Abra dois terminais na pasta raiz do projeto:

* **Terminal 1 (API):**
  ```bash
  vp run api
  ```
* **Terminal 2 (Frontend):**
  ```bash
  vp dev
  ```

Acesse no navegador: `http://localhost:5173`

## Usuário de demonstração

* **E-mail:** `operador.centermaq@exemplo.com`
* **Senha:** `CenterMaq@2026`

## Funcionalidades implementadas e pendências

| Funciona | Pendente (Melhorias prioritárias) |
| :--- | :--- |
| Login com usuário de demonstração (`bcryptjs` + JWT) e botão Sair | Edição e exclusão de doações já registradas |
| Cadastro, listagem, edição e exclusão de doadores | Tratamento visual mais claro quando o token de sessão expira (`JWT_EXPIRES_IN`) |
| Registro e listagem de doações com múltiplos itens e quantidades | Relatórios e filtros por período, categoria ou doador |
| Proteção das rotas da API (retorno `401` quando não há token válido) | Ajustes de responsividade na visualização de tabelas em telas menores |