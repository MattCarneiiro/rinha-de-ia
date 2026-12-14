# Rinha de IA · resumo comparativo das ferramentas

Comparação das skills que disputaram a Rinha de IA (2 a 14 dez 2026). As páginas estão em
[`../docs/`](../docs/) (prontas para abrir) e [`../paginas/`](../paginas/) (código), os prints em
[`../prints/`](../prints/) e o regulamento em [`regras.md`](regras.md).

## O experimento em poucas linhas

- **Desafio**: cada skill de design refaz a home do site (portfólio + blog de dev em Astro, tema de
  laboratório cartoon) do seu jeito. Nada era obrigatório além de manter o tema, e o regulamento não
  dizia qual era o tema: descobrir fazia parte.
- **Competidoras**: 7 skills e 1 grupo de controle (o mesmo modelo, sem skill). Todas rodaram no mesmo
  modelo (Claude Opus 5.5), cada uma num subagente próprio, sem ver as outras.
- **Juiz**: o Matt, olhando as páginas. Além do resultado, cada versão recebeu um placar técnico
  (impacto, fidelidade ao tema, regras, técnica) feito a partir dos prints e do código.
- **Etapas**:
  1. **Fase 1**: refazer a home. 8 competidoras, 4 classificadas.
  2. **Fase 2**: refazer de novo a própria home, "aumentando e extrapolando tudo", com placeholders.
     4 competidoras, 2 classificadas.
  3. **Final (melhor de 3)**: cada finalista faz 3 homes, uma por conceito (Prática, Beleza, Animações e
     diferenciais), com liberdade total e o mínimo de informação.
- **Tamanho**: 18 versões da home, cerca de 5,1 milhões de tokens (2,2 mi na fase 1, 1,2 mi na fase 2,
  1,7 mi na final) e 3 paradas pelo limite de uso de 5 horas.
- **Fora da Rinha**: superdesign (precisa de CLI própria e login) e gpt-taste (não é
  mais publicada pelo repositório; entrou a gemini-frontend-design no lugar).

## Resultado

| Posição | Competidora | Fase 1 | Fase 2 | Final |
|---|---|---|---|---|
| 🏆 Campeã | **ui-ux-pro-max** | classificada | classificada | venceu Beleza e Animações (2 × 1) |
| Vice | **gemini-frontend-design** (Google) | classificada | classificada | venceu a Prática |
| 3ª–4ª | impeccable (Paul Bakaus) | classificada | eliminada | — |
| 3ª–4ª | design-taste-frontend (Taste Skill) | classificada | eliminada | — |
| 5ª–8ª | frontend-design (Anthropic) | eliminada | — | — |
| 5ª–8ª | emil-design-eng (Emil Kowalski) | eliminada | — | — |
| 5ª–8ª | apple-design (Emil Kowalski) | eliminada | — | — |
| 5ª–8ª | Claude puro (grupo de controle) | eliminada | — | — |

## Ferramenta por ferramenta

A nota de **ajuda** (1–5) mede o quanto a skill ajudou, comparada ao que o mesmo modelo faria sem ela.

### ui-ux-pro-max · campeã · ajuda 5

- **Que tipo de skill é**: um método de UX com base de dados local (estilos, padrões de landing, presets
  de animação, regras de UX, guias por stack), consultada por scripts Python, sem rede.
- **O que acertou**:
  - Foi a que mais aproveitou a própria ferramenta em todas as etapas: buscava, refazia a busca quando
    voltava fora do assunto (como a skill manda) e fechava com o checklist.
  - Estrutura e percurso: capítulos na fase 1, descida de elevador na fase 2, na final, uma página que
    conta o tema em etapas, seção por seção.
  - Movimento com causa e efeito: na final, a gosma desce por uma tubulação e cada seção reage quando ela
    chega.
  - Beleza com tese: o atlas de morfogênese de Turing, com o nome crescendo como coral.
  - Foi a única das 6 páginas da final que manteve a identidade atual do site, mesmo podendo mudar tudo.
  - Usou os placeholders como cenário (monitores "Sem sinal" na fase 2).
