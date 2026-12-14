# Surface brief · home (`/rinha/02-impeccable`)

Arquivo de trabalho do método impeccable (surface brief). Não é importado pela página.

## Escopo e modo

- Superfície: a home inteira (hero, projetos em destaque, artigos recentes, sobre, contato).
- Modo: **Experience** (portfólio: o trabalho lidera desde a primeira dobra), com uma ação clara
  de Persuade no fim (contato).
- Público, trabalho, prova e restrições: ver `PRODUCT.md` desta pasta.

## O que já é verdade (new-work §1)

O mundo visual está **estabelecido e fixado pelo brief** ("manter o tema"): laboratório cartoon,
tokens de `src/styles/tokens.css`, contorno 3px ink, sombra dura, gosma/plasma/alerta, Bricolage +
Plex + JetBrains Mono, dois temas. Pela regra "a brief-pinned world pins the world, not its softest
rendition", o que muda é a composição da home; o material do mundo fica, e vai mais fundo.
Caminho: *Create a whole surface inside an established world*. Sem geração de imagem: **code-led**.

## Derivação (new-work-world §1–3, adaptado: estruturas dentro do mundo fixado)

- Mecanismo único: um dev que trata desenvolvimento com IA como **experimento** e publica o
  resultado, inclusive o que deu errado.
- Cena real: recrutador ou dev abrindo um link no celular ou no notebook do trabalho, decidindo em segundos.
- A página que a categoria sempre entrega (o rut): headline + ilustração ao lado + fileira de 3 cards
  iguais + lista + card de sobre + contato. É exatamente a home original.
- O oposto previsível: portfólio-terminal (CLI fake) ou lista de texto brutalista.

Estruturas, em ordem de ressonância:

1. **Prateleira de frascos**: cada projeto em destaque é um frasco numa prateleira; o estado físico
   do frasco *é* o status (cheio e fervendo = no ar; enchendo sob um conta-gotas = em andamento;
   rolha saltada e transbordando = open source). Etiquetas penduradas na prateleira levam o texto.
2. **Caderno de laboratório**: protocolo hipótese → método → resultado em papel milimetrado.
3. **Aparelho de destilação**: um tubo de vidro atravessa a página e a gosma desce com o scroll até o béquer do contato.
4. **Tabela periódica dos experimentos**: cada projeto/artigo vira um elemento.
5. **Estante de tubos de ensaio** para artigos, altura do líquido = tempo de leitura.
6. Placas de risco (diamante NFPA) por projeto. *Recusada*: as notas seriam alegações inventadas.
7. Painel de controle de reator. *Recusada*: fantasia de ferramenta, nada a ver com o conteúdo.

Roll (`concept-seed`): **indisponível** (o launcher não pode rodar neste laboratório). Escolha feita
por ressonância: a nº 1 é a única que mostra um dado real do conteúdo (status) sem precisar ler.

Doações das que perderam (disciplina, não roupa):
- *Da nº 2 (caderno)*: a lista de artigos vira uma folha de caderno com margem, datas na margem e
  medidas em mono (data, minutos de leitura); nada de decoração além do papel.
- *Da nº 3 (destilação)*: um único momento de movimento orquestrado (o líquido entrando), em vez de
  revelar cada seção do mesmo jeito.

## Direction contract

**THESIS:** A home é a prateleira do laboratório: cada projeto em destaque é um frasco cujo estado
físico mostra o status, e as etiquetas penduradas na prateleira carregam o texto. Recusa o padrão
headline + ilustração ao lado + fileira de cards iguais.

**OWN-WORLD:** Parede de azulejos de laboratório (a grade da marca em escala de azulejo) sobre
`--surface`; prateleira de largura total com contorno ink e sombra dura; frascos em geometria SVG
com traço ink grosso; líquidos por status: gosma (no ar), alerta (em andamento), plasma (open
source); etiquetas de papel com furo e barbante; caderno com margem plasma; crachá do pesquisador.
Bricolage 800 nos títulos, Plex no texto, JetBrains Mono só para medidas e códigos (datas, minutos,
códigos de amostra P-01, status).

**STORY:** O visitante entende numa olhada que o Matt constrói com IA e publica resultados; lê o
estado de cada projeto pelo frasco; abre um projeto pela etiqueta; desce para o caderno e abre um
artigo; conhece o Matt no crachá; manda um e-mail.

**FIRST VIEWPORT:** Desktop 1440×900: H1 em display grande ocupando ~2/3 à esquerda, subtítulo e
as duas ações (Ver projetos em gosma, Ler artigos contorno) à direita alinhados à base do título;
abaixo, os três frascos de alturas diferentes em pé na prateleira, que corta a tela de ponta a ponta
com "Projetos", a legenda de status e "Ver todos" na borda; o topo das etiquetas aparece na dobra.
Mobile 375: título, subtítulo, ações; a prateleira com os três frascos pequenos lado a lado; as
etiquetas empilhadas abaixo, cada uma pendurada na anterior. Ação primária: "Ver projetos".

**FORM:** Prateleira de frascos, posição 1 de 7 na minha lista. seed: none (unavailable).
Interação assinatura: **agitar o frasco**: passar o mouse ou focar uma etiqueta (ou o frasco)
inclina o frasco, o líquido fica nivelado e balança, e a fervura aumenta. Gramática de movimento:
física de líquido; um momento orquestrado no carregamento (os frascos enchem até o nível, em
sequência) e loops só onde o status diz que algo está acontecendo (bolhas, gota, transbordo).
Com reduced motion: estado final parado.

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Decisões em aberto

- Conteúdo é placeholder; os frascos funcionam com qualquer número de 1 a 3 destaques (0 = aviso de prateleira vazia).
