/** Ficha de cada competidor da Rinha de IA (src/rinha/<slug>/meta.ts). */
export interface Competidor {
  /** Nome que aparece na arena, ex.: "Skill frontend-design". */
  nome: string;
  /** Tipo da ferramenta. */
  tipo: 'original' | 'skill' | 'agente' | 'conector' | 'outro';
  /** Data do round, AAAA-MM-DD. */
  data: string;
  /** Uma ou duas frases sobre a proposta da versão. */
  resumo: string;
  /** Ordem na arena; menor aparece primeiro. */
  ordem?: number;
  /** Fase da Rinha (1 se omitida). A original não tem fase. 3 = final. */
  fase?: 1 | 2 | 3;
  /** Só na final: o conceito da página. */
  conceito?: 'pratica' | 'beleza' | 'animacao';
}
