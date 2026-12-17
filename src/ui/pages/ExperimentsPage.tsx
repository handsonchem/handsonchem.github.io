import { useCallback, useEffect, useRef, useState, type ComponentType, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { AcidsScene, BuildScene, CellsScene, EnergyScene, EquilibriumScene, ForcesScene, KineticsScene, LessonsScene, PesScene, type SceneProps } from '../scenes';
import '../slides.css';

type Slide = { id: string; open: string; unit: string; title: string; text: string; Scene: ComponentType<SceneProps>; cycle: number };

/* In course order, so the deck reads like the AP units it covers. */
const SLIDES: Slide[] = [
  {
    id: 'pes',
    open: 'Open PES',
    unit: 'Unit 1',
    title: 'Photoelectron spectroscopy',
    text: 'Knock electrons out of an atom and read its shells from the peaks. Position is how tightly the electrons are held; height is how many there are.',
    Scene: PesScene,
    cycle: 5200,
  },
  {
    id: 'build',
    open: 'Open Build',
    unit: 'Unit 2',
    title: 'From Lewis structure to 3D shape',
    text: 'Draw a molecule and watch lone pairs push it into its VSEPR shape, with bond dipoles adding up to a net dipole.',
    Scene: BuildScene,
    cycle: 5200,
  },
  {
    id: 'forces',
    open: 'Open Forces',
    unit: 'Unit 3',
    title: 'Intermolecular forces',
    text: 'Compare two substances and see which attractions hold their molecules together, and why one boils higher than the other.',
    Scene: ForcesScene,
    cycle: 4800,
  },
  {
    id: 'kinetics',
    open: 'Open Kinetics',
    unit: 'Unit 5',
    title: 'Collisions and reaction rate',
    text: 'Particles only react when they collide with enough energy. Change temperature and concentration and watch the rate follow.',
    Scene: KineticsScene,
    cycle: 6000,
  },
  {
    id: 'reactions',
    open: 'Open Energy',
    unit: 'Units 6 and 9',
    title: 'Break bonds, then make bonds',
    text: 'Balance a reaction, pay the energy to break every reactant bond, then get it back as product bonds form. What is left over is ΔH.',
    Scene: EnergyScene,
    cycle: 5400,
  },
  {
    id: 'equilibrium',
    open: 'Open Equilibrium',
    unit: 'Unit 7',
    title: 'Equilibrium and ICE tables',
    text: 'Compare Q with K to predict the shift, solve the ICE table exactly, then stress the mixture and watch Le Chatelier push it back to K.',
    Scene: EquilibriumScene,
    cycle: 5600,
  },
  {
    id: 'acids',
    open: 'Open Acids',
    unit: 'Units 7 and 8',
    title: 'Acids, buffers and titration',
    text: 'Pull an H⁺ off an acid, follow a buffer back to equilibrium, and titrate to the steep jump at equivalence.',
    Scene: AcidsScene,
    cycle: 5600,
  },
  {
    id: 'cells',
    open: 'Open Cells',
    unit: 'Unit 9',
    title: 'Galvanic cells',
    text: 'Pick two half-cells, predict the anode, then watch electrons run through the wire and ions cross the salt bridge.',
    Scene: CellsScene,
    cycle: 6000,
  },
  {
    id: 'challenges',
    open: 'Open Lessons & FRQs',
    unit: 'All units',
    title: 'Guided lessons and free response',
    text: 'Work through each unit in order, write AP-style answers and compare them with a model answer. Progress stays in this browser.',
    Scene: LessonsScene,
    cycle: 4800,
  },
];

function useMedia(q: string) {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const f = () => setOn(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, [q]);
  return on;
}

/** Replays a scene from the start every cycle while it is playing. */
function useRound(playing: boolean, cycle: number) {
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setRound((r) => r + 1), cycle);
    return () => window.clearInterval(t);
  }, [playing, cycle]);
  return round;
}

/** Swap views inside a view transition where the browser has one, so the slide grows into place. */
function morph(update: () => void, still: boolean) {
  type VT = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => VT };
  if (still || !doc.startViewTransition) return update();
  const t = doc.startViewTransition(() => flushSync(update));
  // A quick second click skips the first transition; that is expected, not an error.
  const quiet = () => {};
  t.ready.catch(quiet);
  t.finished.catch(quiet);
  t.updateCallbackDone.catch(quiet);
}

/** The pile: an About slide on top, then one slide per experiment. */
const N = SLIDES.length + 1;

