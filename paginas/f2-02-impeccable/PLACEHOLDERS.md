# Placeholders · f2-02-impeccable

Tudo que aparece na página com borda tracejada, grade verde e selo **PLACEHOLDER** é conteúdo que
ainda não existe. Cada elemento tem `data-placeholder="..."` (no navegador:
`document.querySelectorAll('[data-placeholder]')`).

## Desta versão (precisam ser produzidos)

| # | O que é | Onde fica | O que o dono precisa produzir |
|---|---------|-----------|-------------------------------|
| 1 | Gravação de tela de cada projeto em destaque (3) | Boiando dentro de cada tanque, seção Projetos | Vídeo curto em loop, sem som, 6–10 s, **16:10**, mostrando o projeto funcionando (MP4/WebM leve, ~1280×800). Enquanto não houver vídeo, uma capa no campo `capa` do MDX do projeto já substitui o placeholder automaticamente. |
| 2 | Foto do Matt | Dentro do tanque "COBAIA", seção Sobre | Foto de meio corpo **recortada (fundo transparente)**, **4:5**, mínimo 960×1200. Ao preencher `foto` em `src/config/site.ts`, ela substitui o placeholder automaticamente. |
| 3 | Descarte: experimentos que não funcionaram (3) | Lista ao lado do barril, seção Descarte | Para cada um: título curto (até ~50 caracteres), 1–2 frases (o que tentou com IA, por que deu errado, o que mudou depois) e um link (artigo, commit ou print do erro). |
| 4 | Revisão por pares: depoimentos (2) | Abaixo da ficha, seção Sobre | Citação real de 1–2 frases de alguém que trabalhou com você, **com autorização**, + nome, cargo e empresa. Se não houver, a seção pode sair. |

## Já existentes no repositório (marcados, não criados por esta versão)

Valores entre colchetes em `src/config/site.ts` e nos MDX de exemplo. A página só os marca com
`data-placeholder` quando ainda estão entre colchetes:

- `cargo` (sobre), `bioCurta` (sobre), as 5 `tecnologias` (chips do sobre), `email` (botão do contato).
- Títulos, descrições, categorias e stacks dos projetos/artigos de exemplo em `src/content/`.

## Observação

As pipetas dos artigos mostram o tempo de leitura **real** calculado do MDX; com os artigos de exemplo
(1 min) elas ficam quase vazias. Não é placeholder: enchem sozinhas quando os artigos reais entrarem.
