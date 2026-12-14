/**
 * Motor da página "Reação em cadeia": liga reator, tubulação, estações e ebulição.
 * Tudo que é criado aqui é desfeito na função de limpeza (troca de página do ClientRouter).
 */
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { criarEbulicao, type Ebulicao } from './ebulicao';
import { criarReator, type Reator } from './reator';
import { criarTubo } from './tubo';

gsap.registerPlugin(SplitText);

const SINAIS = '01#%&*+=<>/?';

function embaralhar(el: HTMLElement, duracao: number): gsap.core.Tween {
  const final = el.dataset['texto'] ?? el.textContent ?? '';
  const estado = { p: 0 };
  return gsap.to(estado, {
    p: 1,
    duration: duracao,
    ease: 'none',
    onUpdate: () => {
      const n = Math.floor(estado.p * final.length);
      let s = final.slice(0, n);
      for (let i = n; i < final.length; i++) s += final[i] === ' ' ? ' ' : SINAIS[Math.floor(Math.random() * SINAIS.length)];
      el.textContent = s;
    },
    onComplete: () => {
      el.textContent = final;
    },
  });
}

function respingo(valvula: HTMLElement): void {
  for (let k = 0; k < 9; k++) {
    const gota = document.createElement('span');
    gota.className = 'rx-respingo';
    gota.setAttribute('aria-hidden', 'true');
    valvula.appendChild(gota);
    const ang = (k / 9) * Math.PI * 2 + Math.random() * 0.5;
    const d = 26 + Math.random() * 22;
    gsap.fromTo(
      gota,
      { x: 0, y: 0, scale: 0.6 + Math.random() * 0.6, opacity: 1 },
      { x: Math.cos(ang) * d, y: Math.sin(ang) * d + 10, scale: 0.15, opacity: 0, duration: 0.7, ease: 'power3.out', onComplete: () => gota.remove() },
    );
  }
  gsap.fromTo(valvula, { scale: 1.4 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.35)' });
}

export function iniciar(raiz: HTMLElement): () => void {
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ponteiroFino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const limpezas: (() => void)[] = [];
  const ouvir = <K extends keyof HTMLElementEventMap>(el: HTMLElement, tipo: K, fn: (e: HTMLElementEventMap[K]) => void) => {
    el.addEventListener(tipo, fn);
    limpezas.push(() => el.removeEventListener(tipo, fn));
  };
  const ctx = gsap.context(() => {}, raiz);
  raiz.classList.add(reduzido ? 'rx-estatico' : 'rx-vivo');

  /* ---------- Entrada do hero: as palavras pingam e o "IA" enche de gosma ---------- */
  if (!reduzido) {
    ctx.add(() => {
      const tl = gsap.timeline({ delay: 0.1 });
      tl.fromTo(
        raiz.querySelectorAll('[data-palavra]'),
        { y: -64, opacity: 0, rotate: () => gsap.utils.random(-10, 10), scaleY: 1.25, scaleX: 0.85 },
        { y: 0, opacity: 1, rotate: 0, scaleY: 1, scaleX: 1, duration: 0.75, stagger: 0.05, ease: 'back.out(2.2)' },
      )
        .fromTo(raiz.querySelectorAll('[data-marca]'), { '--enche': '0%' }, { '--enche': '100%', duration: 0.8, ease: 'power2.inOut' }, '-=0.35')
        .fromTo(raiz.querySelectorAll('[data-hero-depois]'), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: 'power3.out' }, '-=0.7')
        .fromTo(raiz.querySelectorAll('[data-hero-reator]'), { y: 40, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'expo.out' }, 0.15);
    });
  }
  raiz.classList.add('rx-solto');

  /* ---------- Reator ---------- */
  const figura = raiz.querySelector<HTMLElement>('[data-reator]');
  const gotasEl = raiz.querySelector<HTMLElement>('[data-leitura="gotas"]');
  const agitEl = raiz.querySelector<HTMLElement>('[data-leitura="agitacao"]');
  let reator: Reator | null = null;
  if (figura) {
    reator = criarReator(figura, {
      estatico: reduzido,
      onLeitura: (gotas, agitacao) => {
        if (gotasEl) gotasEl.textContent = String(gotas).padStart(2, '0');
        if (agitEl) agitEl.textContent = `${agitacao}%`;
      },
    });
    if (reator) limpezas.push(() => reator?.destruir());
  }
  const pingar = raiz.querySelector<HTMLButtonElement>('[data-acao="pingar"]');
  const pausar = raiz.querySelector<HTMLButtonElement>('[data-acao="pausar"]');
  if (pingar) ouvir(pingar, 'click', () => reator?.adicionar());
  if (pausar) {
    ouvir(pausar, 'click', () => {
      const pausado = pausar.getAttribute('aria-pressed') !== 'true';
      pausar.setAttribute('aria-pressed', String(pausado));
      const rotulo = pausar.querySelector('[data-rotulo]');
      if (rotulo) rotulo.textContent = pausado ? 'Retomar' : 'Pausar';
      reator?.pausar(pausado);
    });
  }

  /* ---------- Ebulição (estação 04) ---------- */
  const erlen = raiz.querySelector<HTMLElement>('[data-ebulicao]');
  let ebulicao: Ebulicao | null = null;
  if (erlen) {
    ebulicao = criarEbulicao(erlen, {
      estatico: reduzido,
      onCalor: (c) => {
        (erlen.parentElement ?? erlen).style.setProperty('--calor', c.toFixed(2));
        const leitura = raiz.querySelector('[data-leitura="calor"]');
        if (leitura) leitura.textContent = `${Math.round(c * 100)}%`;
      },
    });
    if (ebulicao) limpezas.push(() => ebulicao?.destruir());
  }
  const chapa = raiz.querySelector<HTMLButtonElement>('[data-acao="chapa"]');
  if (chapa) {
    ouvir(chapa, 'click', () => {
      const ligada = chapa.getAttribute('aria-pressed') !== 'true';
      chapa.setAttribute('aria-pressed', String(ligada));
      const rotulo = chapa.querySelector('[data-rotulo]');
      if (rotulo) rotulo.textContent = ligada ? 'Chapa ligada' : 'Chapa desligada';
      ebulicao?.ligar(ligada);
    });
  }
  const email = raiz.querySelector<HTMLElement>('[data-email]');
  if (email && !reduzido) {
    const esquenta = () => ebulicao?.calor(1);
    const esfria = () => ebulicao?.calor(0.35);
    ouvir(email, 'pointerenter', esquenta);
    ouvir(email, 'pointerleave', esfria);
    ouvir(email, 'focus', esquenta);
    ouvir(email, 'blur', esfria);
  }

  /* ---------- Botão de contato magnético (um foco por tela) ---------- */
  const ima = raiz.querySelector<HTMLElement>('[data-ima]');
  if (ima && !reduzido && ponteiroFino) {
    const xTo = gsap.quickTo(ima, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(ima, 'y', { duration: 0.45, ease: 'power3.out' });
    const zona = ima.parentElement ?? ima;
    ouvir(zona, 'pointermove', (e) => {
      const r = ima.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.28);
    });
    ouvir(zona, 'pointerleave', () => {
      gsap.to(ima, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)', overwrite: true });
    });
  }

  /* ---------- Amostras: o líquido balança com o movimento do ponteiro ---------- */
  if (!reduzido) {
    raiz.querySelectorAll<HTMLElement>('[data-amostra]').forEach((card) => {
      const liq = card.querySelector<HTMLElement>('[data-liquido]');
      if (!liq) return;
      let ux = 0;
      let ut = 0;
      const volta = () => gsap.to(liq, { rotation: 0, duration: 1.8, ease: 'elastic.out(1, 0.2)' });
      ouvir(card, 'pointermove', (e) => {
        const agora = performance.now();
        if (ut) {
          const vx = (e.clientX - ux) / Math.max(agora - ut, 8);
          gsap.to(liq, { rotation: gsap.utils.clamp(-14, 14, vx * 10), duration: 0.25, ease: 'power2.out', overwrite: true, onComplete: volta });
        }
        ux = e.clientX;
        ut = agora;
      });
      ouvir(card, 'pointerleave', () => {
        ut = 0;
      });
      ouvir(card, 'focusin', () => {
        gsap.fromTo(liq, { rotation: 10 }, { rotation: 0, duration: 1.6, ease: 'elastic.out(1, 0.22)', overwrite: true });
      });
    });
  }

  /* ---------- Sismógrafo: pico do gráfico ↔ linha da lista ---------- */
  const linhas = [...raiz.querySelectorAll<HTMLElement>('[data-linha]')];
  const picos = [...raiz.querySelectorAll<HTMLElement>('[data-pico]')];
  linhas.forEach((linha, i) => {
    const marcar = (on: boolean) => {
      linha.classList.toggle('is-foco', on);
      picos[i]?.classList.toggle('is-foco', on);
    };
    ouvir(linha, 'pointerenter', () => marcar(true));
    ouvir(linha, 'pointerleave', () => marcar(false));
    ouvir(linha, 'focusin', () => marcar(true));
    ouvir(linha, 'focusout', () => marcar(false));
  });

  /* ---------- Reação de cada estação quando a gosma chega ---------- */
  const ativar = (i: number) => {
    const sec = raiz.querySelector<HTMLElement>(`[data-estacao="${i}"]`);
    if (!sec) return;
    sec.classList.add('is-ativa');
    const valvula = sec.querySelector<HTMLElement>('[data-no]');
    const proveta = raiz.querySelector<HTMLElement>(`[data-marca-estacao="${i}"]`);
    proveta?.classList.add('is-ativa');
    if (reduzido) {
      if (i === 4) ebulicao?.encher(0);
      return;
    }
    ctx.add(() => {
      if (valvula && valvula.classList.contains('valvula')) respingo(valvula);
      const tl = gsap.timeline();
      const titulo = sec.querySelector<HTMLElement>('[data-titulo]');
      if (titulo) {
        const split = SplitText.create(titulo, { type: 'words,chars', charsClass: 'rx-char' });
        tl.from(split.chars, { yPercent: 120, opacity: 0, rotateX: -70, duration: 0.6, stagger: 0.025, ease: 'expo.out' }, 0);
      }
      tl.fromTo(
        sec.querySelectorAll('[data-entra]'),
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: 'power3.out', clearProps: 'opacity,transform' },
        0.08,
      );

      if (i === 1) {
        tl.fromTo(sec.querySelectorAll('[data-nivel]'), { yPercent: 100 }, { yPercent: 0, duration: 1.1, stagger: 0.12, ease: 'elastic.out(1, 0.6)' }, 0.25);
        tl.fromTo(sec.querySelectorAll('[data-onda]'), { xPercent: 0 }, { xPercent: -50, duration: 1.8, ease: 'power2.out' }, 0.25);
        tl.fromTo(sec.querySelectorAll('[data-liquido]'), { rotation: -9 }, { rotation: 0, duration: 1.6, stagger: 0.12, ease: 'elastic.out(1, 0.25)' }, 0.3);
      }
      if (i === 2) {
        const traco = sec.querySelector<SVGPathElement>('[data-sismo-traco]');
        const pena = sec.querySelector<HTMLElement>('[data-sismo-pena]');
        if (traco && pena) {
          // O traço é uma função de x: revelar da esquerda para a direita = desenhar.
          const comp = traco.getTotalLength();
          const amostras: { x: number; y: number }[] = [];
          for (let k = 0; k <= 400; k++) {
            const pt = traco.getPointAtLength((k / 400) * comp);
            amostras.push({ x: pt.x, y: pt.y });
          }
          const yEm = (x: number) => {
            let lo = 0;
            let hi = amostras.length - 1;
            while (hi - lo > 1) {
              const mid = (lo + hi) >> 1;
              if (amostras[mid]!.x < x) lo = mid;
              else hi = mid;
            }
            const a = amostras[lo]!;
            const b = amostras[hi]!;
            return b.x === a.x ? a.y : a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
          };
          const est = { p: 0 };
          tl.fromTo(
            est,
            { p: 0 },
            {
              p: 1,
              duration: 1.5,
              ease: 'power1.inOut',
              onUpdate: () => {
                traco.style.clipPath = `inset(0 ${((1 - est.p) * 100).toFixed(2)}% 0 0)`;
                pena.style.left = `${est.p * 100}%`;
                pena.style.top = `${(yEm(est.p * 1000) / 200) * 100}%`;
              },
              onComplete: () => {
                traco.style.clipPath = 'none';
              },
            },
            0.15,
          );
          picos.forEach((pico) => {
            const x = Number(pico.dataset['x'] ?? 0) / 100;
            tl.fromTo(pico, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2.5)' }, 0.15 + x * 1.5);
          });
        }
      }
      if (i === 3) {
        sec.querySelectorAll<HTMLElement>('[data-embaralha]').forEach((el) => tl.add(embaralhar(el, 0.9), 0.15));
        tl.fromTo(sec.querySelectorAll('[data-elemento]'), { rotateY: -90, opacity: 0 }, { rotateY: 0, opacity: 1, duration: 0.6, stagger: 0.07, ease: 'back.out(1.6)' }, 0.35);
      }
      if (i === 4) {
        ebulicao?.encher(1.1);
      }
    });
  };

  /* ---------- Tubulação + proveta de progresso ---------- */
  const nivel = raiz.querySelector<HTMLElement>('[data-proveta]');
  const barra = raiz.querySelector<HTMLElement>('[data-barra]');
  const marcas = [...raiz.querySelectorAll<HTMLElement>('[data-marca-estacao]')];
  let marcasChave = '';
  const tubo = criarTubo(raiz, {
    estatico: reduzido,
    onAtivar: ativar,
    onProgresso: (f, pos) => {
      nivel?.style.setProperty('--nivel', f.toFixed(4));
      barra?.style.setProperty('--nivel', f.toFixed(4));
      const chave = pos.map((p) => p.toFixed(3)).join();
      if (chave !== marcasChave) {
        marcasChave = chave;
        marcas.forEach((m) => {
          const i = Number(m.dataset['marcaEstacao']);
          m.style.setProperty('--pos', (pos[i] ?? 0).toFixed(4));
        });
      }
    },
  });
  if (tubo) limpezas.push(() => tubo.destruir());
  else for (let i = 1; i <= 4; i++) ativar(i);

  /* ---------- Troca de tema: a nova cor inunda a página a partir do botão ---------- */
  const html = document.documentElement;
  const temaMudou = new MutationObserver(() => {
    reator?.recolorir();
    ebulicao?.recolorir();
  });
  temaMudou.observe(html, { attributes: true, attributeFilter: ['data-theme'] });
  limpezas.push(() => temaMudou.disconnect());

  if (!reduzido && 'startViewTransition' in document) {
    const aoTema = (e: MouseEvent) => {
      const botao = (e.target as Element | null)?.closest<HTMLElement>('[data-theme-toggle]');
      if (!botao) return;
      e.stopImmediatePropagation();
      const r = botao.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const proximo = html.dataset['theme'] === 'light' ? 'dark' : 'light';
      html.classList.add('rx-inunda');
      const vt = document.startViewTransition(() => {
        html.dataset['theme'] = proximo;
        try {
          localStorage.setItem('theme', proximo);
        } catch {
          /* sem localStorage: só não persiste */
        }
        document.querySelectorAll<HTMLElement>('[data-theme-toggle]').forEach((b) => {
          b.setAttribute('aria-label', (proximo === 'light' ? b.dataset['labelDark'] : b.dataset['labelLight']) ?? '');
        });
      });
      vt.ready
        .then(() => {
          html.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] },
            { duration: 750, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
          );
        })
        .catch(() => {});
      vt.finished.finally(() => html.classList.remove('rx-inunda')).catch(() => {});
    };
    window.addEventListener('click', aoTema, true);
    limpezas.push(() => window.removeEventListener('click', aoTema, true));
  }

  return () => {
    limpezas.forEach((f) => f());
    ctx.revert();
    raiz.classList.remove('rx-vivo', 'rx-estatico', 'rx-solto');
  };
}