export function ExperimentsPage() {
  const room = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [about, setAbout] = useState(() => window.location.hash === '#about');
  const showAbout = (on: boolean) => {
    morph(() => setAbout(on), still);
    try {
      history.replaceState(null, '', on ? '#about' : '#experiments');
    } catch {
      /* sandboxed frame */
    }
    if (!on) requestAnimationFrame(() => room.current?.focus({ preventScroll: true }));
  };
  useEffect(() => {
    const on = () => setAbout(window.location.hash === '#about');
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const noHover = useMedia('(hover: none)');
  const still = useMedia('(prefers-reduced-motion: reduce)');
  const current = Math.min(N - 1, Math.max(0, Math.round(pos)));
  // Where the stack is heading: repeated presses during a move keep counting from here.
  const target = useRef(0);
  const finish = useRef(0);

  // The room scrolls one screen per slide; scroll position becomes a slide position.
  useEffect(() => {
    const el = room.current;
    if (!el) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setPos(el.scrollTop / Math.max(1, el.clientHeight)));
    };
    const settle = () => (target.current = Math.round(el.scrollTop / Math.max(1, el.clientHeight)));
    el.addEventListener('scroll', on, { passive: true });
    el.addEventListener('scrollend', settle);
    el.focus({ preventScroll: true });
    return () => (el.removeEventListener('scroll', on), el.removeEventListener('scrollend', settle), cancelAnimationFrame(raf));
  }, []);

  /** The slide to count from: where the pile sits when it is still, or where it is heading mid-move. */
  const base = () => {
    const el = room.current;
    if (!el) return target.current;
    const at = el.scrollTop / Math.max(1, el.clientHeight);
    return Math.abs(at - Math.round(at)) < 0.02 ? Math.round(at) : target.current;
  };

  const go = useCallback(
    (i: number) => {
      const el = room.current;
      if (!el) return;
      const n = Math.max(0, Math.min(N - 1, i));
      target.current = n;
      // One step glides; a jump of several slides goes straight there, since snapping can halt a long glide part way.
      const far = Math.abs(n * el.clientHeight - el.scrollTop) > el.clientHeight * 1.5;
      el.scrollTo({ top: n * el.clientHeight, behavior: still || far ? 'auto' : 'smooth' });
      // If something cuts the smooth scroll short, finish the move so the pile never rests between slides.
      window.clearTimeout(finish.current);
      finish.current = window.setTimeout(() => {
        if (Math.abs(el.scrollTop - n * el.clientHeight) > 2) el.scrollTo({ top: n * el.clientHeight, behavior: 'auto' });
        target.current = n;
      }, 900);
    },
    [still],
  );

  // One wheel gesture moves exactly one slide, however far a mouse notch or trackpad fling would scroll.
  useEffect(() => {
    const el = room.current;
    if (!el) return;
    let lockUntil = 0;
    let acc = 0;
    const onWheel = (e: WheelEvent) => {
      if (open !== null || about || e.ctrlKey) return;
      e.preventDefault();
      const now = performance.now();
      if (now < lockUntil) return;
      acc += Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(acc) < 24) return;
      const dir = Math.sign(acc);
      acc = 0;
      lockUntil = now + 750;
      go(base() + dir);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [go, open, about]);

  const expand = (i: number) => {
    const el = room.current;
    if (el) el.scrollTo({ top: i * el.clientHeight, behavior: 'auto' }); // settle the pile first
    target.current = i;
    morph(() => setOpen(i), still);
  };
  const close = () => {
    const at = target.current;
    // Put the pile back exactly where it was: some browsers reset the scroll of a locked scroller.
    const restore = () => {
      const el = room.current;
      if (!el) return;
      el.scrollTo({ top: at * el.clientHeight, behavior: 'auto' });
      setPos(at);
      el.focus({ preventScroll: true });
    };
    morph(() => setOpen(null), still);
    restore();
    requestAnimationFrame(restore);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (about) {
        if (e.key === 'Escape') (e.preventDefault(), showAbout(false));
        return;
      }
      if (open !== null) {
        if (e.key === 'Escape') (e.preventDefault(), close());
        return;
      }
      if ((e.target as HTMLElement).closest('a, button')) return;
      if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) (e.preventDefault(), go(base() + 1));
      else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) (e.preventDefault(), go(base() - 1));
      else if (e.key === 'Home') (e.preventDefault(), go(0));
      else if (e.key === 'End') (e.preventDefault(), go(N - 1));
      else if (e.key === 'Enter') (e.preventDefault(), current === 0 ? showAbout(true) : expand(current));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className={`room${open !== null || about ? ' locked' : ''}`} ref={room} tabIndex={-1} aria-label="Molecule Lab experiments">
      <div className="track" style={{ height: `${N * 100}dvh` }}>
        <div className="pile" role="region" aria-roledescription="slide stack" aria-label="Experiments">
          <div className="spot" aria-hidden="true" />
          <header className="room-title">
            <h1>Molecule Lab</h1>
            <p>AP Chemistry, one experiment per slide</p>
          </header>
          <button className="about-btn" onClick={() => showAbout(true)} aria-haspopup="dialog">
            How to use this lab
          </button>
          <IntroSlide rel={0 - pos} top={current === 0 && open === null} onGuide={() => showAbout(true)} onJump={go} />
          {SLIDES.map((s, k) => (
            <PileSlide
              key={s.id}
              slide={s}
              i={k + 1}
              rel={k + 1 - pos}
              top={k + 1 === current && open === null}
              hidden={open === k + 1}
              autoplay={noHover && !still}
              still={still}
              onOpen={() => expand(k + 1)}
            />
          ))}
          <nav className="pile-foot" aria-label="Slides">
            <button onClick={() => go(base() - 1)} disabled={current === 0} aria-label="Previous slide">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 12.5 6-6 6 6" /></svg>
            </button>
            <p aria-live="polite">
              <b>{current + 1}</b> of {N}
              <span className="sr-only">: {current === 0 ? 'About Molecule Lab' : SLIDES[current - 1].title}</span>
            </p>
            <button onClick={() => go(base() + 1)} disabled={current === N - 1} aria-label="Next slide">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 7.5 6 6 6-6" /></svg>
            </button>
          </nav>
          <p className="pile-hint">{noHover ? 'Swipe up for the next slide. Tap a slide to open it full screen.' : 'Scroll for the next slide. Hover to run it, click to open it full screen.'}</p>
        </div>
        {Array.from({ length: N }, (_, i) => (
          <div key={i} className="snap" style={{ top: `${i * 100}dvh` }} aria-hidden="true" />
        ))}
      </div>
      {open !== null && <FullSlide slide={SLIDES[open - 1]} still={still} onClose={close} />}
      {about && <About onClose={() => showAbout(false)} />}
    </div>
  );
}

