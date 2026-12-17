# 🚀 Vitrine da Moda LC - Sistema de Locação de Vestidos

Sistema web moderno e responsivo para gestão de locações de vestidos, integrado ao Supabase.

## 🛠️ Configuração do Supabase

Em uma instalação nova, use o [setup.sql](setup.sql) no SQL Editor do Supabase para preparar as tabelas e o Storage.

Em uma instalação existente, execute uma vez a [migração de devoluções](migrations/20261217_controle_de_devolucoes.sql) no SQL Editor para habilitar o novo controle. Até a atualização do banco, o formulário continua aceitando locações com os campos anteriores. Para incluir uma locação antiga ainda em andamento, informe o prazo na edição da locação e confirme a data em que o vestido foi entregue.

## 💻 Como Rodar Localmente

1. **Instalar dependências**:
   ```bash
   npm install
   ```

2. **Configurar variáveis de ambiente**:
   Crie um arquivo `.env` na raiz do projeto com os dados do seu projeto Supabase:
   ```env
   VITE_SUPABASE_URL=seu_url_do_supabase
   VITE_SUPABASE_ANON_KEY=sua_anon_key
   ```

3. **Subir o servidor de desenvolvimento**:
   ```bash
   npm run dev
   ```

4. **Acesse no navegador**:
   Geralmente em `http://localhost:5173`

## 🔐 Autenticação

Como o sistema utiliza Supabase Auth:
1. Vá em **Authentication** no Supabase.
2. Crie um usuário com e-mail e senha.
3. Use essas credenciais para fazer login na tela inicial do sistema.

## ☁️ Deploy no Cloudflare Pages

1. Conecte seu repositório GitHub ao **Cloudflare Pages**.
2. Configure o framework como **Vite**.
3. Adicione as variáveis de ambiente `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no painel do Cloudflare.
4. Clique em **Save and Deploy**.

---
*Desenvolvido com foco em alta performance e design premium.*
