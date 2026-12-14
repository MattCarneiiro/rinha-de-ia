# Product

<!-- impeccable:product-schema 1 -->

> Escrito pelo competidor `02-impeccable` da Rinha de IA, sem entrevista: não havia ninguém para
> responder (pedido explícito: "não há cliente para confirmar nada"). Tudo aqui foi **inferido do
> repositório** (README, `src/config/site.ts`, `src/i18n/ui.ts`, `docs/decisoes-ui.md`,
> `docs/laboratorio-design.md`, `src/styles/tokens.css`) e vale só para esta pasta.

## Platform

web

## Users

*Inferido.* Quem chega na home de um dev que publica projetos e artigos sobre IA:

- **Recrutadores e líderes técnicos** avaliando se vale chamar para uma vaga ou freela. Chegam por
  link (LinkedIn, X, currículo), muitas vezes no celular, e decidem em segundos.
- **Outros devs** curiosos sobre como usar IA no desenvolvimento; vêm por um artigo e voltam pela
  lista de artigos e pelo RSS.

## Product Purpose

Portfólio + blog de artigos de um dev (MattCarneiiro) sobre **como ele usa IA no desenvolvimento: o
que funcionou, o que não funcionou e por quê** (texto de `site.textos.pt.descricao`). Sucesso: o
visitante entende em segundos o que o Matt faz, abre um projeto ou artigo, e quem quer contratar
encontra o contato.

## Positioning

*Inferido.* Não é "mais um portfólio": o diferencial declarado é a honestidade do relato,
inclusive o que deu errado. Cada projeto é tratado como um experimento com resultado, e os artigos
são os relatórios desses experimentos.

## Operating Context

- Projetos e artigos são MDX em `src/content/{projetos,artigos}/{pt,en}/`, lidos por
  `getProjetos(lang)` e `getArtigos(lang)`.
- Projeto: título, descrição, categoria, **status** (`no-ar` | `em-andamento` | `open-source`),
  stack, capa opcional, links de demo/código, destaque (máx. 3 na home), data, ordem.
- Artigo: título, descrição, data, tags (a primeira é o tema), tempo de leitura calculado.
- Site bilíngue (PT na raiz, EN em `/en`); a Rinha é só em português.

## Capabilities and Constraints

- Astro 7 + TypeScript + CSS puro; GSAP e Lenis já instalados. Sem dependências novas.
- Dois temas de cor (escuro padrão, claro via `[data-theme='light']`), sem flash (script em `BaseLayout`).
- Responsivo a partir de 360px, navegável por teclado, respeita `prefers-reduced-motion`.
- Conteúdo de exemplo ainda é placeholder (`[Nome do projeto 1]`, `[Tecnologia]`, e-mail e redes
  entre colchetes). Não inventar nada no lugar.

## Brand Commitments

Confirmados no repositório (tokens e `docs/decisoes-ui.md`, aprovados pelo Matt):

- **Tema: laboratório cartoon.** Contorno de 3px em `--ink`, sombra dura deslocada (`4px 4px 0`),
  gosma (`#b6ff3b`) como cor principal, plasma (`#ff3d8b`) e alerta (`#ffb020`) como apoios,
  grade de fundo, frasco Erlenmeyer com gosma e bolhas, fita de risco.
- **Status de projeto tem cor fixa**: no ar = gosma, em andamento = alerta, open source = plasma.
- **Tipos**: Bricolage Grotesque 700/800 (display), IBM Plex Sans (texto), JetBrains Mono (rótulos).
- **Voz**: direta, informal, em primeira pessoa ("Construo projetos com IA e escrevo sobre o que
  aprendo.", "Respondo todo mundo.").
- Logo em texto "MattCarneiiro" com ponto gosma.

## Evidence on Hand

- 3 projetos de exemplo (um de cada status), 3 artigos de exemplo, bio e tecnologias em placeholder.
- Sem foto (placeholder "MC"), sem capas de projeto, sem depoimentos, sem números de audiência.
  **Não fabricar** clientes, métricas, depoimentos ou resultados.

## Product Principles

1. Mostrar o trabalho, não descrever o trabalho: o estado real de cada projeto aparece sem precisar ler.
2. Honestidade de laboratório: resultado é resultado, inclusive "em andamento".
3. Conteúdo é a fonte da verdade: tudo que aparece vem do MDX, de `site.ts` ou de `ui.ts`.
4. Brincadeira com rigor: o cartoon é o tom, a leitura e a acessibilidade não são negociáveis.

## Accessibility & Inclusion

WCAG AA de contraste nos dois temas; status nunca só pela cor (sempre com texto); tudo operável
por teclado com foco visível em gosma; sem animação com `prefers-reduced-motion`.
