import type { CSSProperties, ReactNode } from 'react';

/*
 * Short animated previews of each experiment, drawn on the graphite stage.
 * At rest a scene shows its finished picture. With `run`, every element replays
 * its entrance on a shared clock (delays in --d), so the experiment happens in order.
 */

const INK = '#e9ecf1';
const MUTED = '#8790a0';
const RULE = '#333a47';
const RED = '#ff6b6b';
const BLUE = '#7d97ff';
const YELLOW = '#ffd43b';
const GREEN = '#69db7c';
const H_WHITE = '#f1f3f5';
const COPPER = '#ffa94d';
const ZINC = '#aab4c3';
const PINK = '#f783ac';

type V = Record<string, string | number>;
const at = (d: number, extra: V = {}) => ({ '--d': `${d}s`, ...extra }) as CSSProperties;

export type SceneProps = { run: boolean };

function Frame({ run, label, children }: { run: boolean; label: string; children: ReactNode }) {
  return (
    <svg className={run ? 'scene run' : 'scene'} viewBox="0 0 600 380" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

function Atom({ x, y, r, fill, label, dark }: { x: number; y: number; r: number; fill: string; label?: string; dark?: boolean }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={fill} />
      <circle cx={x - r * 0.32} cy={y - r * 0.34} r={r * 0.32} fill="#fff" opacity={0.28} />
      {label && (
        <text x={x} y={y} className="atom-t" style={{ fontSize: Math.max(11, r * 0.75) }} fill={dark ? '#14171d' : '#fff'}>
          {label}
        </text>
      )}
    </>
  );
}

/* Unit 1: light knocks an electron out of sodium; the spectrum fills in shell by shell. */
export function PesScene({ run }: SceneProps) {
  const peaks = [
    { x: 292, h: 58, sub: '1s', e: '104', c: BLUE, d: 1.5 },
    { x: 404, h: 58, sub: '2s', e: '6.84', c: BLUE, d: 1.85 },
    { x: 458, h: 170, sub: '2p', e: '3.67', c: RED, d: 2.2 },
    { x: 548, h: 29, sub: '3s', e: '0.50', c: BLUE, d: 2.55 },
  ];
  const shell = (r: number, n: number, off: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = off + (i / n) * Math.PI * 2;
      return <circle key={`${r}-${i}`} cx={120 + r * Math.cos(a)} cy={196 + r * Math.sin(a)} r={4} fill={INK} />;
    });
  return (
    <Frame run={run} label="Light knocks an electron out of a sodium atom, and its photoelectron spectrum appears peak by peak: 1s, 2s, 2p and 3s.">
      <g className="a-fade" style={at(0)}>
        {[28, 54, 80].map((r) => (
          <circle key={r} cx={120} cy={196} r={r} fill="none" stroke={RULE} strokeWidth={1.5} />
        ))}
        <circle cx={120} cy={196} r={13} fill="#c9cfda" />
        {shell(28, 2, 0.4)}
        {shell(54, 8, 0.2)}
      </g>
      <path className="a-draw photon" style={at(0.3, { '--t': '0.7s' })} pathLength={1} d="M14 40 q8 -10 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" transform="rotate(48 14 40)" />
      <g className="a-move" style={at(0.95, { '--dx': '-64px', '--dy': '74px', '--t': '0.8s' })}>
        <circle cx={240} cy={64} r={5} fill={YELLOW} />
        <text x={252} y={60} className="sl" fill={YELLOW} textAnchor="start">
          e⁻
        </text>
      </g>
      <text x={120} y={314} className="sl" fill={INK}>
        Na
      </text>
      <text x={120} y={336} className="sl small" fill={MUTED}>
        1s² 2s² 2p⁶ 3s¹
      </text>

      <path className="a-draw" style={at(1.1)} pathLength={1} d="M262 300 H580" stroke={MUTED} strokeWidth={2} fill="none" />
      {peaks.map((p) => (
        <g key={p.sub}>
          <path className="a-grow-y" style={at(p.d)} d={`M${p.x - 18} 300 C${p.x - 7} 300 ${p.x - 7} ${300 - p.h} ${p.x} ${300 - p.h} C${p.x + 7} ${300 - p.h} ${p.x + 7} 300 ${p.x + 18} 300 Z`} fill={p.c} />
          <text className="a-fade sl" style={at(p.d + 0.3)} x={p.x} y={286 - p.h} fill={INK}>
            {p.sub}
          </text>
          <text className="a-fade sl small" style={at(p.d + 0.3)} x={p.x} y={322} fill={MUTED}>
            {p.e}
          </text>
        </g>
      ))}
      <text className="a-fade sl small" style={at(1.2)} x={421} y={352} fill={MUTED}>
        Binding energy (MJ/mol)
      </text>
    </Frame>
  );
}

