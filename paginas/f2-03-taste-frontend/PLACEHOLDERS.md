# Placeholders · f2-03-taste-frontend

Tudo que está aqui aparece na página com hachura diagonal, borda tracejada e uma etiqueta âmbar
"PLACEHOLDER" (ou, no meio do texto, um fundo âmbar com sublinhado tracejado), e tem o atributo
`data-placeholder` com a descrição curta. Nada disso é conteúdo real.

## Criados por esta versão

| # | O que é | Onde fica | O que produzir |
|---|---|---|---|
| 1 | Hipótese do experimento | Sala 01 · Bancada, dentro do caderno de bancada (a tela que a câmera afasta), campo "Hipótese" | Uma frase por projeto: o que você esperava que a IA resolvesse. Hoje só o projeto 01 aparece no caderno. |
| 2 | Vídeo de demonstração de cada projeto (1 por frasco) | Sala 02 · Estante, à direita da ficha aberta (some quando o projeto tem `capa`) | Vídeo 16:9, 20 a 40 s, sem som, em loop: a tela do projeto do primeiro clique ao resultado. MP4/WebM leve; ou uma `capa` no frontmatter do projeto. |
| 3 | Áudio do relatório mais novo | Sala 04 · Biblioteca, abaixo da lista de relatórios | MP3 de 8 a 15 min com você lendo o artigo mais novo (player com play e forma de onda). |
| 4 | Retrato | Sala 05 · Microscópio, no crachá | Foto 4:5, luz natural, fundo neutro, do peito para cima. Entra por `site.foto` em `src/config/site.ts` (o crachá troca sozinho). |
| 5 | Anos de código | Sala 05 · Microscópio, terceira medição ("[N]") | Um número: há quantos anos você programa. (Projetos e relatórios ao lado já são contados do conteúdo real.) |
| 6 a 11 | Seis ferramentas de IA | Sala 06 · Instrumentos, o quadro de sombras (cada contorno tracejado é uma vaga) | Para cada uma: logo oficial em SVG, o nome e "para que eu uso" em uma linha. Só ferramentas que você usa de verdade; pode ser menos de seis. |
| 12 e 13 | Dois depoimentos | Sala 06 · Instrumentos, coluna "Testemunhas do experimento" | Texto de 25 a 40 palavras de quem trabalhou com você, com nome, cargo, empresa e foto 1:1 (com autorização). |
| 14 | Status de disponibilidade | Saída de emergência, abaixo do e-mail | Uma linha, ex.: "Aberto a vagas e freelas a partir de março de 2027". |

## Que já vêm do `src/config/site.ts` (o site inteiro usa)

A página marca com o mesmo visual os textos que ainda estão entre colchetes na configuração, e eles somem
sozinhos quando forem preenchidos lá:

- `nomeCompleto` e `textos.pt.cargo` (no crachá);
- `textos.pt.bioCurta` (Sala 05);
- também aparecem sem marcação, por virem de outras partes do site: `textos.pt.area` no texto do hero,
  `tecnologias`, `email`, `redes` e os projetos e artigos de exemplo em `src/content/`.

## O que não é placeholder

- A placa "Este laboratório está há N dias sem publicar relatório" e o recorde são calculados das datas reais
  dos artigos (no navegador, no dia da visita).
- Os tubos de ensaio da bancada do hero são um por artigo publicado (até 6); os frascos da estante, um por
  projeto, com cor e nível pelo `status`.
- O diff no caderno de bancada é ilustração de interface (um trecho de `src/lib/content.ts`), não um registro.