const TILT = [-1.6, 1.2, -0.7, 1.8, -1.2, 0.9, -1.9, 1.4, -1];

/** Where a slide sits: rel below 0 is lifting off the pile, above 0 is waiting underneath. */
function pileStyle(i: number, rel: number, top: boolean): CSSProperties {
  let style: CSSProperties;
  if (rel < 0) {
    const t = Math.min(1, -rel);
    style = { transform: `translateY(${-t * 118}vh) rotate(${-t * 7}deg)`, '--lit': 1 } as CSSProperties;
  } else {
    const d = Math.min(rel, 4);
    style = {
      transform: `translateY(${d * 16}px) scale(${1 - d * 0.04}) rotate(${TILT[i % TILT.length] * Math.min(d, 1)}deg)`,
      opacity: rel > 3.5 ? 0 : 1,
      '--lit': 1 - Math.min(d, 3) * 0.2,
    } as CSSProperties;
  }
  style.zIndex = 100 - i;
  if (top) (style as Record<string, unknown>).viewTransitionName = 'open-slide';
  return style;
}

/** The top of the pile: what the lab is, and a contents list that jumps to any experiment. */
function IntroSlide({ rel, top, onGuide, onJump }: { rel: number; top: boolean; onGuide: () => void; onJump: (i: number) => void }) {
  const style = pileStyle(0, rel, false);
  return (
    <article className={`pslide intro${top ? ' is-top' : ''}`} style={style} aria-roledescription="slide" aria-label={`1 of ${N}: About Molecule Lab`} aria-hidden={!top} inert={!top}>
      <div className="slide-text">
        <p className="slide-unit">Start here</p>
        <h2>About Molecule Lab</h2>
        <p className="slide-body">
          A hands-on AP Chemistry lab that runs in your browser. Each slide below is one experiment, in course order. Scroll to flip through them, hover to preview
          one, and open it to try it yourself.
        </p>
        <div className="slide-actions">
          <button className="primary" onClick={onGuide}>
            How to use this lab
          </button>
        </div>
      </div>
      <nav className="slide-stage contents" aria-label="Experiments in this lab">
        <p className="contents-h">In this lab</p>
        <ol>
          {SLIDES.map((sl, k) => (
            <li key={sl.id}>
              <button onClick={() => onJump(k + 1)}>
                <span>{sl.unit}</span>
                {sl.title}
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </article>
  );
}

/** A slide in the pile. rel is its distance from the top: below 0 it is lifting off, above 0 it waits underneath. */
function PileSlide({ slide, i, rel, top, hidden, autoplay, still, onOpen }: { slide: Slide; i: number; rel: number; top: boolean; hidden: boolean; autoplay: boolean; still: boolean; onOpen: () => void }) {
  const [hover, setHover] = useState(false);
  const playing = top && !still && (hover || autoplay);
  const round = useRound(playing, slide.cycle);
  const style = pileStyle(i, rel, top);
  const { Scene } = slide;
  return (
    <article
      className={`pslide${top ? ' is-top' : ''}${playing ? ' playing' : ''}`}
      style={{ ...style, visibility: hidden ? 'hidden' : undefined }}
      aria-roledescription="slide"
      aria-label={`${i + 1} of ${N}: ${slide.title}`}
      aria-hidden={!top}
      inert={!top}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('a')) onOpen();
      }}
    >
      <div className="slide-text">
        <p className="slide-unit">{slide.unit}</p>
        <h2>{slide.title}</h2>
        <p className="slide-body">{slide.text}</p>
        <div className="slide-actions">
          <button className="primary" onClick={(e) => (e.stopPropagation(), onOpen())}>
            View full screen
          </button>
          <a className="slide-go" href={`#${slide.id}`}>
            {slide.open}
          </a>
        </div>
      </div>
      <div className="slide-stage">
        <Scene key={playing ? `run-${round}` : 'still'} run={playing} />
        {!still && <p className="play-hint" aria-hidden="true">Hover to run</p>}
      </div>
    </article>
  );
}