/* Unit 2: a Lewis structure of water becomes its bent 3D shape and net dipole. */
export function BuildScene({ run }: SceneProps) {
  return (
    <Frame run={run} label="The Lewis structure of water turns into its bent 3D shape, with lone pairs, a 104.5 degree angle and a net dipole arrow.">
      <g className="lewis-mini">
        <line className="a-draw" style={at(0.3)} pathLength={1} x1={92} y1={190} x2={128} y2={190} />
        <line className="a-draw" style={at(0.45)} pathLength={1} x1={172} y1={190} x2={208} y2={190} />
        <text className="a-pop" style={at(0)} x={150} y={190}>
          O
        </text>
        <text className="a-pop" style={at(0.1)} x={76} y={190}>
          H
        </text>
        <text className="a-pop" style={at(0.15)} x={224} y={190}>
          H
        </text>
        <g className="a-fade" style={at(0.75)} fill={INK}>
          <circle cx={143} cy={163} r={3.2} />
          <circle cx={157} cy={163} r={3.2} />
          <circle cx={143} cy={217} r={3.2} />
          <circle cx={157} cy={217} r={3.2} />
        </g>
      </g>
      <path className="a-fade" style={at(1.05)} d="M268 190 H318 M306 180 L318 190 L306 200" stroke={MUTED} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />

      <g className="a-fade" style={at(1.85)}>
        <ellipse cx={422} cy={110} rx={19} ry={34} transform="rotate(-32 422 110)" className="lobe" />
        <ellipse cx={478} cy={110} rx={19} ry={34} transform="rotate(32 478 110)" className="lobe" />
      </g>
      <line className="a-draw" style={at(1.45)} pathLength={1} x1={450} y1={165} x2={392} y2={238} stroke="#c9cfda" strokeWidth={11} strokeLinecap="round" />
      <line className="a-draw" style={at(1.5)} pathLength={1} x1={450} y1={165} x2={508} y2={238} stroke="#c9cfda" strokeWidth={11} strokeLinecap="round" />
      <g className="a-pop" style={at(1.3)}>
        <Atom x={450} y={165} r={36} fill={RED} label="O" />
      </g>
      <g className="a-pop" style={at(1.4)}>
        <Atom x={392} y={238} r={22} fill={H_WHITE} label="H" dark />
      </g>
      <g className="a-pop" style={at(1.45)}>
        <Atom x={508} y={238} r={22} fill={H_WHITE} label="H" dark />
      </g>
      <path className="a-draw" style={at(2.4)} pathLength={1} d="M425 197 A40 40 0 0 0 475 197" stroke={YELLOW} strokeWidth={2} fill="none" />
      <text className="a-fade sl small" style={at(2.6)} x={450} y={226} fill={YELLOW}>
        104.5°
      </text>
      <g className="a-grow-y" style={at(2.1)}>
        <path d="M566 286 V158 M556 172 L566 156 L576 172 M556 270 H576" stroke={YELLOW} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <text className="a-fade sl small" style={at(2.4)} x={566} y={308} fill={YELLOW}>
        net dipole
      </text>
      <text className="a-fade sl" style={at(2.8)} x={450} y={300} fill={INK}>
        Bent and polar
      </text>
    </Frame>
  );
}

