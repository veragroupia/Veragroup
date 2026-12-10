import {T, t0De, totalDe, type Variante} from '../lib/tempo';
import type {Cena} from './cenas/tipos';
import {GanchoA} from './cenas/GanchoA';
import {GanchoB} from './cenas/GanchoB';
import {Logo} from './cenas/Logo';
import {NaoAcontece} from './cenas/NaoAcontece';
import {Fibra} from './cenas/Fibra';
import {NaoPara} from './cenas/NaoPara';
import {Ultra} from './cenas/Ultra';
import {Pegadinha} from './cenas/Pegadinha';
import {SaltoItu} from './cenas/SaltoItu';
import {Desde} from './cenas/Desde';
import {Combo} from './cenas/Combo';
import {Mega} from './cenas/Mega';
import {Canais} from './cenas/Canais';
import {Preco} from './cenas/Preco';
import {Cta} from './cenas/Cta';
import {Final} from './cenas/Final';

/** Cenas do miolo em quadros relativos ao T0: [id, de, ate, fundo, componente]. */
type Def = [string, number, number, Cena['fundo'], Cena['C']];
const MIOLO: Def[] = [
  ['logo', 0, 39, 'claro', Logo],
  ['naoAcontece', 39, 73, 'escuro', NaoAcontece],
  ['fibra', 73, 104, 'claro', Fibra],
  ['naoPara', 104, 204, 'escuro', NaoPara],
  ['ultra', 204, 231, 'claro', Ultra],
  ['pegadinha', 231, 273, 'escuro', Pegadinha],
  ['saltoItu', 273, 301, 'claro', SaltoItu],
  ['desde', 301, 344, 'escuro', Desde],
  ['combo', 344, 381, 'claro', Combo],
  ['mega', 381, 424, 'escuro', Mega],
  ['canais', 424, 478, 'claro', Canais],
  ['preco', 478, 585, 'escuro', Preco],
  ['cta', 585, 636, 'verde', Cta],
  ['final', 636, 737, 'claro', Final],
];

export const roteiro = (v: Variante): Cena[] => {
  const t0 = t0De(v);
  const gancho: Cena[] =
    v === 'A'
      ? [
          {id: 'ganchoA', de: 0, ate: T.ganchoA.corte, fundo: 'claro', base: 0, C: GanchoA},
          {id: 'travou', de: T.ganchoA.corte, ate: t0, fundo: 'escuro', base: 0, C: GanchoA},
        ]
      : [{id: 'ganchoB', de: 0, ate: t0, fundo: 'escuro', base: 0, C: GanchoB}];
  const miolo = MIOLO.map(([id, de, ate, fundo, C], i) => ({
    id,
    de: de + t0,
    ate: i === MIOLO.length - 1 ? totalDe(v) : ate + t0,
    fundo,
    base: t0,
    C,
  }));
  return [...gancho, ...miolo];
};

export const cenaEm = (cenas: Cena[], f: number) => cenas.find((c) => f >= c.de && f < c.ate) ?? cenas[cenas.length - 1];