- **O que errou**:
  - O gerador de estilo sugeriu, em todas as rodadas, paletas e fontes que não serviam (azul-marinho com
    Garamond, monocromático com azul, Archivo e Space Grotesk) e ela descartou todas.
  - Sinaliza demais: 25 placeholders na fase 2 (pedindo logos de clientes e métricas que talvez não
    existam) e uma legenda de símbolos na Prática, que é algo a aprender.
  - Páginas mais pesadas na final (GSAP com ScrollTrigger e SplitText, ~53–55 KB de JS comprimido).
  - Bugs declarados por ela mesma (portas do elevador que fecham ao entrar por âncora).
- **Melhor ideia para aproveitar**: a página como um percurso com indicador de progresso; o contato como
  clímax; o painel de leituras com dados reais.

### gemini-frontend-design (Google) · vice · ajuda 4

- **Que tipo de skill é**: um conjunto de regras de direção de arte (só texto): tela cheia no hero, um botão
  principal, no máximo 25 palavras de apoio, duas famílias de fonte, três tamanhos, nada de eyebrows,
  chips, numeração ou travessões.
- **O que acertou**:
  - O maior impacto visual em todas as etapas; na fase 2, a versão que mais "fugiu do senso comum"
    (a página organizada pelo slogan: Funcionou / Não funcionou / Por quê).
  - Disciplina: aplicou as mesmas regras em todas as páginas, e elas renderam a Prática que venceu na
    final (visual limpo, busca com `/` e Ctrl+K, cara de produto pronto). Chegou a contrariar uma regra da
    skill de propósito quando ela atrapalhava a navegação.
  - Tudo feito à mão (WebGL, Canvas, SVG, física óptica), sem biblioteca: páginas leves e menos tokens
    que a campeã (816 mil contra 917 mil na final).
  - Achou o vazamento de CSS da arena na fase 1.
- **O que errou**:
  - As regras "anti-IA" brigaram com o tema: cortou a fonte mono, as caixas-altas e a numeração, que são
    identidade do site. Ficou sempre um ponto abaixo em fidelidade ao tema no placar técnico.
  - A Beleza (cristais em luz polarizada) foi a tese mais radical da final e a que mais se afastou do
    tema: trocou a paleta do site pelas cores da física óptica.
  - Nas Animações, o efeito principal (a câmara de nuvens) fica no topo; o resto da página se mexe pouco.
- **Melhor ideia para aproveitar**: a estrutura "Funcionou / Não funcionou / Por quê"; o capítulo de
  experimentos que deram errado; a busca da Prática.

### impeccable (Paul Bakaus) · eliminada na fase 2 · ajuda 4

- **Que tipo de skill é**: um processo de design com documentação (PRODUCT.md, DESIGN.md, brief por
  superfície, craft-floor) e um launcher que baixa um binário (proibido no laboratório).
- **O que acertou**:
  - A mais fiel ao tema nas duas fases: mono nos rótulos, réguas de ml, contorno grosso, sombra dura.
  - Deixou documentação útil para o projeto (PRODUCT.md, DESIGN.md, BRIEF), mesmo sem o launcher.
  - Processo de escolha explícito: derivou 7 estruturas e explicou por que recusou as outras.
  - A técnica mais sofisticada da fase 2: o texto submerso muda de cor, recortado pela superfície do
    líquido a cada quadro.
  - Na fase 1, a legenda de status na borda da prateleira e o frasco que agita no foco por teclado.
- **O que errou**:
  - Perdeu etapas (sorteio de conceito, detector de padrões) por depender do launcher.
  - Mesmo "extrapolando", manteve a ordem clássica de portfólio, só que encanada; o cano contínuo pedia
    mais do visitante para se orientar.
- **Melhor ideia para aproveitar**: status do projeto no estado físico do frasco, com legenda; o
  `DESIGN.md` como documentação do sistema visual.

### design-taste-frontend (Taste Skill) · eliminada na fase 2 · ajuda 3

- **Que tipo de skill é**: o processo mais pesado: plano por telas, sorteios com histórico (hero, cena,
  momentos, paleta, fonte), kit de efeitos copiado para o projeto, copy-lint, verificador de layout e um
  gate final.