/* Unit 3: water molecules drift together and lock into hydrogen bonds. */
type Water = { x: number; y: number; rot: number };
function waterH(w: Water, side: 1 | -1) {
  const a = ((side === 1 ? 38 : 142) + w.rot) * (Math.PI / 180);
  return { x: w.x + 46 * Math.cos(a), y: w.y + 46 * Math.sin(a), a };
}
export function ForcesScene({ run }: SceneProps) {
  const ws: Water[] = [
    { x: 118, y: 196, rot: -38 },
    { x: 300, y: 222, rot: -53 },
    { x: 478, y: 172, rot: -80 },
  ];
  const bonds = [0, 1].map((i) => {
    const h = waterH(ws[i], 1);
    const o = ws[i + 1];
    const dx = o.x - h.x;
    const dy = o.y - h.y;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    return { x1: h.x + ux * 20, y1: h.y + uy * 20, x2: o.x - ux * 32, y2: o.y - uy * 32, h, o };
  });
  const enter = [
    { d: 0, dx: 0 },
    { d: 0.35, dx: 90 },
    { d: 0.85, dx: 120 },
  ];
  return (
    <Frame run={run} label="Three water molecules drift together. Each δ+ hydrogen lines up with the δ− oxygen of the next, forming hydrogen bonds.">
      {ws.map((w, i) => {
        const h1 = waterH(w, 1);
        const h2 = waterH(w, -1);
        return (
          <g key={i} className={i === 0 ? 'a-pop' : 'a-move'} style={at(enter[i].d, { '--dx': `${enter[i].dx}px`, '--dy': '0px', '--t': '1s' })}>
            <line x1={w.x} y1={w.y} x2={h1.x} y2={h1.y} stroke="#c9cfda" strokeWidth={9} />
            <line x1={w.x} y1={w.y} x2={h2.x} y2={h2.y} stroke="#c9cfda" strokeWidth={9} />
            <Atom x={w.x} y={w.y} r={28} fill={RED} label="O" />
            <Atom x={h1.x} y={h1.y} r={16} fill={H_WHITE} label="H" dark />
            <Atom x={h2.x} y={h2.y} r={16} fill={H_WHITE} label="H" dark />
          </g>
        );
      })}
      {bonds.map((b, i) => (
        <g key={i}>
          <line className="a-fade hbond" style={at(1.7 + i * 0.45)} x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} />
          <text className="a-fade sl small" style={at(1.55 + i * 0.45)} x={b.h.x} y={b.h.y - 24} fill={BLUE}>
            δ+
          </text>
          <text className="a-fade sl small" style={at(1.55 + i * 0.45)} x={b.o.x - 8} y={b.o.y - 40} fill={RED}>
            δ−
          </text>
        </g>
      ))}
      <text className="a-fade sl" style={at(2.5)} x={300} y={340} fill={GREEN}>
        hydrogen bonds
      </text>
    </Frame>
  );
}

