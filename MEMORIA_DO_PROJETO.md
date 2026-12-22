# MEMÓRIA DO PROJETO — Agenda Online + Provador de Unhas (`agenda.thaylagabriela.com.br`)

> **Arquivo de continuidade para qualquer agente de IA.**
> Última atualização: **21/12/2026**
> Dossiê completo do ecossistema inteiro também salvo em: `C:\Users\MATAPOMBO\Desktop\MAGIA_DAS_UNHAS\MEMORIA_DO_PROJETO.md`

---

## 1. Papel deste App no Ecossistema Thayla Gabriela

Este app é o **Produto Estrela (R\$ 97,00 — Checkout Kiwify `https://pay.kiwify.com.br/SlJG0RH`)** vendido como Upsell após o curso *Método Esmaltação em Gel 30 Dias (R\$ 27)* e também como produto principal para manicures e nail designers.

- **Grande diferencial real validado:** A reserva com **sinal de 33% no Pix** acabou com **99% das faltas** no estúdio real da Thayla (`Magia das Unhas`, Buritis-RO). Se a cliente falta ou desmarca fora do prazo configurado pelo salão, perde a taxa de 33%.
- **Multi-Salão Automático (SaaS):**
  - Raiz `/` → mantém o salão da Thayla no Google Sheets (`config.js`).
  - `/criar.html` → qualquer compradora cria seu próprio salão em 30 segundos (salvo no Supabase `agenda-thayla`, tabela via RPC `agenda_rpc`), escolhendo % de sinal Pix (33%, 25%, 50%, 0%) e janela de cancelamento (6h, 12h, 24h, 48h).
  - `/salao.html` → painel profissional da manicure com **Agenda**, **Clientes (CRM com alerta de retorno 21–45 dias + WhatsApp em 1 clique)**, **Divulgar & QR (link da bio + plaquinha de mesa imprimível)** e **Configurações**.

---

## 2. Infraestrutura & Regras de Segurança

- **GitHub:** `MATAPOMB0/monte-sua-unha` (GitHub Pages: `https://matapomb0.github.io/monte-sua-unha/`).
- **Supabase:** `agenda-thayla` (`https://quyrxtjqcgiufzrvssbg.supabase.co`, anon key já em `config.js`, schema em `servidor-supabase\01_SCHEMA_MULTI_SALAO.sql`). **NÃO mexer** no projeto `buritis-contrata` da mesma conta.
- **Netlify (bloqueio temporário em 21/12/2026):** site ID `607fab30-a7b6-435a-bec7-9f7e2c090e1e` (`hilarious-cuchufli-9397a7.netlify.app` → `agenda.thaylagabriela.com.br`) retornou `JSONHTTPError: Forbidden` no CLI após muitos deploys no mesmo dia. Se persistir, apontar o CNAME `agenda` no Registro.br para **GitHub Pages ou Cloudflare Pages** (100% grátis, sem limite de deploy).
- **NUNCA commitar no GitHub/deploy público:** `WhatsApp Image 2026-12-02...jpeg` nem `servidor-google\Codigo.gs` (já listados no `.gitignore`).

---

## 3. Identidade Visual & Melhorias Implementadas (`v23`)

- **Paleta Seda Nude & Terracota Rosé:** `#FFFDFB`, `#FBF5EF`, `#F6E9E2`, `#E9D6C8`, tinta `#2B1F1B`, acento `#B86B5E` / `#9B5246`. Sem blocos pretos/escuros pesados, sem emojis amadores.
- **Fotorrealismo das Unhas & Zoom Macro 3D (`v26`):**
  - `insp\hero_unha.jpg` + `insp\01_francesinha.jpg` até `insp\08_cateye.jpg` → fotos reais de alta definição do estúdio da Thayla na Home e nos 8 cards de inspiração (clicar em qualquer card abre o provador interativo já carregado com aquele estilo).
  - **Cards de opção com close real no dedo (`miniUnha`):** *Formato*, *Comprimento*, *Acabamento* e *Decoração* não usam mais unhas flutuando soltas — cada botão renderiza um close real no dedo médio da mão/tom de pele escolhido pela cliente.
  - **Zoom Macro Nítido por `viewBox` (`1×`, `2×`, `3× Close`) + Efeito `3D`:** sem borrão de CSS `scale`; `2×` enquadra as pontas dos dedos, `3× Close` foca direto na unha (e clicar em *Polegar / Indicador / Médio / Anelar / Mínimo* leva a câmera macro direto para aquele dedo), com arraste para navegar e inclinação `3D` com reflexo em movimento.
  - **Shader limpo e encaixe macro na cutícula (`app.js`):** sombra C-curve casada com a cor do esmalte (cores claras como amarelo manteiga/nude não ficam mais amarronzadas), reflexo duplo de ring-light em vidro molhado, máscara selada na cutícula (`stroke-width` + sombra anatômica seguindo `plate.d`, sem arco falso nem brecha rosa no zoom 3×) e perspectiva 3/4 do polegar sem degrau nas 5 mãos.
  - `.previa-box` convertido do antigo fundo escuro para palco luminoso **Seda Nude**.
  - Sempre lembrar de incrementar o `?v=XX` em `index.html`, `salao.html`, `criar.html` e `VERSAO` em `sw.js` após alterações de JS/CSS.

---

## 4. Próximos Passos Possíveis neste App
1. **Publicar versão `v23` em `agenda.thaylagabriela.com.br`** (via Netlify após liberar cota ou migrando CNAME para GitHub Pages / Cloudflare Pages).
2. **Testar fluxo completo de uma compradora real:** `/criar.html` → criar salão de teste no Supabase → abrir link do salão → testar Provador + reserva Pix 33% → conferir no `/salao.html` (abas Agenda, Clientes CRM e Divulgar & QR).
3. **Se o usuário quiser evoluir ainda mais o Provador:** adicionar fotos de mãos extras em ângulo editorial ou permitir que cada salão suba fotos do próprio portfólio na seção "Inspirações" direto pelo painel `salao.html`.
