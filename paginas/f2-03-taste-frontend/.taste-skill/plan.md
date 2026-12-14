# Plano (tasteskill 2.5, passo 3) · f2-03-taste-frontend (fase 2: extrapolar)

1. **Kind:** software (page type software, site-kind software). Portfólio + blog de um dev sobre IA no
   desenvolvimento. Ação principal: **Mandar um e-mail**. Material real: `getProjetos('pt')`, `getArtigos('pt')`,
   `site.ts`, `ui.ts`, o Flask.astro e a fita de perigo do cliente. O que não existe vira placeholder (`PLACEHOLDERS.md`).
2. **Deal (fase 2, sorteado de novo com o histórico da fase 1):** hero `product` (deal.mjs `--has ui,object`, fora do
   `centred` da fase 1): o objeto é a bancada do laboratório, o Erlenmeyer do cliente estendido a um destilador inteiro
   (ideia, IA, relatório, erro), no traço do Flask.astro · paleta dealt `candy-on-black`, tipo dealt `schibsted`:
   trocados pelas cores e fontes do próprio cliente (`start.mjs brand`: gosma #b6ff3b sobre #0f1218 / #356b00 sobre
   #f3f0e7; Bricolage 800, IBM Plex Sans, JetBrains Mono locais) porque o regulamento manda manter o tema · **big scene
   `powers-of-ten-pullback`** (sorteio do effects-usage.md entre as cenas software cujas needs o site cumpre), seção
   produto: a câmera sai do caderno de bancada em tela cheia até o aparelho na bancada; é o efeito da página, então sem
   shader · moments (moments.mjs `--count 2 --scene powers-of-ten-pullback`): **iris-opens** (transição para a faixa
   gosma: a lente do microscópio) e **word-highlight** (as normas do laboratório) · nav `nav-centre` · footer
   `footer-statement` · close `close-type` · rhythm `dark-band` -> a faixa é gosma (a página já é escura; a faixa
   da marca é o contraste) · buttons `solid` · mark `dots` -> o logotipo do cliente (MattCarneiiro + ponto gosma).

Voice: conversacional (copy-registers 12) na voz do cliente, primeira pessoa; registro de sinalização de laboratório
  nos rótulos (sala, norma, saída de emergência). Um traço seco por seção no máximo.
Person: "eu" para o Matt, "você" para quem visita.
Sentences: 8 a 16 palavras. Never: virtude, slogan, "mágica", exclamação, fato inventado (vira placeholder).

| id | ideia | picture (kind) | telas | beat |
|---|---|---|---|---|
| hero | laboratório de IA aberto à visitação; fatos: n projetos, data do último relatório | a bancada: destilador SVG interativo (controle de fogo) (object) | 1 | entrada |
| bancada | cada projeto tem um caderno | caderno de bancada em HTML (ui) | 1 (vivo 2) | **cena** |
| estante | os projetos como frascos; o nível e a cor são o status | estante de frascos + ficha + vídeo (object, slot) | 1 | |
| normas | o que funcionou, o que não funcionou e por quê | tipo, 33 palavras (type) | 1 | **word-highlight** |
| biblioteca | os 3 relatórios mais novos; placa "dias sem relatório" calculada | lista + placa + áudio (ui, slot) | 1 | |
| microscopio | quem escreve: crachá, bio, medições | crachá com retrato (slot), faixa gosma | 1 | **iris-opens** |
| instrumentos | ferramentas de IA e depoimentos | placeholders (slot) | 1 | |
| saida | botão de emergência = e-mail | o botão com tampa (type/object) | 1 | |
| footer | footer-statement: o nome em escala de parede | type | - | |

Beats: cena (2), calma (3), word-highlight (4), calma (5), iris (6), calma (7), fechamento (8).