/* Unit 5: A and B collide in a box; products build up as the [A] curve falls. */
function seeded(n: number) {
  let s = n;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
export function KineticsScene({ run }: SceneProps) {
  const rnd = seeded(7);
  const singles = Array.from({ length: 12 }, (_, i) => ({
    x: 60 + rnd() * 280,
    y: 70 + rnd() * 250,
    dx: (rnd() - 0.5) * 70,
    dy: (rnd() - 0.5) * 70,
    t: 0.9 + rnd() * 1.2,
    c: i % 2 ? RED : BLUE,
  }));
  const pairs = [
    { x: 110, y: 120, d: 0.9 },
    { x: 260, y: 270, d: 1.7 },
    { x: 300, y: 110, d: 2.5 },
    { x: 90, y: 280, d: 3.3 },
    { x: 200, y: 190, d: 4.1 },
  ].map((p) => ({ ...p, dx: (rnd() - 0.5) * 50, dy: (rnd() - 0.5) * 50, t: 1.1 + rnd() }));
  const curve = (f: (u: number) => number) =>
    Array.from({ length: 41 }, (_, i) => {
      const u = i / 40;
      return `${i ? 'L' : 'M'}${(420 + u * 150).toFixed(1)} ${(310 - f(u) * 220).toFixed(1)}`;
    }).join(' ');
  return (
    <Frame run={run} label="Blue A and red B particles move in a box. When they collide hard enough they make grey product, and a graph shows A falling as product rises.">
      <rect x={30} y={44} width={340} height={300} rx={12} fill="#181c23" stroke={RULE} strokeWidth={1.5} />
      {singles.map((p, i) => (
        <g key={i} className="drift" style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--t': `${p.t}s` } as CSSProperties}>
          <circle cx={p.x} cy={p.y} r={7} fill={p.c} />
        </g>
      ))}
      {pairs.map((p, i) => (
        <g key={`p${i}`} className="drift" style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--t': `${p.t}s` } as CSSProperties}>
          <circle className="a-gone" style={at(p.d)} cx={p.x + 13} cy={p.y} r={7} fill={RED} opacity={0} />
          <circle className="a-turn" style={at(p.d)} cx={p.x} cy={p.y} r={10} fill="#9aa3b2" />
          <circle className="a-flash" style={at(p.d)} cx={p.x + 6} cy={p.y} r={14} fill="none" stroke={YELLOW} strokeWidth={2} opacity={0} />
        </g>
      ))}
      <path d="M420 70 V310 H576" stroke={MUTED} strokeWidth={1.5} fill="none" />
      <path className="a-draw" style={at(0.4, { '--t': '4.4s' })} pathLength={1} d={curve((u) => 0.92 * Math.exp(-2.6 * u))} stroke={BLUE} strokeWidth={3} fill="none" />
      <path className="a-draw" style={at(0.4, { '--t': '4.4s' })} pathLength={1} d={curve((u) => 0.92 * (1 - Math.exp(-2.6 * u)))} stroke="#9aa3b2" strokeWidth={3} fill="none" />
      <text x={432} y={62} className="sl small" fill={BLUE} textAnchor="start">
        [A]
      </text>
      <text x={566} y={92} className="sl small" fill="#9aa3b2" textAnchor="end">
        product
      </text>
      <text x={498} y={334} className="sl small" fill={MUTED}>
        time
      </text>
    </Frame>
  );
}

/* Units 6 and 9: H₂ + Cl₂ → 2 HCl as break-then-make on an energy ladder. */
function Pair({ x, y, a, b }: { x: number; y: number; a: [string, number, string]; b: [string, number, string] }) {
  return (
    <>
      <Atom x={x} y={y} r={a[1]} fill={a[0]} label={a[2]} dark={a[0] === H_WHITE} />
      <Atom x={x + a[1] + b[1] - 4} y={y} r={b[1]} fill={b[0]} label={b[2]} dark={b[0] === H_WHITE} />
    </>
  );
}
export function EnergyScene({ run }: SceneProps) {
  const H: [string, number, string] = [H_WHITE, 9, 'H'];
  const Cl: [string, number, string] = [GREEN, 14, 'Cl'];
  return (
    <Frame run={run} label="Energy diagram for hydrogen plus chlorine. Breaking bonds takes 679 kJ, making two H–Cl bonds releases 862 kJ, so ΔH is −183 kJ.">
      <path d="M36 350 V40 M28 52 L36 38 L44 52" stroke={MUTED} strokeWidth={1.5} fill="none" />
      <text x={22} y={200} className="sl small" fill={MUTED} transform="rotate(-90 22 200)">
        Energy
      </text>
      <line x1={190} y1={234} x2={570} y2={234} stroke={RULE} strokeDasharray="4 5" className="a-fade" style={at(3.2)} />

      <line className="a-draw" style={at(0)} pathLength={1} x1={62} y1={234} x2={190} y2={234} stroke={INK} strokeWidth={3} />
      <g className="a-pop" style={at(0.3)}>
        <Pair x={82} y={212} a={H} b={H} />
        <Pair x={130} y={210} a={Cl} b={Cl} />
      </g>
      <g className="a-grow-y" style={at(0.85)}>
        <path d="M212 228 V80 M203 94 L212 78 L221 94" stroke={RED} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <text className="a-fade sl small" style={at(1)} x={198} y={130} textAnchor="end" fill={RED}>
        break bonds
      </text>
      <text className="a-fade sl small" style={at(1)} x={198} y={150} textAnchor="end" fill={RED}>
        +679 kJ
      </text>

      <line className="a-draw" style={at(1.3)} pathLength={1} x1={234} y1={72} x2={380} y2={72} stroke={INK} strokeWidth={3} />
      <g className="a-pop" style={at(1.45)}>
        <Atom x={256} y={52} r={9} fill={H_WHITE} label="H" dark />
        <Atom x={284} y={52} r={9} fill={H_WHITE} label="H" dark />
        <Atom x={318} y={50} r={14} fill={GREEN} label="Cl" />
        <Atom x={356} y={50} r={14} fill={GREEN} label="Cl" />
      </g>
      <g className="a-grow-down" style={at(1.95)}>
        <path d="M400 78 V298 M391 284 L400 300 L409 284" stroke={BLUE} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <text className="a-fade sl small" style={at(2.15)} x={414} y={150} textAnchor="start" fill={BLUE}>
        make bonds
      </text>
      <text className="a-fade sl small" style={at(2.15)} x={414} y={170} textAnchor="start" fill={BLUE}>
        −862 kJ
      </text>

      <line className="a-draw" style={at(2.5)} pathLength={1} x1={424} y1={306} x2={570} y2={306} stroke={INK} strokeWidth={3} />
      <g className="a-pop" style={at(2.7)}>
        <Pair x={446} y={284} a={H} b={Cl} />
        <Pair x={510} y={284} a={H} b={Cl} />
      </g>
      <text className="a-fade sl" style={at(3.3)} x={497} y={340} fill={INK}>
        ΔH = −183 kJ
      </text>
    </Frame>
  );
}

/* Unit 7: N₂O₄ ⇌ 2NO₂. Molecules split and rejoin; both curves level off where Q = K, then a stress makes them shift. */
export function EquilibriumScene({ run }: SceneProps) {
  const rnd = seeded(11);
  const BROWN = COPPER;
  const dimers = [
    { x: 90, y: 110 },
    { x: 250, y: 290 },
    { x: 170, y: 200 },
    { x: 300, y: 120 },
    { x: 80, y: 270 },
  ].map((p, i) => ({ ...p, split: i < 3, d: 0.8 + i * 0.5, dx: (rnd() - 0.5) * 50, dy: (rnd() - 0.5) * 50, t: 1.1 + rnd() }));
  const X = (u: number) => 420 + u * 156;
  const Y = (c: number) => 310 - c * 230;
  const curve = (f: (u: number) => number) =>
    Array.from({ length: 61 }, (_, i) => {
      const u = i / 60;
      return `${i ? 'L' : 'M'}${X(u).toFixed(1)} ${Y(f(u)).toFixed(1)}`;
    }).join(' ');
  const kick = 0.62;
  // Stoichiometric: N₂O₄ falls by half as much as NO₂ rises, and both return to Q = K after the NO₂ is added.
  const a = (u: number) => (u < kick ? 0.36 + 0.36 * Math.exp(-u * 9) : 0.4 - 0.04 * Math.exp(-(u - kick) * 14));
  const b = (u: number) => (u < kick ? 0.72 * (1 - Math.exp(-u * 9)) : 0.76 + 0.08 * Math.exp(-(u - kick) * 14));
  return (
    <Frame run={run} label="Pale N₂O₄ molecules split into brown NO₂ and some rejoin. On the graph both concentrations level off at equilibrium, where Q equals K; when NO₂ is added, the mixture shifts back.">
      <rect x={30} y={44} width={340} height={300} rx={12} fill="#181c23" stroke={RULE} strokeWidth={1.5} />
      {dimers.map((p, i) => (
        <g key={i} className="drift" style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--t': `${p.t}s` } as CSSProperties}>
          {p.split ? (
            <>
              <g className="a-gone" style={at(p.d)} opacity={0}>
                <circle cx={p.x} cy={p.y} r={9} fill={BLUE} />
                <circle cx={p.x + 15} cy={p.y} r={9} fill={BLUE} />
              </g>
              <g className="a-move" style={at(p.d, { '--dx': '15px', '--dy': '0px', '--t': '0.6s' })}>
                <circle cx={p.x - 10} cy={p.y - 12} r={9} fill={BROWN} />
                <circle cx={p.x + 26} cy={p.y + 12} r={9} fill={BROWN} />
              </g>
            </>
          ) : (
            <>
              <circle cx={p.x} cy={p.y} r={9} fill={BLUE} />
              <circle cx={p.x + 15} cy={p.y} r={9} fill={BLUE} />
            </>
          )}
        </g>
      ))}
      <text x={200} y={70} className="sl" fill={INK}>
        N₂O₄ ⇌ 2NO₂
      </text>
      <path d="M420 66 V310 H584" stroke={MUTED} strokeWidth={1.5} fill="none" />
      <path className="a-draw" style={at(0.4, { '--t': '4.2s' })} pathLength={1} d={curve(a)} stroke={BLUE} strokeWidth={3} fill="none" />
      <path className="a-draw" style={at(0.4, { '--t': '4.2s' })} pathLength={1} d={curve(b)} stroke={BROWN} strokeWidth={3} fill="none" />
      <line className="a-fade" style={at(3)} x1={X(kick)} x2={X(kick)} y1={66} y2={310} stroke={MUTED} strokeDasharray="4 5" />
      <text className="a-fade sl small" style={at(2.1)} x={X(0.3)} y={Y(0.72) - 18} fill={YELLOW}>
        Q = K
      </text>
      <text className="a-fade sl small" style={at(3.1)} x={X(kick) + 6} y={86} fill={MUTED} textAnchor="start">
        add NO₂
      </text>
      <text x={432} y={58} className="sl small" fill={BLUE} textAnchor="start">
        [N₂O₄]
      </text>
      <text x={576} y={58} className="sl small" fill={BROWN} textAnchor="end">
        [NO₂]
      </text>
      <text x={500} y={334} className="sl small" fill={MUTED}>
        time
      </text>
    </Frame>
  );
}

/* Units 7 and 8: NaOH drips into acetic acid; the curve climbs to the equivalence jump. */
function titrationPH(v: number) {
  const pKa = 4.74;
  if (v < 25) return Math.max(2.87, pKa + Math.log10(Math.max(v, 1e-6) / (25 - v)));
  if (v === 25) return 8.72;
  const oh = (0.1 * (v - 25)) / (25 + v);
  return Math.max(8.72, 14 + Math.log10(oh));
}
export function AcidsScene({ run }: SceneProps) {
  const X = (v: number) => 236 + v * 6.8;
  const Y = (pH: number) => 334 - pH * 20;
  const pts: string[] = [];
  for (let v = 0; v <= 50; v += 0.25) pts.push(`${pts.length ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(titrationPH(v)).toFixed(1)}`);
  return (
    <Frame run={run} label="NaOH drips from a burette into acetic acid. The titration curve rises through the buffer region, jumps at equivalence and the flask turns pink.">
      <rect x={94} y={22} width={20} height={150} rx={3} fill="#232833" stroke={MUTED} strokeWidth={1.5} />
      <rect x={97} y={60} width={14} height={110} fill="#3a4150" />
      {[40, 60, 80, 100, 120, 140].map((y) => (
        <line key={y} x1={94} x2={101} y1={y} y2={y} stroke={MUTED} />
      ))}
      <path d="M98 172 L104 190 L110 172 Z" fill={MUTED} />
      <rect x={88} y={176} width={32} height={6} rx={2} fill={MUTED} />
      {run && [0, 1, 2].map((i) => <circle key={i} className="drip" style={{ animationDelay: `${i * 0.5}s` } as CSSProperties} cx={104} cy={196} r={4} fill="#c9d3e6" />)}
      <path d="M52 236 V322 Q52 334 64 334 H144 Q156 334 156 322 V236" fill="none" stroke={MUTED} strokeWidth={2} />
      <rect className="a-tint" style={at(2.4)} x={55} y={270} width={98} height={61} rx={8} fill={PINK} opacity={0.75} />

      <path d="M236 40 V334 H582" stroke={MUTED} strokeWidth={1.5} fill="none" />
      <line x1={236} x2={582} y1={Y(7)} y2={Y(7)} stroke={RULE} strokeDasharray="4 5" />
      <text x={228} y={Y(7)} className="sl small" fill={MUTED} textAnchor="end">
        7
      </text>
      <text x={222} y={44} className="sl small" fill={MUTED} textAnchor="end">
        pH
      </text>
      <text x={409} y={360} className="sl small" fill={MUTED}>
        NaOH added (mL)
      </text>
      <path className="a-draw" style={at(0.3, { '--t': '4s' })} pathLength={1} d={pts.join(' ')} stroke={PINK} strokeWidth={3} fill="none" strokeLinejoin="round" />
      <circle className="a-pop" style={at(1.35)} cx={X(12.5)} cy={Y(4.74)} r={6} fill={YELLOW} />
      <text className="a-fade sl small" style={at(1.45)} x={X(12.5)} y={Y(4.74) + 26} fill={YELLOW}>
        pH = pKa
      </text>
      <circle className="a-pop" style={at(2.35)} cx={X(25)} cy={Y(8.72)} r={6} fill={YELLOW} />
      <text className="a-fade sl small" style={at(2.45)} x={X(25) - 12} y={Y(8.72)} fill={YELLOW} textAnchor="end">
        equivalence
      </text>
    </Frame>
  );
}

/* Unit 9: a zinc–copper cell; electrons run through the wire and the meter reads 1.10 V. */
export function CellsScene({ run }: SceneProps) {
  const wire = 'M140 150 V70 H266 M334 70 H460 V150';
  const wirePath = 'M140 150 V70 H460 V150';
  const bridge = 'M196 262 V176 H404 V262';
  return (
    <Frame run={run} label="A zinc and copper galvanic cell. Electrons flow through the wire from zinc to copper, ions move through the salt bridge, and the voltmeter reads 1.10 volts.">
      <path d={bridge} stroke="#2a3140" strokeWidth={24} fill="none" strokeLinejoin="round" />
      <path d={bridge} stroke="#3a4150" strokeWidth={14} fill="none" strokeLinejoin="round" />
      <text x={300} y={208} className="sl small" fill={MUTED}>
        salt bridge
      </text>
      <path d={wire} stroke={INK} strokeWidth={2.5} fill="none" />

      <rect x={62} y={238} width={156} height={92} fill="#4a5262" opacity={0.55} />
      <rect x={382} y={238} width={156} height={92} fill="#3f6cf0" opacity={0.45} />
      <path d="M58 206 V322 Q58 336 72 336 H208 Q222 336 222 322 V206 M378 206 V322 Q378 336 392 336 H528 Q542 336 542 322 V206" fill="none" stroke={MUTED} strokeWidth={2} />
      <rect x={126} y={150} width={28} height={160} rx={3} fill={ZINC} />
      <rect x={446} y={150} width={28} height={160} rx={3} fill={COPPER} />

      <circle cx={300} cy={70} r={36} fill="#1d2129" stroke={MUTED} strokeWidth={2} />
      <path d="M274 70 A26 26 0 0 1 326 70" stroke={RULE} strokeWidth={2} fill="none" />
      <line className="a-needle" style={at(0.2, { '--t': '1.4s' })} x1={300} y1={74} x2={300} y2={46} stroke={YELLOW} strokeWidth={3} strokeLinecap="round" />
      <circle cx={300} cy={74} r={4} fill={YELLOW} />
      <text className="a-fade sl small" style={at(1.3)} x={300} y={95} fill={INK}>
        1.10 V
      </text>

      {run ? (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} r={5} fill={YELLOW}>
              <animateMotion dur="3s" repeatCount="indefinite" begin={`${-i * 0.5}s`} path={wirePath} />
            </circle>
          ))}
          {[0, 1, 2].map((i) => (
            <circle key={`k${i}`} r={4.5} fill={GREEN}>
              <animateMotion dur="3.6s" repeatCount="indefinite" begin={`${-i * 1.2}s`} path="M196 250 V176 H404 V250" />
            </circle>
          ))}
          {[0, 1, 2].map((i) => (
            <circle key={`n${i}`} r={4.5} fill={PINK}>
              <animateMotion dur="3.6s" repeatCount="indefinite" begin={`${-i * 1.2 - 0.6}s`} path="M404 250 V176 H196 V250" />
            </circle>
          ))}
        </>
      ) : (
        <>
          {[[140, 112], [180, 70], [230, 70], [370, 70], [420, 70], [460, 112]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={5} fill={YELLOW} />
          ))}
          <circle cx={250} cy={176} r={4.5} fill={GREEN} />
          <circle cx={350} cy={176} r={4.5} fill={PINK} />
        </>
      )}
      <text x={204} y={58} className="sl small" fill={YELLOW}>
        e⁻
      </text>
      <text x={140} y={362} className="sl small" fill={INK}>
        Zn anode
      </text>
      <text x={460} y={362} className="sl small" fill={INK}>
        Cu cathode
      </text>
    </Frame>
  );
}