- **O que acertou**:
  - A maior evolução entre a fase 1 e a 2: de um "software vestido de laboratório" a um laboratório de
    verdade, com um destilador no hero que ilustra a tese do site.
  - A ideia mais aproveitável da fase 2: a placa "este laboratório está há N dias sem publicar
    relatório", calculada das datas reais dos artigos.
  - O histórico de sorteios funcionou: na fase 2 ela evitou o hero que já tinha usado.
  - Nenhum número inventado; tudo calculado do conteúdo.
- **O que errou**:
  - A única com erro de tipos no build (fase 1).
  - O gate da própria skill terminou em FAIL na fase 2 (escolhas deliberadas, mas sem resolver).
  - O kit detecta o Chrome headless e mostra o estado final das animações nos prints, o que deixa as
    páginas dela mais "prontas" no print do que as das outras.
  - A mais cara: 361 mil tokens e 148 chamadas na fase 2.
  - Sorteou paleta e fonte genéricas (`candy-on-black`, `schibsted`) e teve de trocar pelas do site.
  - A microcopy inventou a voz do dono ("a IA escreve, eu reviso").
  - Navegação pesada na fase 2: seis salas e uma cena de câmera.
- **Melhor ideia para aproveitar**: a placa de dias sem publicar; o destilador como ilustração da tese.

### frontend-design (Anthropic) · eliminada na fase 1 · ajuda 3

- **Que tipo de skill é**: regras de gosto e um processo de duas passagens (plano em ASCII, revisão contra
  o "padrão de IA", código).
- **O que acertou**: a melhor ideia de informação da fase 1 (o estado do vidro codifica o status do
  projeto); a versão mais contida e editorial; achou um bug real do print (página inteira reiniciava as
  animações SVG).
- **O que errou**: a lista de "tells de IA" cortou boa parte da identidade do site (eyebrows, mono,
  numeração, setas); abaixo da bancada, a página ficou quieta demais para o pedido "quanto mais
  espetacular, melhor".
- **Melhor ideia para aproveitar**: status do projeto no estado do vidro (tampado, borbulhando,
  transbordando).

### emil-design-eng (Emil Kowalski) · eliminada na fase 1 · ajuda 4 (para polimento)

- **Que tipo de skill é**: filosofia de animação de interface (só texto): curvas, tempos, interrupção,
  clip-path, quando não animar.
- **O que acertou**: as interações mais refinadas da Rinha (botão "segure para destilar", filtro de
  projetos com recorte animado, copiar e-mail com toast arrastável) e uma chave de câmera lenta que
  mostra a receita de cada movimento. Nota máxima em técnica.
- **O que errou**: o que ela faz não aparece em print; parada, a página é quase a home original. Fica
  atrás no pedido "quanto mais espetacular, melhor".
- **Melhor ideia para aproveitar**: o copiar e-mail com confirmação; os tempos assimétricos (segurar
  lento, soltar rápido) nos botões.

### apple-design (Emil Kowalski) · eliminada na fase 1 · ajuda 3

- **Que tipo de skill é**: física de interface no modelo da Apple (molas, momento, rubber-band), só texto.
- **O que acertou**: escreveu o próprio motor de molas; frasco que se pega, joga e sacode; prateleira com
  momento e interrupção no meio do voo; navegação de vidro com barra de abas no polegar no celular.
- **O que errou**: a única que gravou um arquivo fora da própria pasta (apagou em seguida); a física não
  aparece em print e a página parada lembra a original.
- **Melhor ideia para aproveitar**: a barra de navegação na zona do polegar no celular.

### Claude puro (grupo de controle, sem skill)

- **O que acertou**: na fase 1, a versão mais espetacular e uma das mais fiéis ao tema no placar técnico
  (fogo em 3 níveis até o laboratório transbordar, botão de emergência no contato, proveta de progresso).
  Várias dessas ideias reapareceram depois em skills que nunca viram a versão dele.
- **O que errou**: muitas ideias por tela, menos hierarquia; textos novos fora do `ui.ts`.
- **Leitura**: saiu na fase 1, mas tecnicamente não ficou atrás das versões com skill. Na fase 1, as skills
  mudaram mais o estilo das decisões do que a qualidade.

## Quadro comparativo

