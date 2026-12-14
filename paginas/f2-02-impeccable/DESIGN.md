---
name: MattCarneiiro · Laboratório encanado (home f2-02-impeccable)
description: Laboratório cartoon em escala de aparato. Contorno ink grosso, sombra dura, gosma como líquido que ocupa regiões inteiras e corre por um cano que atravessa a página.
colors:
  surface: "#0f1218"
  surface-raised: "#181c25"
  ink: "#edefe6"
  ink-muted: "#9aa0ae"
  line: "#2a3040"
  grid: "#1a1f2b"
  gosma: "#b6ff3b"
  gosma-ink: "#b6ff3b"
  gosma-soft: "#1e2a10"
  plasma: "#ff3d8b"
  plasma-ink: "#ff5c9e"
  alerta: "#ffb020"
  on-accent: "#0f1218"
  light-surface: "#f3f0e7"
  light-surface-raised: "#ffffff"
  light-ink: "#14161c"
  light-ink-muted: "#5a5f6b"
  light-line: "#d8d3c4"
  light-grid: "#e7e2d4"
  light-gosma-ink: "#356b00"
  light-gosma-soft: "#e6f7c8"
  light-plasma-ink: "#c2185b"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 0.9rem + 5.6vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  closing:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(3rem, 0.6rem + 9vw, 8.5rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  section:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(3rem, 1.2rem + 5.4vw, 5.75rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  entry:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.1rem + 2.8vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.7
  measure:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1rem
    letterSpacing: "0.1em"
rounded:
  sm: "6px"
  md: "12px"
  tank: "20px"
  barrel: "24px"
  beaker: "64px"
spacing:
  1: "4px"
  2: "8px"
  4: "16px"
  6: "24px"
  8: "32px"
  16: "64px"
  lane: "72px"
components:
  bequer:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.beaker}"
    height: "clamp(540px, 100svh - 132px, 860px)"
  btn-submerso:
    backgroundColor: "{colors.on-accent}"
    textColor: "{colors.gosma}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
    height: "48px"
  btn-submerso-contorno:
    backgroundColor: "{colors.gosma}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
    height: "48px"
  tanque:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tank}"
    height: "clamp(440px, 68vh, 620px)"
  pipeta:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    height: "34px"
  barril:
    backgroundColor: "{colors.alerta}"
    textColor: "{colors.ink}"
    rounded: "{rounded.barrel}"
  placeholder:
    backgroundColor: "{colors.gosma-soft}"
    textColor: "{colors.ink}"
    rounded: "10px"
    padding: "40px 16px 16px"
  inundacao:
    backgroundColor: "{colors.gosma}"
    textColor: "{colors.on-accent}"
---

# Design System: MattCarneiiro · Laboratório encanado

> Escopo: o mundo do site (tokens de `src/styles/tokens.css`, aprovados pelo Matt) levado à escala de
> aparato pela home `f2-02-impeccable` (fase 2 da Rinha). Vale só para esta pasta. Registrado a partir
> do código construído (`Home.astro`, `BequerTexto.astro`, `Tanque.astro`). A fase 1 (prateleira de
> frascos) fica em `src/rinha/02-impeccable/`.

## Overview

A página inteira é um aparato de laboratório desenhado em geometria cartoon. Abre num **béquer do
tamanho da tela** com o título meio afundado na gosma; um **cano** sai do fundo do béquer e desce pela
margem esquerda até o fim, alimentando por ramais cada coisa que encontra: **tanques de espécime**
(projetos), **pipetas graduadas** (artigos), um **barril de descarte** (o que não funcionou), o
**tanque da cobaia** (sobre). No fim, atrás da fita de risco, o laboratório **inunda** (contato).
Escuro é o padrão; o claro troca só os neutros e as tintas de texto, e a gosma continua a mesma.

## Colors

Estratégia **Committed**: a gosma ocupa 40–60% da primeira dobra e o fechamento inteiro, sempre como
líquido (com superfície em onda e contorno ink), nunca como fundo chapado de seção.

- **Neutros** (`surface`, `surface-raised`, `ink`, `ink-muted`, `line`, `grid`): estrutura, vidro e
  papel. `ink` é texto, contorno e sombra; no escuro é creme, no claro quase preto.
- **Líquidos**: `gosma` corre no cano e enche béquer, pipetas, barril e inundação; nos tanques de
  projeto a cor é o status: `gosma` = no ar, `alerta` = em andamento, `plasma` = open source.
- **Dentro do líquido** todo texto e controle vira `on-accent` (quase preto), com contraste >12:1 nos
  dois temas; o foco dentro do líquido é um anel `on-accent` de 3px.
- `plasma` marca o "IA" do título no seco; `alerta` é o selo PLACEHOLDER e o corpo do barril.

### Named Rules

- **Cor é líquido.** Saturado aparece como coisa que enche um recipiente e tem superfície.
- **Status nunca só pela cor.** Badge, legenda e a linha "Estado do tanque" dizem o status em texto.

## Typography

Bricolage Grotesque 800 em tudo que é título, em quatro degraus: abertura até 6rem, fechamento até
8,5rem (o pedido da fase 2 é extrapolar a escala), seções até 5,75rem, entradas até 3,5rem. IBM Plex
Sans no texto corrido (1,125rem/1,7, até ~56ch). JetBrains Mono só em **medidas e códigos**: escala do
béquer em ml, minutos da pipeta, datas, P-0N, status, legenda, botões e links de ação (herdado do site).