/* All units: a guided worksheet ticks itself off. */
export function LessonsScene({ run }: SceneProps) {
  const rows = ['Draw the Lewis structure of SF₄', 'Name its electron geometry', 'Predict the F–S–F angles', 'Is SF₄ polar? Explain.'];
  return (
    <Frame run={run} label="A Unit 2 worksheet: questions are answered and ticked one by one, and the progress bar fills.">
      <g transform="rotate(-2 300 190)">
        <rect x={140} y={28} width={320} height={326} rx={8} fill="#ffffff" />
        <text x={168} y={70} className="sheet-h">
          Unit 2 lesson: molecular shape
        </text>
        {rows.map((r, i) => {
          const y = 116 + i * 50;
          const done = i < 3;
          return (
            <g key={r}>
              <rect x={168} y={y - 11} width={20} height={20} rx={4} fill="none" stroke="#5b616e" strokeWidth={1.6} />
              {done && <path className="a-draw" style={at(0.5 + i * 0.7, { '--t': '0.35s' })} pathLength={1} d={`M172 ${y} l5 5 l9 -11`} stroke="#2b7a3d" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              <text x={200} y={y} className="sheet-t">
                {r}
              </text>
              <rect className={done ? 'a-grow-x' : ''} style={at(0.25 + i * 0.7, { '--t': '0.4s' })} x={200} y={y + 14} width={done ? 160 + ((i * 37) % 70) : 0} height={4} rx={2} fill="#c5cad3" />
            </g>
          );
        })}
        <rect x={168} y={316} width={264} height={10} rx={5} fill="#e4e7ec" />
        <rect className="a-grow-x" style={at(0.5, { '--t': '2.1s' })} x={168} y={316} width={198} height={10} rx={5} fill="#2f4ac0" />
        <text x={432} y={306} className="sheet-s">
          3 of 4 answered
        </text>
      </g>
    </Frame>
  );
}
