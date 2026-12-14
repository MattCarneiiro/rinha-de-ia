# Surface brief · home fase 2 (`/rinha/f2-02-impeccable`)

Arquivo de trabalho do método impeccable (surface brief). Não é importado pela página.
Histórico: a fase 1 (`src/rinha/02-impeccable/`) foi a "prateleira de frascos". Esta fase parte dela.

## Escopo e modo

- Superfície: a home inteira. Modo **Experience** (o trabalho lidera desde a primeira dobra), com a
  ação de Persuade no fim (contato).
- Pedido do dono (fase 2): "refazer a própria home aumentando e extrapolando tudo", fugir do senso
  comum, placeholders onde for preciso (cada um com `data-placeholder` e listado em `PLACEHOLDERS.md`).
- Público, trabalho e restrições: ver `PRODUCT.md`. Mundo visual fixado pelo regulamento ("manter o
  tema"): laboratório cartoon de `DESIGN.md`. Caminho: *whole surface inside an established world*,
  **code-led** (sem geração de imagem), sem roll (`concept-seed` indisponível: launcher não pode rodar).

## Derivação (estruturas dentro do mundo fixado, por ressonância)

Mecanismo: um dev que trata desenvolvimento com IA como experimento e publica o resultado, inclusive
o que deu errado. O rut agora inclui a própria fase 1 (frascos numa prateleira + etiquetas): repetir
isso maior seria a extrapolação segura.

1. **A página é um aparato encanado.** A abertura é um béquer do tamanho da tela com o título meio
   afundado na gosma; um cano sai do fundo dele e desce a página inteira, e a gosma corre pelo cano
   conforme a rolagem, enchendo cada coisa que encontra: tanques de espécime (projetos), pipetas
   graduadas (artigos, nível = minutos de leitura), um barril de descarte (o que deu errado), o tanque
   da cobaia (sobre). No fim o laboratório inunda (contato).
2. **Potências de dez:** a rolagem é o parafuso do microscópio, da bancada até a gota.
3. **Corte do laboratório subterrâneo:** andares em corte, uma sala por seção, elevador de gosma.
4. **Relatório de incidente:** a home como boletim de contenção de um vazamento.
5. **Mesa de reação:** o visitante mistura reagentes (tags) e a reação mostra artigos e projetos.
6. **Tabela periódica dos experimentos.** Recusada: virou clichê de portfólio.
7. **Prateleira da fase 1 em escala maior.** Recusada: é o rut desta fase.

Escolha: nº 1, por ressonância (é a única em que o conteúdo real move a matéria: status vira estado
do tanque, minutos viram nível da pipeta) e porque leva a fase 1 até o limite: o líquido sai do frasco.

Doações (disciplina, não roupa):
- *Da nº 4 (incidente):* honestidade de boletim. Ganha uma seção nova, **Descarte**, para os
  experimentos que não funcionaram (placeholder: o conteúdo ainda não existe).
- *Da nº 3 (corte):* a página é uma descida contínua; o cano é a espinha que costura as seções.
- *Da nº 2 (microscópio):* escala como narrativa: abre no tamanho da tela e fecha no tamanho da tela.

## Direction contract

**THESIS:** A home é um aparato só: um béquer do tamanho da tela com o título afundado na gosma, e um
cano que leva essa gosma pela página inteira, enchendo cada projeto, artigo e descarte até inundar o
contato. Recusa o hero com headline + ilustração ao lado e qualquer fileira de cards.

**OWN-WORLD:** Contorno ink grosso escalado ao objeto (6px no béquer, 5px nos tanques), sombra dura,
gosma como líquido que ocupa regiões inteiras (o mar do béquer, a inundação), alerta e plasma como
líquidos de status, vidro com brilho em traço, cano de três camadas (casca ink, vidro, gosma),
abraçadeiras, tampas aparafusadas, pipetas graduadas em mono, barril de descarte com fita de risco.
Placeholders com borda tracejada, grade gosma-soft e selo PLACEHOLDER em alerta.

**STORY:** O visitante vê o título meio afundado e mexe o cursor: a gosma segue. Rola e acompanha a
gosma descendo pelo cano; cada tanque enche no estado real do projeto; abre um projeto pela ficha;
lê o tempo de cada artigo na pipeta; vê o que deu errado no descarte; conhece a cobaia; chega no
contato com o laboratório inundado e manda um e-mail.

**FIRST VIEWPORT:** Desktop 1440×900: o béquer ocupa a tela abaixo do header, de borda a borda do
container, aberto em cima, fundo arredondado, escala graduada à direita. H1 em 6rem no topo; a
superfície da gosma corta a última linha do título; ~55% do béquer é gosma. Subtítulo e as ações
(Ver projetos, Ler artigos) afundados no pé do béquer. O cano sai pelo fundo, à esquerda.
Mobile 375: mesmo béquer em altura de tela, título em 5–6 linhas com a última afundada, ações
empilhadas no fundo. Ação primária: "Ver projetos".

**FORM:** Aparato encanado, posição 1 de 7. seed: none (unavailable). Interação assinatura: a gosma
do béquer segue o cursor (a superfície inclina para o lado do ponteiro com mola) e um clique pinga
uma gota que faz onda. Gramática de movimento: física de líquido ligada à rolagem; o cano enche com
a rolagem, cada consumidor enche quando a gosma chega, a inundação sobe no fim. Reduced motion:
tudo cheio e parado.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Decisões em aberto

- Conteúdo real ainda é placeholder do repositório (colchetes). Gravações de tela, foto, descarte e
  revisão por pares são placeholders desta versão (ver `PLACEHOLDERS.md`).
- Sem rasters nesta versão (tudo CSS/SVG), então não há proveniência de imagem a registrar.
