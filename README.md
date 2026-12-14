# Rinha de IA

Oito skills de design para agentes de IA refizeram a home do meu portfólio de dev, em três etapas, sem
ver o trabalho umas das outras. Este repositório guarda o que elas geraram (as páginas e os prints), a
comparação entre as ferramentas e o regulamento, para referência no artigo do blog.

**Campeã: [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)**, 2 × 1 sobre a
[gemini-frontend-design](https://github.com/google-gemini/demolab) na final.

**Ver as páginas: [mattcarneiiro.github.io/rinha-de-ia](https://mattcarneiiro.github.io/rinha-de-ia/)**

![As 19 versões da home, primeira tela no desktop, tema escuro](prints/mosaicos/capas-desktop-escuro.png)

## Como foi

- **Desafio**: refazer a home de um portfólio + blog de dev (Astro, tema de laboratório cartoon). O
  regulamento só pedia para manter o tema, sem dizer qual era.
- **Competidoras**: 7 skills e um grupo de controle (o mesmo modelo, sem skill). Todas rodaram no Claude
  Opus 5.5, cada uma num subagente próprio.
- **Etapas**:
  1. **Fase 1**: refazer a home. 8 competidoras, 4 classificadas.
  2. **Fase 2**: refazer a própria home "aumentando e extrapolando tudo", com placeholders. 2 classificadas.
  3. **Final (melhor de 3)**: cada finalista faz três homes, uma por conceito: Prática, Beleza e
     Animações e diferenciais.
- **Juiz**: eu, olhando as páginas no navegador.
- **Período**: 2 a 14 de dezembro de 2026.

O que cada skill fez bem e mal, o quadro comparativo e os achados estão no
[resumo](laboratorio/resumo.md). O regulamento entregue às competidoras está em
[regras](laboratorio/regras.md).

## Resultado

| Etapa | Competidora | Página | Resultado |
|---|---|---|---|
| Referência | Home original do site | [`original`](https://mattcarneiiro.github.io/rinha-de-ia/original/) | — |
| Fase 1 | frontend-design (Anthropic) | [`01-frontend-design`](https://mattcarneiiro.github.io/rinha-de-ia/01-frontend-design/) | eliminada |
| Fase 1 | impeccable (Paul Bakaus) | [`02-impeccable`](https://mattcarneiiro.github.io/rinha-de-ia/02-impeccable/) | classificada |
| Fase 1 | design-taste-frontend (Taste Skill) | [`03-taste-frontend`](https://mattcarneiiro.github.io/rinha-de-ia/03-taste-frontend/) | classificada |
| Fase 1 | gemini-frontend-design (Google) | [`04-gemini-frontend-design`](https://mattcarneiiro.github.io/rinha-de-ia/04-gemini-frontend-design/) | classificada |
| Fase 1 | ui-ux-pro-max | [`05-ui-ux-pro-max`](https://mattcarneiiro.github.io/rinha-de-ia/05-ui-ux-pro-max/) | classificada |
| Fase 1 | emil-design-eng (Emil Kowalski) | [`06-emil-design-eng`](https://mattcarneiiro.github.io/rinha-de-ia/06-emil-design-eng/) | eliminada |
| Fase 1 | apple-design (Emil Kowalski) | [`07-apple-design`](https://mattcarneiiro.github.io/rinha-de-ia/07-apple-design/) | eliminada |
| Fase 1 | Claude puro (grupo de controle, sem skill) | [`09-claude-puro`](https://mattcarneiiro.github.io/rinha-de-ia/09-claude-puro/) | eliminada |
| Fase 2 | impeccable | [`f2-02-impeccable`](https://mattcarneiiro.github.io/rinha-de-ia/f2-02-impeccable/) | eliminada |
| Fase 2 | design-taste-frontend | [`f2-03-taste-frontend`](https://mattcarneiiro.github.io/rinha-de-ia/f2-03-taste-frontend/) | eliminada |
| Fase 2 | gemini-frontend-design | [`f2-04-gemini-frontend-design`](https://mattcarneiiro.github.io/rinha-de-ia/f2-04-gemini-frontend-design/) | classificada |
| Fase 2 | ui-ux-pro-max | [`f2-05-ui-ux-pro-max`](https://mattcarneiiro.github.io/rinha-de-ia/f2-05-ui-ux-pro-max/) | classificada |
| Final · Prática | gemini-frontend-design | [`f3-04-1-pratica`](https://mattcarneiiro.github.io/rinha-de-ia/f3-04-1-pratica/) | **venceu** |
| Final · Prática | ui-ux-pro-max | [`f3-05-1-pratica`](https://mattcarneiiro.github.io/rinha-de-ia/f3-05-1-pratica/) | perdeu |
| Final · Beleza | gemini-frontend-design | [`f3-04-2-beleza`](https://mattcarneiiro.github.io/rinha-de-ia/f3-04-2-beleza/) | perdeu |
| Final · Beleza | ui-ux-pro-max | [`f3-05-2-beleza`](https://mattcarneiiro.github.io/rinha-de-ia/f3-05-2-beleza/) | **venceu** |
| Final · Animações | gemini-frontend-design | [`f3-04-3-animacao`](https://mattcarneiiro.github.io/rinha-de-ia/f3-04-3-animacao/) | perdeu |
| Final · Animações | ui-ux-pro-max | [`f3-05-3-animacao`](https://mattcarneiiro.github.io/rinha-de-ia/f3-05-3-animacao/) | **venceu** |

O número 08 ficou reservado para o superdesign, que não entrou (precisa de CLI própria e login).

## O que tem aqui

```
docs/          as páginas prontas para abrir no navegador (site estático, serve no GitHub Pages)
paginas/       o código que cada competidora escreveu, uma pasta por página
prints/
  capas/           primeira tela de cada página (bom para o blog)
  pagina-inteira/  a página inteira, do topo ao rodapé
  mosaicos/        todas as capas lado a lado
laboratorio/   resumo comparativo das ferramentas e regulamento
```

Os nomes dos prints seguem `<página>-<tela>-<tema>.png`: tela `desktop` (1440 × 900) ou `mobile`
(375 × 812), tema `escuro` ou `claro`.

## Ver as páginas

**Online**: a arena com todas as versões está em <https://mattcarneiiro.github.io/rinha-de-ia/>, publicada pelo GitHub Pages a partir da
pasta `docs/`.

**No computador**: as páginas usam módulos JavaScript, então precisam de um servidor (abrir o arquivo
direto não funciona). Na pasta do repositório:

```powershell
python -m http.server 8000 --directory docs
```

Depois abra `http://localhost:8000/`.

As páginas de animação (`f3-*-3-animacao`) e as das skills de movimento (`06-emil-design-eng`,
`07-apple-design`) quase não aparecem em print: vale abrir e mexer.

## Sobre o código das páginas

- **Não roda sozinho.** Cada pasta em `paginas/` é um componente Astro escrito dentro do site: usa o
  layout, os tokens de CSS, as fontes e o conteúdo do site. Fica aqui para leitura e referência; a
  versão que roda é a de `docs/`.
- **Conteúdo de exemplo.** O site ainda não tinha conteúdo real, então projetos, artigos e textos são
  placeholders. Na fase 2 e na final, as competidoras marcaram os delas com `data-placeholder` e listaram
  o que falta em `PLACEHOLDERS.md`.
- **Links para fora da Rinha.** Em `docs/`, os links para outras páginas do site (projetos, artigos,
  sobre, CV) foram desativados, porque essas páginas não fazem parte deste repositório.
- **Ajustes na cópia.** Os arquivos `.taste-skill/*.json` tinham caminhos da minha máquina; troquei o
  começo deles por `<site>`. Fora isso, o código é o que as competidoras entregaram.

## Ferramentas

| Skill | Autor | Versão usada |
|---|---|---|
| [frontend-design](https://github.com/anthropics/skills) | Anthropic | `6e83444` |
| [impeccable](https://github.com/pbakaus/impeccable) | Paul Bakaus | `bf73e7a` |
| [design-taste-frontend](https://github.com/Leonxlnx/taste-skill) | Leonxlnx | `952435f` |
| [gemini-frontend-design](https://github.com/google-gemini/demolab) | Google | `6a5e364` |
| [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Next Level Builder | `5b829a2` |
| [emil-design-eng](https://github.com/emilkowalski/skills) | Emil Kowalski | `f2a50de` |
| [apple-design](https://github.com/emilkowalski/skills) | Emil Kowalski | `f2a50de` |

As skills não estão neste repositório, só o que elas geraram. Código de terceiros que foi junto (o kit
de efeitos da Taste Skill, bibliotecas e fontes no site estático) está listado em
[THIRD-PARTY.md](THIRD-PARTY.md).