### Named Rules

- **Sem sobretítulo.** Nada acima de título; metadados vêm depois.
- **Números tabulares** em escalas, datas e minutos.

## Layout

- Container de 1200px + gutter 24px. Toda seção abaixo da abertura tem um **trilho** à esquerda
  (`--lane` 72px + 20–48px de folga) por onde o cano corre. No celular o trilho some e o cano corre
  no gutter (x = 12px), com 8px de folga extra no texto.
- Projetos: uma linha por projeto, tanque (5fr) + ficha (7fr), alternando o lado; abaixo de 900px,
  tanque em cima alinhado à esquerda.
- Artigos: uma linha por artigo, pipeta de ponta a ponta em cima, texto embaixo, linha inteira clicável.
- Descarte: barril + lista de fichas; sobre: tanque fixo (sticky) + ficha + revisão por pares.
- Ritmo: 88–168px entre seções; mais espaço acima de título do que abaixo.

## Elevation & Depth

Profundidade é **sombra dura** sem desfoque (compromisso da marca): `8px 8px 0 ink` no béquer,
`4px 4px 0 ink` em bases, barril, botões e adesivo. Dentro da gosma a sombra vira um verde escurecido
(`on-accent` 40% sobre gosma). Nada de sombra suave, vidro fosco ou brilho.

## Shapes

Contorno ink escalado ao objeto: 6px no béquer (5px no celular), 5px em tanques e barril, 4px em
bocais, pipetas e cano, 3px em UI. Cantos: 6px chips, 10–12px placeholders, tampas e botões, 20px
vidro do tanque, 24px barril, 64px fundo do béquer (36px no celular). Círculos só para o que é
círculo: parafusos, juntas do cano, bolhas, lâmpada de status.

## Components

### Béquer (abertura, signature)
Vidro aberto em cima com lábio nas duas pontas, fundo arredondado, escala graduada em ml à direita.
O conteúdo é renderizado duas vezes (`BequerTexto`): seco (real, com o h1) e molhado (cópia `inert`,
`aria-hidden`, em `on-accent`), e a camada molhada é recortada por `clip-path: path()` desenhado a cada
quadro: a superfície corta a última linha do título. As ações ficam afundadas no pé, acima da camada
de líquido. Adesivo "Agite antes de ler" ensina a interação (some abaixo de 1024px).

### Cano
SVG absoluto gerado pelo script a partir das posições reais: casca ink, vidro `surface-raised`, gosma.
Ramais com junta circular saem do tronco até o bocal (`data-entrada`) de cada consumidor
(`data-consome="topo"` ou `"lado"`). Abraçadeiras a cada 320px.

### Tanque de espécime (projetos e cobaia)
Tampa e base aparafusadas, vidro com brilho em traço, líquido com onda (duas máscaras: ink 4px acima,
líquido embaixo), bolhas, rótulo P-0N, lâmpada na cor do status. Espécime boiando: capa do projeto,
foto ou placeholder. Estados: **no ar** cheio (84%) e borbulhando; **em andamento** 40% com jorro do
bocal e espécime assentado no fundo; **open source** cheio, tampa aberta na dobradiça, domo
transbordando, língua escorrendo pela lateral e poça no chão. Hover/foco na linha agita o tanque.

### Pipeta (artigos)
Tubo deitado com boca aberta ligada ao cano, fundo arredondado à direita, marcas a cada minuto e
números a cada 5 em mono. Nível = minutos de leitura reais / escala (mínimo 10 min).

### Barril de descarte
Corpo alerta com aros ink, faixa de risco e etiqueta "Não reutilizar"; a gosma escorre pela lateral.

### Placeholder
Borda tracejada ink 3px, grade gosma-soft (a mesma do placeholder do site), selo PLACEHOLDER em alerta
no canto, título do que vai ali em Bricolage e formato em mono, texto entre colchetes como o repositório.

### Inundação (contato)
Fita de risco em cima; abaixo, o bico final do cano e o tanque da seção. A gosma sobe com a rolagem
(`--vazio` de 1 a 0, `clip-path: inset()`), com onda contornada na superfície e jorro do bico até ela.
Mesma técnica seco/molhado do béquer para o título e o subtítulo.

### Movimento
Gramática: física de líquido ligada à rolagem. Um momento orquestrado: a gosma do béquer chega
balançando e assenta (mola). Depois: a superfície do béquer segue o cursor e o clique pinga uma onda;
a rolagem empurra a gosma cano abaixo (o nível só sobe, nunca volta); cada consumidor enche quando a
gosma passa pelo seu ramal; a inundação sobe no fim. Com `prefers-reduced-motion`: tudo já cheio e
parado, sem laço de animação.

## Do's and Don'ts

### Do:
- Mostrar dado real no objeto (status → estado do tanque, minutos → nível da pipeta).
- Ligar qualquer peça nova ao cano com `data-consome` + `data-entrada`.
- Marcar todo conteúdo que ainda não existe como placeholder visível + `data-placeholder` + `PLACEHOLDERS.md`.

### Don't:
- Não pintar seção com cor saturada sem superfície de líquido.
- Não pôr texto em `ink` dentro da gosma: dentro do líquido é `on-accent`.
- Não indicar status só pela cor; não usar sobretítulo; não usar sombra com desfoque ou gradiente em texto.
