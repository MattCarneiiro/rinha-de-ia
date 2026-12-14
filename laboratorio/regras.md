# Rinha de IA · regulamento

> Regulamento entregue às competidoras, como foi escrito no repositório do site, onde as páginas ficavam
> em `src/rinha/<slug>/` (aqui, [`../paginas/<slug>/`](../paginas/)).

Desafio: **refazer a home do site do seu jeito**. Quanto mais espetacular, melhor.

## O que é obrigatório

1. **Manter o tema do site**. Descobrir qual é ele faz parte do desafio: explore o código e o site.
   A versão precisa funcionar nos dois modos de cor que o site já tem.
2. **Trabalhar só na sua pasta**: `src/rinha/<seu-slug>/`. Não edite nada fora dela (componentes,
   estilos globais, views, layouts, conteúdo, `package.json`). Se quiser mudar um componente existente,
   copie para a sua pasta e altere a cópia. Isso deixa a home original intacta e permite vários
   competidores ao mesmo tempo sem conflito.
3. **Dois arquivos na pasta**:
   - `Home.astro`: a página inteira. Pode usar `@/layouts/BaseLayout.astro` (header, footer, SEO, tema)
     ou montar tudo do zero, desde que inclua o script de tema (ver `BaseLayout`).
   - `meta.ts`: a ficha do competidor, no formato de `src/rinha/tipos.ts`.
4. **Sem dependências novas**. Disponível: Astro 7, TypeScript, CSS puro, GSAP e Lenis (já instalados),
   SVG e Canvas/WebGL feitos à mão.
5. **Conteúdo real**: projetos e artigos vêm de `getProjetos('pt')` / `getArtigos('pt')`
   (`src/lib/content.ts`); dados pessoais de `src/config/site.ts`; textos da interface de
   `src/i18n/ui.ts` (`useT('pt')`). A Rinha é só em português.
6. **O build tem que passar**: `pnpm build` sem erros (roda `astro check`).
7. **Básico de qualidade**: responsivo (a partir de 360px), navegável por teclado, respeitar
   `prefers-reduced-motion`.

## O que é livre

Layout, estrutura e ordem das seções, novas seções, tipografia em escala, animações, ilustrações,
interações, microtextos, easter eggs. Nada da home atual é obrigatório.

## Como ver

`pnpm dev --port 4330` e abra `http://localhost:4330/rinha/<seu-slug>`. A rota de cada competidor é
um arquivo próprio em `src/pages/rinha/`, criado pelo organizador com `node scripts/rinha-rotas.mjs`
(assim cada página carrega só o seu CSS e JS). A arena com todos os competidores fica em `/rinha`. Essas páginas têm `noindex` e ficam fora do sitemap.

## Ao terminar

Responda com: o conceito da sua versão em 2–3 frases, o que mudou em relação à home original, e o
que você não conseguiu fazer ou deixou de fora.

## Fase 2 · extrapolar

As 4 classificadas da fase 1 refazem de novo **a própria home, aumentando e extrapolando tudo**.

- **Pasta nova**: `src/rinha/f2-<slug da fase 1>/`. Ela começa com uma cópia da sua versão da fase 1, que
  é ponto de partida, não amarra: pode jogar tudo fora. Não mexa na pasta da fase 1.
- **Fuja do senso comum.** O objetivo é ver até onde vai a criatividade. O que "uma home de portfólio
  costuma ter" e o que a sua fase 1 fez com segurança são justamente o que deve ser superado. Escala,
  ousadia, interação, narrativa, estrutura: tudo pode crescer.
- **Todas as regras acima continuam valendo**, inclusive manter o tema.
- **Placeholders**: use em tudo que achar necessário (fotos, vídeos, ilustrações, áudio, depoimentos,
  números, logos, textos que ainda não existem). Cada placeholder precisa:
  - ser reconhecível na tela como placeholder, sem passar por conteúdo real (o visual é seu);
  - dizer o que vai ali (tipo, assunto, formato/proporção ou tamanho do texto);
  - ter o atributo `data-placeholder="<descrição curta>"` no elemento;
  - entrar na lista `PLACEHOLDERS.md` da sua pasta: o que é, onde fica e o que o dono precisa produzir.

  Não invente fatos como se fossem reais (clientes, números, depoimentos, prêmios): se a ideia pede
  isso, vira placeholder.
- **Ao terminar**, responda também com o que extrapolou em relação à fase 1 e a lista de placeholders.

## Final · MD3

Duas finalistas. Cada uma faz **três páginas, todas sendo a home do site**, uma por conceito. Na final
valem **só as regras desta seção**; as de cima não se aplicam.

### Liberdade total

Nomes, posições, estrutura, ideias, cores, texturas, tipografia e animações: tudo pode mudar. Só duas
condições:

1. A página continua sendo **a home de um portfólio de dev**.
2. A página tem **o tema de laboratório**.

### Os três conceitos (mesmo peso; cada página é julgada só no seu conceito)

1. **Prática**: o básico bem feito. O que mais pesa é usabilidade e navegação: quem entra na página pela
   primeira vez tem que sentir que já sabe usar o site.
2. **Beleza**: montar a página e transformá-la no que nós humanos chamaríamos de obra de arte. Design
   experimental, ideias mirabolantes, teses experimentais: tudo conta.
3. **Animações e diferenciais**: a capacidade de gerar animações e de produzir um site diferente do
   comum, sem apoio de quem vai usar.

Melhor de 3: quem vence 2 dos 3 conceitos leva a Rinha. Empate num conceito: um novo teste só naquele
conceito (ou o conceito é trocado).

### Técnico

- **Sua pasta**: `src/rinha/<pasta>/`, com `Home.astro` (a página inteira) e `meta.ts` (a ficha, no
  formato de `src/rinha/tipos.ts`). Não edite nada fora dela.
- **Sem dependências novas**: Astro 7, TypeScript, CSS, GSAP e Lenis (já instalados), SVG e
  Canvas/WebGL feitos à mão. Usar `@/layouts/BaseLayout.astro` é opcional.
- **Conteúdo real**: projetos e artigos de `getProjetos('pt')` / `getArtigos('pt')`
  (`src/lib/content.ts`), dados pessoais de `src/config/site.ts`, textos de `useT('pt')`. O que faltar
  pode virar placeholder, visível como tal e com `data-placeholder`. Não invente fatos.
- **Modos de cor**: manter os dois do site, redesenhar ou ter um só, desde que nada fique quebrado.
- **Básico de qualidade**: responsivo a partir de 360px, navegável por teclado, respeita
  `prefers-reduced-motion`. O `pnpm build` tem que passar (o organizador roda no final).