/** The slide blown up to fill the screen, running its experiment on a loop. */
function FullSlide({ slide, still, onClose }: { slide: Slide; still: boolean; onClose: () => void }) {
  const round = useRound(!still, slide.cycle);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => closeBtn.current?.focus(), []);
  const { Scene } = slide;
  return (
    <div className="full" role="dialog" aria-modal="true" aria-label={slide.title} style={{ viewTransitionName: 'open-slide' } as CSSProperties}>
      <div className="full-stage">
        <Scene key={still ? 'still' : `run-${round}`} run={!still} />
      </div>
      <div className="full-text">
        <p className="slide-unit">{slide.unit}</p>
        <h2>{slide.title}</h2>
        <p className="slide-body">{slide.text}</p>
        <a className="primary slide-open" href={`#${slide.id}`}>
          {slide.open}
        </a>
      </div>
      <button className="full-close" ref={closeBtn} onClick={onClose}>
        Back to slides
      </button>
    </div>
  );
}

const KEYS: [string, string][] = [
  ['↓  →  Space  Page Down', 'Next slide'],
  ['↑  ←  Page Up', 'Previous slide'],
  ['Home  End', 'First or last slide'],
  ['Enter', 'Open the top slide full screen'],
  ['Esc', 'Close full screen or this page'],
];

/** How to use the lab, for students and teachers. */
function About({ onClose }: { onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => closeBtn.current?.focus(), []);
  return (
    <div className="about" role="dialog" aria-modal="true" aria-labelledby="about-h">
      <div className="about-col">
        <h2 id="about-h">How to use Molecule Lab</h2>
        <p className="about-lead">
          Each slide is one hands-on experiment, ordered by AP Chemistry unit. Build a molecule, run a reaction or titrate an acid, and the lab shows why the
          structure gives the result. Everything runs in your browser, with no account.
        </p>

        <h3>Move through the slides</h3>
        <p>Scroll, swipe or use the arrow keys. Each step lifts the top slide away and brings up the next one. On a computer, the counter on the right shows which slide you are on.</p>

        <h3>Preview an experiment</h3>
        <p>
          Hover over the top slide to watch a short animation of the experiment. On a phone or tablet the top slide plays on its own. Click a slide, or press{' '}
          <b>View full screen</b>, to see it large; press Esc or <b>Back to slides</b> to return.
        </p>

        <h3>Open an experiment and work in it</h3>
        <p>
          Press the <b>Open</b> link on a slide to go into that part of the lab. Most sections ask you to predict first: pick an answer, then the lab shows whether
          you were right and explains the usual mistake. The <b>All experiments</b> button at the top of every section brings you back here.
        </p>
        <p>
          In Build, click to place an atom, drag from one atom to another to bond them, and click a bond to make it double or triple. Lone pairs and formal charges
          fill in for you, and the 3D model shows the shape and dipoles. Click an atom in 3D to measure its angles.
        </p>

        <h3>For teachers</h3>
        <ul>
          <li>
            <b>Teacher mode</b> enlarges everything for a projector and hides answers until you press <b>Reveal answers</b>.
          </li>
          <li>
            In Build, <b>Share</b> makes a link to the molecule on screen. Tick <i>Students must predict first</i> so they answer before they see the 3D model.
          </li>
          <li>
            Link a class straight to one section by adding its name after #, such as <code>#acids</code> or <code>#cells</code>.
          </li>
        </ul>

        <h3>Your work stays on this device</h3>
        <p>Progress and written answers are saved only in this browser. Nothing is sent anywhere, so a different computer starts fresh.</p>

        <h3>Keyboard shortcuts</h3>
        <dl className="keys">
          {KEYS.map(([k, v]) => (
            <div key={k}>
              <dt>
                {k.split('  ').map((x) => (
                  <kbd key={x}>{x}</kbd>
                ))}
              </dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <button className="full-close" ref={closeBtn} onClick={onClose}>
        Back to slides
      </button>
    </div>
  );
}
