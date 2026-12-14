/**
 * Comportamentos gerais da página: tema com transição suave, entrada do conteúdo em molas,
 * fita zebrada presa à rolagem, borda de rolagem sob o vidro, copiar e-mail e memória de idioma.
 */
import { MOLA, Mola, animar, menosMovimento } from './fisica';

/* ---------- Tema ---------- */
const COR_BARRA = { dark: '#0F1218', light: '#F3F0E7' } as const;

export function iniciarTema(): void {
  const raiz = document.documentElement;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

  const sincronizar = () => {
    const claro = raiz.dataset['theme'] === 'light';
    if (meta) meta.content = claro ? COR_BARRA.light : COR_BARRA.dark;
    document.querySelectorAll<HTMLButtonElement>('[data-tema]').forEach((b) => {
      b.setAttribute('aria-label', (claro ? b.dataset['paraEscuro'] : b.dataset['paraClaro']) ?? '');
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-tema]').forEach((botao) => {
    botao.addEventListener('click', () => {
      const proximo = raiz.dataset['theme'] === 'light' ? 'dark' : 'light';
      const aplicar = () => {
        raiz.dataset['theme'] = proximo;
        try {
          localStorage.setItem('theme', proximo);
        } catch {
          /* sem localStorage: segue sem lembrar */
        }
        sincronizar();
      };
      // Escuro ↔ claro sem salto de brilho: cross-fade curto (é só opacidade, vale com movimento reduzido).
      if ('startViewTransition' in document) document.startViewTransition(aplicar);
      else aplicar();
    });
  });

  sincronizar();
}

/* ---------- Entrada do conteúdo ---------- */
export function iniciarSurgimento(): void {
  const els = [...document.querySelectorAll<HTMLElement>('[data-surge]')];
  if (menosMovimento() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-dentro'));
    return;
  }

  const ativos = new Map<HTMLElement, { o: Mola; y: Mola }>();
  const laco = (dt: number): boolean => {
    for (const [el, m] of ativos) {
      const a = m.o.passo(dt);
      const b = m.y.passo(dt);
      el.style.opacity = Math.min(1, Math.max(0, m.o.valor)).toFixed(3);
      el.style.transform = el.dataset['surge'] === 'fade' ? '' : `translate3d(0, ${m.y.valor.toFixed(2)}px, 0)`;
      if (!a && !b) {
        el.style.opacity = '';
        el.style.transform = '';
        ativos.delete(el);
      }
    }
    return ativos.size > 0;
  };

  const io = new IntersectionObserver(
    (entradas) => {
      let ordem = 0;
      for (const entrada of entradas) {
        // Entra quando aparece, ou se a rolagem já passou dele (pulo por âncora, rolagem rápida).
        if (!entrada.isIntersecting && entrada.boundingClientRect.top > 0) continue;
        const el = entrada.target as HTMLElement;
        io.unobserve(el);
        const atraso = ordem++ * 70;
        window.setTimeout(() => {
          el.classList.add('is-dentro');
          ativos.set(el, { o: new Mola(0, MOLA.entrada, 0.002).ir(1), y: new Mola(28, MOLA.entrada, 0.05).ir(0) });
          animar(laco);
        }, atraso);
      }
    },
    { rootMargin: '0px 0px -6% 0px' },
  );
  els.forEach((el) => io.observe(el));
}

/* ---------- Fita zebrada: anda junto com a rolagem (1:1, nunca sozinha) ---------- */
export function iniciarFita(): void {
  const fitas = [...document.querySelectorAll<HTMLElement>('[data-fita]')];
  if (!fitas.length || menosMovimento()) return;
  const periodo = 40 * Math.SQRT2; // listras de 20+20px a 45°
  let pedido = 0;
  const desenhar = () => {
    pedido = 0;
    const deslocamento = -((scrollY * 0.6) % periodo);
    for (const f of fitas) f.style.transform = `translate3d(${deslocamento.toFixed(2)}px, 0, 0)`;
  };
  addEventListener(
    'scroll',
    () => {
      if (!pedido) pedido = requestAnimationFrame(desenhar);
    },
    { passive: true },
  );
  desenhar();
}

/* ---------- Borda de rolagem: o desfoque sob o vidro só existe quando há conteúdo por baixo ---------- */
export function iniciarBordaDeRolagem(): void {
  const raiz = document.documentElement;
  let pedido = 0;
  const atualizar = () => {
    pedido = 0;
    raiz.classList.toggle('apl-rolou', scrollY > 8);
    const fim = innerHeight + scrollY >= document.documentElement.scrollHeight - 8;
    raiz.classList.toggle('apl-fim', fim);
  };
  addEventListener(
    'scroll',
    () => {
      if (!pedido) pedido = requestAnimationFrame(atualizar);
    },
    { passive: true },
  );
  atualizar();
}

/* ---------- Copiar e-mail: retorno de conclusão no mesmo quadro (visual + vibração) ---------- */
export function iniciarCopiar(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-copiar]').forEach((botao) => {
    const texto = botao.dataset['copiar'] ?? '';
    const aviso = document.querySelector<HTMLElement>('[data-copiar-aviso]');
    let volta = 0;
    botao.addEventListener('click', async () => {
      let estado: 'copiado' | 'erro' = 'copiado';
      try {
        await navigator.clipboard.writeText(texto);
        navigator.vibrate?.(12);
      } catch {
        estado = 'erro';
      }
      botao.dataset['estado'] = estado;
      if (aviso) aviso.textContent = botao.dataset[estado === 'copiado' ? 'rotuloCopiado' : 'rotuloErro'] ?? '';
      clearTimeout(volta);
      volta = window.setTimeout(() => {
        botao.dataset['estado'] = '';
        if (aviso) aviso.textContent = '';
      }, 2000);
    });
  });
}

/* ---------- Âncoras internas: rolagem suave só quando a pessoa clica (scrollTo do resto fica instantâneo) ---------- */
export function iniciarAncoras(): void {
  document.addEventListener('click', (e) => {
    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const alvo = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!alvo) return;
    e.preventDefault();
    alvo.scrollIntoView({ behavior: menosMovimento() ? 'auto' : 'smooth', block: 'start' });
    history.pushState(null, '', link.hash);
    // Foco vai junto, para teclado e leitor de tela continuarem dali.
    if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
    alvo.focus({ preventScroll: true });
  });
}

/* ---------- Idioma: quem escolheu EN volta direto para /en (mesmo comportamento do site) ---------- */
export function iniciarIdioma(): void {
  document.addEventListener('click', (e) => {
    const link = (e.target as Element | null)?.closest<HTMLElement>('[data-idioma]');
    if (!link) return;
    try {
      localStorage.setItem('lang', link.dataset['idioma'] ?? 'pt');
    } catch {
      /* sem localStorage */
    }
  });
}
