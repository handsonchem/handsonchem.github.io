// Share links: the molecule is encoded in the URL so a teacher can send one structure to a class.
import { isKnownElement } from '../engine/elements';
import { PRESETS } from '../engine/presets';
import type { BondOrder, MoleculeInput } from '../engine/types';

export const PUBLIC_URL = 'https://rahulk462.github.io/HandsOn-Chem/';

type Packed = { n?: string; c: number; a: [string, number, number][]; b: [number, number, number][] };

export function encodeMolecule(m: MoleculeInput): string {
  const index = new Map(m.atoms.map((a, i) => [a.id, i]));
  const packed: Packed = {
    n: m.name,
    c: m.charge,
    a: m.atoms.map((a) => [a.element, Math.round(a.pos2d[0]), Math.round(a.pos2d[1])]),
    b: m.bonds.map((b) => [index.get(b.a)!, index.get(b.b)!, b.order]),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(packed));
  let bin = '';
  bytes.forEach((x) => (bin += String.fromCharCode(x)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeMolecule(s: string): MoleculeInput | null {
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const p = JSON.parse(new TextDecoder().decode(bytes)) as Packed;
    if (!Array.isArray(p.a) || !Array.isArray(p.b) || p.a.length > 80) return null;
    if (!p.a.every(([el]) => typeof el === 'string' && isKnownElement(el))) return null;
    const atoms = p.a.map(([element, x, y], i) => ({ id: `s${i}`, element, pos2d: [Number(x) || 0, Number(y) || 0] as [number, number] }));
    const bonds = p.b
      .filter(([i, j, o]) => atoms[i] && atoms[j] && i !== j && [1, 2, 3].includes(o))
      .map(([i, j, o], k) => ({ id: `sb${k}`, a: atoms[i].id, b: atoms[j].id, order: o as BondOrder }));
    return { atoms, bonds, charge: Math.max(-3, Math.min(3, Math.round(Number(p.c) || 0))), name: typeof p.n === 'string' ? p.n.slice(0, 60) : undefined };
  } catch {
    return null;
  }
}

/** Where share links point: this page when it is served from the web, otherwise the public GitHub Pages copy. */
function baseUrl(): string {
  try {
    const { protocol, origin, pathname } = window.location;
    if ((protocol === 'https:' || protocol === 'http:') && window.self === window.top) return origin + pathname;
  } catch {
    /* sandboxed frame */
  }
  return PUBLIC_URL;
}

export function shareLink(m: MoleculeInput, presetKey: string | null, opts: { hide: boolean; predict: boolean }): string {
  const params = new URLSearchParams();
  if (presetKey && PRESETS.some((p) => p.key === presetKey)) params.set('p', presetKey);
  else params.set('m', encodeMolecule(m));
  if (opts.predict) params.set('predict', '1');
  else if (opts.hide) params.set('hide', '1');
  return `${baseUrl()}?${params.toString()}#build`;
}

export type StartState = { molecule?: MoleculeInput; presetKey?: string; predict: boolean; hide: boolean; lesson: boolean };

export function readStartState(): StartState {
  const out: StartState = { predict: false, hide: false, lesson: false };
  try {
    const q = new URLSearchParams(window.location.search);
    const p = q.get('p');
    if (p && PRESETS.some((x) => x.key === p)) out.presetKey = p;
    const m = q.get('m');
    if (m) out.molecule = decodeMolecule(m) ?? undefined;
    out.predict = q.get('predict') === '1';
    out.hide = q.get('hide') === '1';
    out.lesson = q.get('lesson') === 'unit2';
  } catch {
    /* no URL access */
  }
  return out;
}
