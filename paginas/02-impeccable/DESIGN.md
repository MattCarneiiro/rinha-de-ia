---
name: MattCarneiiro · Laboratório (home 02-impeccable)
description: Laboratório cartoon. Contorno ink grosso, sombra dura, gosma/alerta/plasma como líquidos de status.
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
  light-plasma-ink: "#c2185b"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.2rem + 4vw, 4.625rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  closing:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(3rem, 1rem + 6.4vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.03em"
  section:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.6rem + 2vw, 3.25rem)"
    fontWeight: 800
    lineHeight: 1
  entry:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.15
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.75rem
  measure:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1rem
    letterSpacing: "0.1em"
rounded:
  sm: "6px"
  md: "12px"
  blob: "28px"
spacing:
  1: "4px"
  2: "8px"
  4: "16px"
  6: "24px"
  8: "32px"
  16: "64px"
components:
  button-primary:
    backgroundColor: "{colors.gosma}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
    height: "48px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  etiqueta:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "44px 24px 24px"
  tabua:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    height: "72px"
  caderno:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  cracha:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.blob}"
---

# Design System: MattCarneiiro · Laboratório

> Escopo: o mundo já existente do site (tokens de `src/styles/tokens.css`, aprovados pelo Matt) mais o
> que a home `02-impeccable` acrescentou. Vale só para esta pasta da Rinha. Registrado a partir do
> código construído (`Home.astro`, `Frasco.astro`), não do plano.

## Overview

Laboratório de desenho animado, com rigor. Tudo é objeto do laboratório desenhado em geometria
limpa: contorno grosso em ink, sombra dura deslocada, líquidos saturados. A home é uma **prateleira**
(parede de azulejos, tábua de ponta a ponta, frascos em pé, etiquetas penduradas por barbante),
seguida de um **caderno de laboratório** (artigos), um **crachá** pendurado num pino (sobre) e um
fechamento tipográfico atrás da fita de risco (contato). Escuro é o padrão; o claro troca só os
neutros e as tintas de texto.

## Colors

- **Neutros** (`surface`, `surface-raised`, `ink`, `ink-muted`, `line`, `grid`): toda a estrutura.
  `ink` é ao mesmo tempo texto, contorno e sombra; no escuro ele é creme, no claro quase preto.
- **Líquidos de status** (preenchimento, nunca texto): `gosma` = no ar, `alerta` = em andamento,
  `plasma` = open source. A mesma tríade colore o badge, a bolinha da legenda e o líquido do frasco.
- **Tintas de texto**: `gosma-ink` para links e ações de texto, `plasma-ink` para rótulos de apoio
  (cargo no crachá, tags). No claro elas escurecem para passar 4.5:1.

### Named Rules

- **Status nunca só pela cor.** Todo líquido tem o status escrito na etiqueta e na legenda.
- **Cor é líquido.** Saturado aparece como coisa que enche um recipiente (frasco, botão primário,
  marca do título), não como fundo de seção.

## Typography

Bricolage Grotesque 800 para tudo que é título (h1 de abertura, "Vamos conversar?" de fechamento,
títulos de seção, títulos de etiqueta e de registro), IBM Plex Sans para texto corrido (máx. ~62ch),
JetBrains Mono só para **medidas e códigos**: datas, minutos de leitura, códigos de amostra (P-01),
status, legenda, botões e links de ação (herdado do site).

### Named Rules

- **Sem sobretítulo.** Nenhum rótulo acima de título; metadados vêm depois do título.
- **Números tabulares** em datas e minutos.

## Layout

- Container de 1200px + gutter 24px. Abertura em 12 colunas (título 1–8, subtítulo/ações 9–12,
  alinhados à base); abaixo de 1024px, uma coluna.
- Prateleira: frascos e etiquetas no mesmo grid de N colunas (N = destaques, 1 a 3), para cada
  etiqueta pendurar sob o seu frasco. Altura dos frascos: `clamp(200px, 30vw, 430px)` no desktop,
  `clamp(180px, 56vw, 250px)` no mobile (os três continuam lado a lado). Etiquetas empilham no
  mobile, cada uma pendurada na de cima.
- Caderno: coluna de margem `clamp(56px, 13vw, 184px)` com as datas, linha de margem plasma, conteúdo à
  direita; no mobile a margem vira só os furos (44px) e a data desce para baixo do título.
- Ritmo: seções com 56–128px de respiro; mais espaço acima de um título do que abaixo.

## Elevation & Depth

Profundidade é **sombra dura**, sem desfoque: `4px 4px 0 ink` (cards, botões), `6px 6px 0 gosma`
(etiqueta em hover/foco), `6px 6px 0 plasma` (crachá), `0 6px 0 ink` (tábua de largura total).
Nada de sombra suave, vidro ou brilho.

## Shapes

Contorno de 3px em ink em toda peça de UI; 7 unidades de traço nos frascos (escala com o desenho).
Cantos: 6px (chips/badges), 12px (cards, etiquetas, caderno), 28px (crachá, foto). Círculos só para
objetos que são círculos: ilhós da etiqueta, furos do fichário, pino do cordão, bolhas.

## Components

### Buttons
Primário gosma com texto on-accent; contorno transparente. Hover sobe 2px com sombra de 6px; clique
afunda; bolhas saem do primário no clique (`data-bubbles`).

### Etiqueta (projeto)
Card de papel com ilhós no topo e barbante de 3px subindo até a tábua; levemente torta (−1° a 1,1°).
Ordem: título (link) → código + status + categoria → descrição (3 linhas) → stack → Demo/Código.
Hover/foco: endireita com mola e ganha sombra gosma.

### Frasco (signature component)
SVG decorativo (`aria-hidden`) em três vidros por posição (Erlenmeyer, balão de fundo redondo com
anel, proveta graduada) e três estados por status: **no ar** cheio com bolhas saindo pela boca;
**em andamento** pela metade sob um conta-gotas pingando; **open source** sem rolha (rolha ink
voando), transbordando com língua escorrendo e poça na tábua. Rótulo de amostra P-0N colado no vidro.
Agitação (`--agita: 1`, por hover no frasco ou hover/foco na etiqueta): o frasco inclina −5°, o
líquido contra-inclina e balança (fica nivelado), a fervura aumenta.

### Tábua
Faixa de largura total com contorno em cima e embaixo, mãos-francesas triangulares; leva o h2
"Projetos", a legenda (cor + status + estado do frasco) e "Ver todos".

### Caderno e crachá
Caderno: folha milimetrada com furos de fichário e linha de margem; cada registro é uma linha
inteira clicável. Crachá: card blob com presilha, cordão plasma até um pino na parede, foto,
nome, cargo, bio, tecnologias e currículo.

### Movimento
Um momento orquestrado: os frascos enchem do fundo até o nível em sequência (1,5s, ease-out
exponencial, 220ms entre eles). Depois, loops só onde o status diz que algo acontece (bolhas, gota
com onda na superfície, rolha flutuando, transbordo). Sem `prefers-reduced-motion`: nada se mexe e o
estado final já aparece desenhado.

## Do's and Don'ts

### Do:
- Mostrar o estado real do conteúdo no objeto (status → estado do frasco).
- Usar mono só para medidas, códigos e ações.
- Manter contorno ink + sombra dura em toda peça nova.

### Don't:
- Não colocar sobretítulo/eyebrow acima de títulos.
- Não usar gosma/alerta/plasma como fundo de seção inteira.
- Não indicar status só pela cor.
- Não usar sombra com desfoque, gradiente em texto ou vidro decorativo.
