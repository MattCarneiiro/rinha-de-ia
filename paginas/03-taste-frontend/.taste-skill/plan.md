# Plano (tasteskill 2.5, passo 3) · 03-taste-frontend

1. **Kind:** software (page type software, site-kind software). Portfólio + blog de um dev sobre IA no
   desenvolvimento; IA e ferramentas de dev contam como software. O "produto" são os projetos e os artigos.
   Ação principal: **Mandar um e-mail** (vaga, freela, conversa). Material real: `getProjetos('pt')`,
   `getArtigos('pt')`, `site.ts`, `ui.ts` (tudo ainda com placeholders entre colchetes: é o conteúdo real do site hoje).
2. **Deal:** hero `centred` (deal.mjs) · paleta dealt `blue-black-cornflower` trocada pelas cores do próprio
   cliente via `start.mjs brand` (gosma #b6ff3b sobre #0f1218 / #356b00 sobre #f3f0e7; é a identidade do
   laboratório e o regulamento manda manter) · tipo dealt `chivo` trocado pelas fontes do cliente
   (Bricolage 800, IBM Plex Sans, JetBrains Mono; locais, sem rede) · nav `nav-mega` -> **nav-centre**
   (re-deal: o site tem 3 páginas, não 6 a 12; `nav-cards` pede fotografias que não existem) ·
   footer `footer-dark` · close `close-type` · rhythm `space` · buttons `solid` · mark `dots` -> o
   logotipo do cliente (MattCarneiiro + ponto gosma) · ground `sage` (= gosma-soft do cliente) ·
   effect `grain-gradient` no frame do hero (effects.mjs, quiet, sem padrões porque segura UI) ·
   moment `letters-assemble` (moments.mjs, statement) · hero moment `liquid-type` descartado
   (o hero `centred` só lista `cursor-spotlight`) · CSS grounds (pick.mjs): statement `bg-dusk`,
   sobre `bg-dots`.

Voice: conversacional (copy-registers 12) na voz do próprio cliente (ui.ts), primeira pessoa;
  empresta do 2 (técnico-seco) nomes reais de arquivo e comandos dentro da UI.
Pairs: direto, não íntimo demais; técnico, sem jargão.
Person: "eu" para o Matt, "você" para quem lê.
Sentences: 8 a 16 palavras; uma mais longa no sobre.
Humour: nenhum nos títulos; o erro à mostra (um teste falhando) é o único traço seco.
House words: projeto, artigo, IA, teste, "o que funcionou, o que não funcionou e por quê".
Never: palavras de virtude, trocadilho com o nome, slogan, "mágica", exclamação.

| id | ideia | picture (kind) | telas |
|---|---|---|---|
| hero | projetos com IA e o que aprendo; 1 fato duro: data do último artigo | janela de sessão com IA sobre `src/lib/content.ts` (ui) + grain-gradient no frame | 1 |
| projetos | os projetos reais, um aberto por vez | app-frame: lista de projetos + ficha aberta (ui, object) | 1 |
| statement | o que deu errado vira artigo | type (letters-assemble, bg-dusk) | 1 |
| artigos | os 3 artigos mais novos | split: lista + página do artigo mais novo subindo do frame (ui) | 1 |
| sobre | quem escreve | card do cliente com retrato provisório MC (portrait) + bg-dots | 1 |
| footer.closing | Mandar um e-mail | close-type (o botão é a imagem) + footer-dark com a fita de perigo no topo | 1 |

Motion (por quê):
- hero entrance (motion.js do kit): o título chega primeiro, depois o que fazer.
- loop na janela do hero: o pedido fica, a leitura, a resposta e as ações chegam ~0,9 s, seguram 2,4 s (botão de pausa).
- letters-assemble no statement: as letras se montam enquanto a frase sobe; a frase é a tese do blog.
- hover: todo link, botão e card linkado responde (camada da marca: sobe 2px e a sombra dura cresce).
- cliques: a lista de projetos troca a ficha (tabs, só clique/teclado).
