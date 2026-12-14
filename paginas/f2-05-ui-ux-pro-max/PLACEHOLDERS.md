# Placeholders · f2-05-ui-ux-pro-max ("Instalação 05")

Todos têm `data-placeholder` no HTML. Na tela aparecem com contorno tracejado, listras de interdição e a
etiqueta amarela **PLACEHOLDER · TIPO** (blocos, via `Vazio.astro`) ou como texto entre colchetes com
listras e contorno tracejado (trechos curtos, classe `.ph`). Nas telas de câmera, como "Sem sinal".

| # | O que é | Onde fica | O que o dono precisa produzir |
|---|---------|-----------|-------------------------------|
| 1 | Vídeo da CAM 01 | Térreo (hero), monitor grande "Cam 01 · Bancada" | Vídeo 16:9 (1920×1080), loop de 6–10 s, mudo: Matt trabalhando na bancada (mãos, teclado, tela com código). Precisa de botão de pausa e de parar fora da tela/movimento reduzido. |
| 2 | Foto da CAM 03 | Térreo (hero), monitor "Cam 03 · Corredor" (some no celular) | Foto 4:3 (1200×900, JPG/WebP) do setup: mesa, monitores, café. |
| 3 | Anos de bancada | Térreo, painel de leituras | Número real de anos programando profissionalmente. |
| 4 | Espécime de cada projeto (×3) | Subsolo −1, dentro de cada tanque | Capa 4:5 (800×1000, WebP) ou vídeo curto mudo de 6 s do projeto em uso. Se o projeto ganhar `capa` no MDX, ela entra no lugar automaticamente. |
| 5 | Resultado de cada projeto (×3) | Subsolo −1, base de cada tanque | Uma métrica real por projeto (nº + unidade): usuários, estrelas, tempo economizado etc. |
| 6 | Próximo artigo (REG na fila) | Subsolo −2, última linha do formulário contínuo | Título do próximo artigo (até 70 caracteres) e uma frase de teaser. |
| 7 | Newsletter | Subsolo −2, coluna "Receber o diário" | Escolher o serviço e trazer o formulário: 1 campo de e-mail, botão e texto de consentimento. (O RSS ao lado já é real.) |
| 8 | Retrato "Espécime: Matt" | Subsolo −3, centro da anatomia | Retrato 3:4 (900×1200, JPG/WebP), de jaleco e óculos de proteção, fundo liso, recorte na altura do peito. |
| 9 | Gravação 001 · Apresentação | Subsolo −3, abaixo da bio | Áudio de 30–45 s na voz do Matt (MP3/OGG) + transcrição em texto. O player hoje é só a forma (play tracejado e onda falsa). |
| 10 | Relatos das cobaias (×3) | Subsolo −3, "Relatos das cobaias" | Depoimentos reais de 2–3 frases (o problema, o resultado), com nome, cargo, empresa e foto 1:1 de cada pessoa, com autorização. |
| 11 | Credenciais (×5 logos) | Subsolo −3, faixa "Instalações por onde passei" | Logos de empresas/clientes em SVG monocromático (área de 160×48), com autorização de uso. |
| 12 | Tempo de resposta | Subsolo −4 (contato), abaixo das redes | Tempo médio real de resposta por e-mail (ex.: "até 24 horas úteis"). |
| 13 | Conversa por vídeo | Subsolo −4 (contato), abaixo das redes | Link de agendamento (Cal.com, Calendly ou similar) para conversa de 30 min. |

Não são placeholders desta versão, mas vêm do `src/config/site.ts` e do conteúdo, que ainda estão com
`[colchetes]`: nome dos projetos/artigos, área, cargo, bio, tecnologias (os "órgãos" da anatomia), e-mail e redes.