| Skill | Tipo | Ponto forte | Ponto fraco | Chegou até | Ajuda |
|---|---|---|---|---|---|
| ui-ux-pro-max | Método de UX + base local | Percurso, fluidez, UX | Gerador de estilo genérico; excesso de sinalização | **Campeã** | 5 |
| gemini-frontend-design | Regras de direção de arte | Impacto, disciplina, leveza | Corta identidade; tese visual que foge do tema | Vice | 4 |
| impeccable | Processo + documentação | Fidelidade ao tema, técnica | Depende do launcher; usabilidade | Fase 2 | 4 |
| design-taste-frontend | Processo com sorteios e gates | Evolução, ideias com dado real | Caro, gate em FAIL, prints "maquiados" | Fase 2 | 3 |
| frontend-design | Regras de gosto | Informação clara, contenção | Corta identidade; pouco espetáculo | Fase 1 | 3 |
| emil-design-eng | Filosofia de animação | Polimento das interações | Invisível em print | Fase 1 | 4 |
| apple-design | Física de interface | Motor de molas próprio | Invisível em print; quebrou regra | Fase 1 | 3 |
| Claude puro | Nenhuma | Espetáculo, tema | Excesso, hierarquia | Fase 1 | — |

## O que o experimento mostrou

1. **As skills convergem.** Sem se verem, as competidoras chegaram às mesmas ideias em todas as etapas.
   Na fase 1, projeto como frasco com status (6 de 8), crachá no "sobre" (5 de 8). Na fase 2, depoimentos
   e fita de perigo (4 de 4), contato inundado de gosma (3 de 4). Na final, seletor de tema como
   iluminação de microscópio (as duas Belezas) e artigos como picos de um gráfico com a altura igual ao
   tempo de leitura (as duas Animações). Pedir "fuja do senso comum" produziu o mesmo "fora do comum".
2. **Regras "anti-IA" brigam com temas que usam esses recursos de propósito.** Caixa alta, fonte mono e
   numeração são vício de IA para algumas skills e identidade para este site.
3. **O gerador de estilo é a parte que menos serve num site com marca.** Paletas e fontes sorteadas ou
   sugeridas foram descartadas em quase todas as rodadas. O que funcionou foram as regras de estrutura,
   de UX e de movimento.
4. **Liberdade total afasta a skill da marca.** Na final, com cores livres, 5 das 6 páginas trocaram o
   laboratório cartoon por ciência "séria" (óptica, física de partículas, biologia).
5. **Avaliar por print engana.** Skills de movimento (emil, apple) e as páginas de Animações quase não
   aparecem em imagem estática, e uma skill (taste) detecta o print e mostra o estado final.
6. **Com menos informação, vence a skill que traz mais conhecimento próprio.** Na fase 1, com o pedido
   longo, o grupo de controle ficou no topo do placar técnico junto com as skills. Na final, com o pedido
   mínimo, a skill com a maior base de conhecimento (ui-ux-pro-max) venceu dois dos três conceitos.
7. **Skills processuais dependem das próprias ferramentas.** impeccable e taste perderam etapas com as
   restrições de rede; a ui-ux-pro-max, toda local, aproveitou tudo.
8. **As competidoras também testaram o laboratório.** Acharam o vazamento de CSS da arena, o bug do
   print que reiniciava animações e o atrito de vários agentes num só navegador; o dev server recarregava
   no meio dos prints, e o script ganhou uma nova tentativa automática.
9. **Paralelismo é rápido e caro.** 8 agentes ao mesmo tempo bateram o limite de uso duas vezes na
   fase 1; lotes de 4 funcionaram melhor, mas a final ainda parou uma vez.

## Limites do experimento

- Um juiz só.
- Todas as skills rodaram no mesmo modelo; o resultado mede a skill sobre esse modelo, não a skill
  sozinha.
- Ambiente compartilhado: mesmo servidor, mesmo painel de navegador, recargas no meio dos testes.
- Restrições de rede iguais para todas, mas que pesaram mais nas skills que dependem de download.
- O conteúdo do site ainda é quase todo placeholder, o que deixa várias páginas com cara de canteiro.
- O placar técnico é subjetivo e foi feito, na maior parte, por print.
- As versões das skills estão no README; os resultados podem mudar em versões futuras.
