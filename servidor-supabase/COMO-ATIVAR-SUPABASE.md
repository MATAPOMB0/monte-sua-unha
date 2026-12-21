# Como Ligar o Multi-Salão Automático no seu Supabase (2 minutos)

Com isso ligado, **qualquer aluna que comprar por R$ 97** entra em `criar.html`, digita os dados do salão dela e **em 30 segundos recebe o link próprio + Painel Ao Vivo**, sem mexer em código nem em Planilha Google!

## Passo 1 — Rodar o SQL no Supabase (30 segundos)
1. Entre no seu projeto em **supabase.com/dashboard**.
2. No menu esquerdo, clique em **SQL Editor** → **New query**.
3. Copie TODO o conteúdo do arquivo **`01_SCHEMA_MULTI_SALAO.sql`** (nesta mesma pasta), cole lá e clique em **Run**.
4. Deve aparecer `Success. No rows returned`.

## Passo 2 — Colar as 2 chaves no `config.js` (30 segundos)
1. No Supabase, vá em **Project Settings (engrenagem) → API**.
2. Copie:
   - **Project URL** (ex.: `https://abcdefgh.supabase.co`)
   - **anon / public key** (chave pública)
3. Abra `config.js` e cole em `window.MULTI_SALAO`:
   ```js
   window.MULTI_SALAO = {
     supabaseUrl: "https://SEU-PROJETO.supabase.co",
     supabaseAnonKey: "SUA-ANON-KEY-AQUI"
   };
   ```
4. Dê `git push` e pronto!

## Como funciona depois de ligado
- **Link raiz (`/`):** continua carregando a agenda da Thayla normalmente (nada quebra!).
- **Página de criação para alunas (`/criar.html`):** você coloca esse link na Área de Membros do 5º produto na Kiwify (`Agenda Online + Provador de Unhas com Reserva Pix`).
- **Cada aluna cria seu próprio endereço:**
  - Clientes agendam em: `.../monte-sua-unha/?salao=studio-maria`
  - Dona do salão acompanha Ao Vivo em: `.../monte-sua-unha/salao.html?salao=studio-maria`
  - **Segurança:** cada salão tem senha própria criptografada (`pgcrypto/bcrypt`) e isolamento total — nenhuma manicure vê clientes nem dados de outra!
