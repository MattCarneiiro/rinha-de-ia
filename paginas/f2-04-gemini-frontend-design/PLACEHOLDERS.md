# Placeholders · fase 2 · gemini-frontend-design

Todo placeholder da página tem `data-placeholder` e aparece na tela com borda tracejada, hachura diagonal
e o rótulo "Placeholder · <tipo>". Textos entre [colchetes] que vêm de `src/config/site.ts` e do conteúdo
(projetos, artigos, tecnologias) não estão aqui: já são os placeholders do próprio site.

| # | O que é | Onde fica | O que o dono precisa produzir |
|---|---------|-----------|-------------------------------|
| 1–3 | Vídeo de demo de cada projeto (`vídeo: Demo em loop, 16:9, sem som`) | "Funcionou.": a tela que boia dentro de cada pote | Um clipe por projeto em destaque, 16:9, 6 a 10 s em loop, sem som (MP4/WebM leve, ou um print 16:9 como capa). Se o projeto tiver `capa` no MDX, a imagem entra no lugar sozinha. |
| 4 | Número de experimentos que falharam (`Número: total de experimentos que falharam`) | "Não funcionou.": no texto de abertura, "[N]" | Um número real (quantos experimentos deram errado até hoje). |
| 5–7 | Relatórios de falha 1, 2 e 3 (`Relatório de experimento que falhou N`) | "Não funcionou.": os três cartões tracejados ao lado do frasco-bomba | Para cada um: nome do experimento, o que tentou (1 frase, com a ferramenta de IA), por que deu errado (1 a 2 frases) e o que aprendeu (1 frase). Se houver artigo sobre o caso, um link. |
| 8 | Retrato (`foto: Retrato seu, vertical 4:5, fundo liso, mínimo 1200 × 1500 px`) | "Oi, eu sou o Matt.": dentro da redoma de vidro | Foto vertical 4:5, fundo liso, mínimo 1200 × 1500 px. Basta preencher `foto` em `src/config/site.ts` que ela substitui o placeholder. |
| 9 | "Agora no reator" (`Texto: o que você está testando agora, 1 frase`) | "Oi, eu sou o Matt.": linha abaixo da bio | 1 frase sobre o que está testando agora (ferramenta, ideia, experimento da semana). |
| 10 | Áudio de apresentação (`Áudio: apresentação em voz, 20 a 30 s, MP3`) | "Oi, eu sou o Matt.": o player tracejado com a forma de onda | Gravação de 20 a 30 s se apresentando, MP3 (ou M4A), voz limpa. Vira um `<audio>` com controles. |
| 11–13 | Depoimentos 1, 2 e 3 (`Depoimento N: texto, nome, cargo e foto`) | "Revisão por pares.": os três pareceres | Para cada um: depoimento real de 2 a 3 frases, nome, cargo e empresa, com autorização para publicar. |
| 14–16 | Foto de cada revisor (`foto: Rosto, 1:1`) | "Revisão por pares.": o círculo no topo de cada parecer | Foto de rosto 1:1 de quem deu o depoimento, mínimo 240 × 240 px. |

Observação: a linha "O que diz quem já trabalhou comigo, sem edição." só faz sentido com os depoimentos reais
no lugar; se não houver, a seção inteira pode sair.
