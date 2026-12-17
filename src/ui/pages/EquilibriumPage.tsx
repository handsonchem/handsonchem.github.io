import { useEffect, useMemo, useRef, useState } from 'react';
import {
  applyStress,
  changeLabel,
  deltaN,
  direction,
  EQ_REACTIONS,
  eqReaction,
  kAtT,
  kpFromKc,
  quotient,
  solveExtent,
  solveIce,
  type EqReaction,
  type Shift,
  type Stress,
} from '../../engine/equilibrium';
import { fmt, Hidden, Predict, Section, useReveal, useSize } from '../common';
import { record } from '../progress';

/** One colour per species, in equation order (reactants first). */
const COLORS = ['var(--blue)', 'var(--red)', 'var(--ok)'];

const SHIFT_TEXT: Record<Shift, string> = {
  right: 'shifts right, toward products',
  left: 'shifts left, toward reactants',
  none: 'is already at equilibrium',
};

const relation = (Q: number, K: number) => {
  const d = direction(Q, K);
  return d === 'none' ? 'Q = K' : d === 'right' ? 'Q < K' : 'Q > K';
};

const fmtQ = (Q: number) => (Q === Infinity ? '∞' : Number.isNaN(Q) ? '—' : fmt(Q));

export function EquilibriumPage() {
  const [key, setKey] = useState('n2o4');
  const r = eqReaction(key);
  return (
    <div className="page">
      <Section
        title="Pick an equilibrium"
        lead="Every species here is a gas, so you can work in concentrations (Kc) or pressures (Kp). The ICE table and the Le Chatelier sandbox below both use this reaction."
      >
        <div className="pick-row">
          <label>
            Reaction
            <select value={key} onChange={(e) => setKey(e.target.value)} aria-label="Reaction">
              {EQ_REACTIONS.map((x) => (
                <option key={x.key} value={x.key}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <span className="config">{r.eq}</span>
        </div>
        <div className="cards3 tight">
          <div className="stat">
            <span>Kc at {r.T} K</span>
            <b>{fmt(r.K)}</b>
            <small>{kExpression(r)}</small>
          </div>
          <div className="stat">
            <span>Kp = Kc(RT)^Δn</span>
            <b>{fmt(kpFromKc(r))}</b>
            <small>
              Δn = {deltaN(r)} mol of gas{deltaN(r) === 0 ? ', so Kp = Kc' : ''}
            </small>
          </div>
          <div className="stat">
            <span>ΔH° forward</span>
            <b>
              {r.dH > 0 ? '+' : '−'}
              {Math.abs(r.dH)} kJ/mol
            </b>
            <small>{r.dH > 0 ? 'endothermic: heat is a reactant' : 'exothermic: heat is a product'}</small>
          </div>
        </div>
        <p className="note">{r.note}</p>
      </Section>
      <IceSection key={`ice-${r.key}`} r={r} />
      <Sandbox key={`le-${r.key}`} r={r} />
      <Checks />
    </div>
  );
}

/** K = [products]^ν / [reactants]^ν as text. */
function kExpression(r: EqReaction) {
  const term = (f: string, nu: number) => `[${f}]${Math.abs(nu) > 1 ? superscript(Math.abs(nu)) : ''}`;
  const top = r.species.filter((s) => s.nu > 0).map((s) => term(s.f, s.nu));
  const bot = r.species.filter((s) => s.nu < 0).map((s) => term(s.f, s.nu));
  return `Kc = ${top.join('')} / ${bot.join('')}`;
}
const superscript = (n: number) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);

// ---------- 1. ICE table ----------
function IceSection({ r }: { r: EqReaction }) {
  const [text, setText] = useState(() => r.start.map(String));
  const c0 = text.map((t) => Math.max(0, Number.parseFloat(t) || 0));
  const ice = solveIce(r, c0);
  const Q0 = quotient(r.species, c0);
  const mixKey = `eq-dir-${r.key}-${c0.join(',')}`;
  const [hidden, reveal] = useReveal(mixKey);
  const presets: { label: string; c: number[] }[] = [
    { label: 'Reactants only', c: r.start },
    { label: 'Products only', c: r.species.map((s) => (s.nu > 0 ? Math.max(...r.start) * s.nu * 0.5 : 0)) },
    { label: 'A bit of everything', c: r.species.map(() => Math.max(...r.start) * 0.3) },
  ];
  const expr = (i: number) => {
    const s = r.species[i];
    const k = Math.abs(s.nu) === 1 ? '' : Math.abs(s.nu);
    if (c0[i] === 0) return s.nu > 0 ? `${k}x` : `−${k}x`;
    return `${fmt(c0[i])} ${s.nu < 0 ? '−' : '+'} ${k}x`;
  };
  return (
    <Section
      title="The ICE table"
      lead="Type any starting concentrations, including products. Compare Q with K to see which way the mixture must go, then read the exact equilibrium concentrations."
    >
      <div className="pick-row">
        {r.species.map((s, i) => (
          <label key={s.f}>
            Initial [{s.f}] (M)
            <input
              className="num"
              type="number"
              inputMode="decimal"
              min={0}
              step={0.01}
              value={text[i]}
              onChange={(e) => setText((t) => t.map((v, j) => (j === i ? e.target.value : v)))}
              aria-label={`Initial ${s.f} concentration`}
            />
          </label>
        ))}
        <div className="seg-row">
          {presets.map((p) => (
            <button key={p.label} onClick={() => setText(p.c.map((v) => String(+v.toPrecision(3))))}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {!ice ? (
        <p className="note">Put something in the flask: with every concentration at zero there is nothing to react.</p>
      ) : (
        <>
          <Predict
            itemKey={mixKey}
            question={`Q = ${fmtQ(Q0)} and K = ${fmt(r.K)}. Which way does this mixture react?`}
            choices={[
              { value: 'right', label: 'Forward, making products' },
              { value: 'left', label: 'In reverse, making reactants' },
              { value: 'none', label: 'Neither: it is at equilibrium' },
            ]}
            correct={ice.shift}
            wrongHints={{
              right: 'Forward would raise Q even further above K.',
              left: 'Reverse would push Q even further below K.',
              none: 'Only when Q equals K is nothing left to change.',
            }}
            explain={`${relation(Q0, r.K)}, so the mixture ${SHIFT_TEXT[ice.shift]} until Q reaches K.`}
            onAnswer={(ok) => record('equilibrium', 'eq-q', ok)}
          />
          <div className="two">
            <table className="ice eq-ice">
              <caption>{r.eq}</caption>
              <thead>
                <tr>
                  <th />
                  {r.species.map((s, i) => (
                    <th key={s.f} style={{ color: COLORS[i] }}>
                      {s.f}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>Initial</th>
                  {c0.map((v, i) => (
                    <td key={i}>{fmt(v)}</td>
                  ))}
                </tr>
                <tr>
                  <th>Change</th>
                  {r.species.map((s) => (
                    <td key={s.f}>{changeLabel(s.nu)}</td>
                  ))}
                </tr>
                <tr>
                  <th>Equilibrium</th>
                  {r.species.map((s, i) => (
                    <td key={s.f}>
                      <span className="expr">{expr(i)}</span>
                      {!hidden && <b>{fmt(ice.eq[i])}</b>}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
            {hidden ? (
              <Hidden onReveal={reveal} what="the equilibrium concentrations" />
            ) : (
              <div className="cards3 tight">
                <div className="stat">
                  <span>x (forward is positive)</span>
                  <b>{fmt(ice.x)} M</b>
                  <small>{ice.x < 0 ? 'negative x: the reaction ran in reverse' : 'positive x: the reaction ran forward'}</small>
                </div>
                <div className="stat">
                  <span>Check: Q from the E row</span>
                  <b>{fmt(ice.Kcheck)}</b>
                  <small>equals K = {fmt(r.K)}</small>
                </div>
                {ice.approx && (
                  <div className="stat">
                    <span>Shortcut: assume x is small</span>
                    <b>x ≈ {fmt(ice.approx.x)}</b>
                    <small className={ice.approx.ok ? 'ok' : 'bad'}>
                      {ice.approx.percent < 0.1 ? ice.approx.percent.toFixed(3) : ice.approx.percent.toFixed(1)}% of a reactant:{' '}
                      {ice.approx.ok ? 'within 5%, fine to use' : 'over 5%, solve it exactly'}
                    </small>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </Section>
  );
}

// ---------- 2. Le Chatelier sandbox ----------
/** From t0 the mixture relaxes from c0 toward equilibrium: extent goes 0 → x with time constant tau. */
type Seg = { t0: number; c0: number[]; x: number; tau: number };
type Log = { text: string; shift: Shift };

const TAU = 0.9;
const TAU_CAT = 0.3;
const WINDOW = 16;

function concAt(r: EqReaction, segs: Seg[], t: number) {
  let s = segs[0];
  for (const g of segs) if (g.t0 <= t) s = g;
  const f = 1 - Math.exp(-(t - s.t0) / s.tau);
  return r.species.map((sp, i) => Math.max(0, s.c0[i] + sp.nu * s.x * f));
}

function Sandbox({ r }: { r: EqReaction }) {
  const still = useMemo(() => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, []);
  const [T, setT] = useState(r.T);
  const [catalyst, setCatalyst] = useState(false);
  const K = kAtT(r, T);
  const start = () => [{ t0: 0, c0: r.start, x: solveExtent(r.species, r.start, r.K) ?? 0, tau: TAU }];
  const [segs, setSegs] = useState<Seg[]>(start);
  const [now, setNow] = useState(() => (still ? 10 * TAU : 0));
  const [log, setLog] = useState<Log[]>([]);
  const nowRef = useRef(now);
  nowRef.current = now;
  const last = segs[segs.length - 1];
  const settleAt = last.t0 + 6 * last.tau;

  // Run the clock only while the mixture is still moving.
  useEffect(() => {
    if (still || now >= settleAt) return;
    let raf = 0;
    let prev = performance.now();
    const tick = () => {
      const t = performance.now();
      const next = Math.min(settleAt, nowRef.current + Math.min(0.1, (t - prev) / 1000));
      prev = t;
      setNow(next);
      if (next < settleAt) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still, segs]); // eslint-disable-line react-hooks/exhaustive-deps

  const c = concAt(r, segs, now);
  const Q = quotient(r.species, c);
  const scale = Math.max(...r.start);

  const stress = (s: Stress, what: string) => {
    let nextK = K;
    let tau = catalyst ? TAU_CAT : TAU;
    if (s.kind === 'temperature') {
      const T2 = T + s.dT;
      setT(T2);
      nextK = kAtT(r, T2);
    }
    if (s.kind === 'catalyst') {
      const on = !catalyst;
      setCatalyst(on);
      tau = on ? TAU_CAT : TAU;
    }
    const c1 = applyStress(c, s);
    const x = solveExtent(r.species, c1, nextK) ?? 0;
    const Q1 = quotient(r.species, c1);
    const shift = direction(Q1, nextK);
    let why = `${relation(Q1, nextK)}, so the mixture ${SHIFT_TEXT[shift]}.`;
    if (s.kind === 'temperature') why = `K ${nextK > K ? 'rises' : 'falls'} from ${fmt(K)} to ${fmt(nextK)}. Now ${why}`;
    if (s.kind === 'inert') why = 'Every concentration stays the same, so Q still equals K: no shift.';
    if (s.kind === 'catalyst') why = `Q and K are unchanged, so the position stays put. ${tau === TAU_CAT ? 'Any later change settles faster.' : 'Changes settle at the normal speed again.'}`;
    if (s.kind === 'volume' && deltaN(r) === 0) why = 'Both sides have the same moles of gas, so every term scales alike and Q still equals K: no shift.';
    setLog((l) => [{ text: `${what}: ${why}`, shift }, ...l].slice(0, 6));
    setSegs((g) => [...g.filter((x0) => x0.t0 < now), { t0: now, c0: c1, x, tau }]);
    if (still) setNow(now + 10 * tau);
  };

  const reset = () => {
    setT(r.T);
    setCatalyst(false);
    setSegs(start());
    setNow(still ? 10 * TAU : 0);
    setLog([]);
  };

  const add = scale * 0.5;
  const products = r.species.map((s, i) => ({ ...s, i })).filter((s) => s.nu > 0);
  return (
    <Section
      title="Le Chatelier sandbox"
      lead="The mixture starts out of equilibrium and settles. Then disturb it: each stress changes Q or K, and the graph shows the mixture shifting until Q equals K again."
    >
      <div className="seg-row wrap eq-stress" role="group" aria-label="Stresses">
        {r.species.map((s, i) => (
          <button key={`add-${s.f}`} onClick={() => stress({ kind: 'add', i, amount: add * Math.abs(s.nu) }, `Added ${fmt(add * Math.abs(s.nu))} M ${s.f}`)}>
            Add {s.f}
          </button>
        ))}
        {products.map((s) => (
          <button key={`rm-${s.f}`} onClick={() => stress({ kind: 'add', i: s.i, amount: -c[s.i] / 2 }, `Removed half the ${s.f}`)}>
            Remove {s.f}
          </button>
        ))}
        <button onClick={() => stress({ kind: 'volume', factor: 0.5 }, 'Halved the volume')}>Halve volume</button>
        <button onClick={() => stress({ kind: 'volume', factor: 2 }, 'Doubled the volume')}>Double volume</button>
        <button onClick={() => stress({ kind: 'temperature', dT: 50 }, 'Heated by 50 K')}>Heat +50 K</button>
        <button onClick={() => stress({ kind: 'temperature', dT: -50 }, 'Cooled by 50 K')} disabled={T - 50 < 200}>
          Cool −50 K
        </button>
        <button onClick={() => stress({ kind: 'inert' }, 'Added argon at constant volume')}>Add argon</button>
        <button onClick={() => stress({ kind: 'catalyst' }, catalyst ? 'Removed the catalyst' : 'Added a catalyst')} aria-pressed={catalyst}>
          {catalyst ? 'Remove catalyst' : 'Add catalyst'}
        </button>
        <button onClick={reset}>Reset</button>
      </div>
      <div className="two wide-left">
        <ConcChart r={r} segs={segs} now={now} />
        <div className="cards3 tight eq-state">
          <div className="stat">
            <span>Q right now</span>
            <b>{fmtQ(Q)}</b>
            <small>{now >= settleAt - 1e-9 ? 'settled' : 'still changing'}</small>
          </div>
          <div className="stat">
            <span>K at {T} K</span>
            <b>{fmt(K)}</b>
            <small>only temperature changes K</small>
          </div>
          <div className="stat wide">
            <span>Concentrations (M)</span>
            <b className="eqn">
              {r.species.map((s, i) => (
                <span key={s.f} className="eq-c" style={{ color: COLORS[i] }}>
                  [{s.f}] {fmt(c[i])}
                </span>
              ))}
            </b>
          </div>
        </div>
      </div>
      {log.length > 0 && (
        <ul className="log eq-log" aria-live="polite">
          {log.map((l, i) => (
            <li key={log.length - i} className={i === 0 ? 'latest' : ''}>
              {l.text}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function ConcChart({ r, segs, now }: { r: EqReaction; segs: Seg[]; now: number }) {
  const [ref, w] = useSize<HTMLDivElement>();
  const h = 260;
  const pad = { l: 46, r: 12, t: 14, b: 30 };
  const t1 = Math.max(WINDOW, now);
  const t0 = t1 - WINDOW;
  const n = 160;
  const samples = Array.from({ length: n + 1 }, (_, k) => t0 + ((t1 - t0) * k) / n).filter((t) => t <= now + 1e-9);
  // Each stress is a jump, so put a point just before and at it.
  segs.slice(1).forEach((g) => {
    if (g.t0 > t0 && g.t0 <= now) samples.push(g.t0 - 1e-6, g.t0);
  });
  samples.push(now);
  samples.sort((a, b) => a - b);
  const rows = samples.map((t) => [t, concAt(r, segs, t)] as const);
  const yMax = Math.max(1e-6, ...rows.flatMap(([, c]) => c)) * 1.1;
  const X = (t: number) => pad.l + ((w - pad.l - pad.r) * (t - t0)) / WINDOW;
  const Y = (c: number) => h - pad.b - ((h - pad.t - pad.b) * c) / yMax;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * yMax);
  return (
    <div ref={ref} className="chart">
      <svg viewBox={`0 0 ${w} ${h}`} style={{ height: h }} role="img" aria-label="Concentration of each species against time">
        {ticks.map((v) => (
          <g key={v}>
            <line className="gline faint" x1={pad.l} x2={w - pad.r} y1={Y(v)} y2={Y(v)} />
            <text className="axis" x={pad.l - 6} y={Y(v) + 4} textAnchor="end">
              {fmt(v, 2)}
            </text>
          </g>
        ))}
        <text className="axis" x={(w + pad.l) / 2} y={h - 8} textAnchor="middle">
          time →
        </text>
        <text className="axis" x={pad.l} y={pad.t - 2}>
          M
        </text>
        {segs.slice(1).map((g) =>
          g.t0 > t0 && g.t0 <= now ? <line key={g.t0} className="gline mid" x1={X(g.t0)} x2={X(g.t0)} y1={pad.t} y2={h - pad.b} /> : null,
        )}
        {r.species.map((s, i) => (
          <path
            key={s.f}
            fill="none"
            stroke={COLORS[i]}
            strokeWidth={3}
            strokeLinejoin="round"
            d={rows.map(([t, c], k) => `${k ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(c[i]).toFixed(1)}`).join(' ')}
          />
        ))}
      </svg>
      <ul className="legend">
        {r.species.map((s, i) => (
          <li key={s.f}>
            <i style={{ background: COLORS[i] }} />[{s.f}]
          </li>
        ))}
        <li>dashed line: a stress</li>
      </ul>
    </div>
  );
}

// ---------- 3. Checks ----------
function Checks() {
  return (
    <Section title="Check your Le Chatelier reasoning">
      <div className="two">
        <Predict
          itemKey="eq-volume"
          question="N₂O₄(g) ⇌ 2NO₂(g) is at equilibrium. The volume is halved. Which way does it shift?"
          choices={[
            { value: 'left', label: 'Left, toward N₂O₄' },
            { value: 'right', label: 'Right, toward NO₂' },
            { value: 'none', label: 'No shift' },
          ]}
          correct="left"
          wrongHints={{
            right: 'Squeezing raises the pressure; the system relieves it by making fewer gas molecules.',
            none: 'That is true only when both sides have equal moles of gas, as in H₂ + I₂ ⇌ 2HI.',
          }}
          explain="Halving V doubles every concentration. Q = [NO₂]²/[N₂O₄] doubles too (2² / 2), so Q > K and the reaction runs left, to the side with fewer moles of gas. Try Halve volume in the sandbox."
          onAnswer={(ok) => record('equilibrium', 'eq-volume', ok)}
        />
        <Predict
          itemKey="eq-temp"
          question="For N₂ + 3H₂ ⇌ 2NH₃, ΔH° = −92 kJ/mol. What does raising the temperature do to K?"
          choices={[
            { value: 'down', label: 'K gets smaller' },
            { value: 'up', label: 'K gets larger' },
            { value: 'same', label: 'K stays the same' },
          ]}
          correct="down"
          wrongHints={{
            up: 'That is what happens for an endothermic reaction, where heat acts like a reactant.',
            same: 'K is constant at a fixed temperature, but temperature itself is the one thing that changes K.',
          }}
          explain="The forward reaction releases heat, so heat is a product. Adding heat pushes the equilibrium left and K falls, which is why the Haber process trades yield for speed."
          onAnswer={(ok) => record('equilibrium', 'eq-temp', ok)}
        />
        <Predict
          itemKey="eq-cat"
          question="A catalyst is added to a mixture at equilibrium. What happens?"
          choices={[
            { value: 'right', label: 'More product forms' },
            { value: 'none', label: 'Nothing changes: the amounts stay the same' },
            { value: 'k', label: 'K increases' },
          ]}
          correct="none"
          wrongHints={{
            right: 'A catalyst speeds up the forward and reverse reactions by the same factor.',
            k: 'A catalyst lowers Ea for both directions; it does not change ΔG° or K.',
          }}
          explain="Both directions speed up equally, so the equilibrium amounts do not move. A catalyst only gets a mixture to equilibrium sooner."
          onAnswer={(ok) => record('equilibrium', 'eq-cat', ok)}
        />
        <Predict
          itemKey="eq-inert"
          question="Argon is added to a rigid container holding N₂O₄ and NO₂ at equilibrium. The total pressure rises. Which way does it shift?"
          choices={[
            { value: 'left', label: 'Left, to fewer gas molecules' },
            { value: 'none', label: 'No shift' },
            { value: 'right', label: 'Right' },
          ]}
          correct="none"
          wrongHints={{
            left: 'The total pressure rose, but no partial pressure or concentration of N₂O₄ or NO₂ changed.',
            right: 'Argon takes no part in the reaction and changes neither Q nor K.',
          }}
          explain="At constant volume the moles and volume of each reacting gas are unchanged, so every concentration and Q stay the same. Q still equals K."
          onAnswer={(ok) => record('equilibrium', 'eq-inert', ok)}
        />
      </div>
    </Section>
  );
}
