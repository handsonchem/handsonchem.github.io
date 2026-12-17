import { lazy, Suspense, useEffect, useState } from 'react';
import { BuildPage } from './pages/BuildPage';
import { ExperimentsPage } from './pages/ExperimentsPage';
import { LabAbout } from './LabAbout';
import { shareLink } from './share';
import { useStore } from './store';

const ForcesPage = lazy(() => import('./pages/ForcesPage').then((m) => ({ default: m.ForcesPage })));
const ReactionsPage = lazy(() => import('./pages/ReactionsPage').then((m) => ({ default: m.ReactionsPage })));
const AcidsPage = lazy(() => import('./pages/AcidsPage').then((m) => ({ default: m.AcidsPage })));
const CellsPage = lazy(() => import('./pages/CellsPage').then((m) => ({ default: m.CellsPage })));
const PesPage = lazy(() => import('./pages/PesPage').then((m) => ({ default: m.PesPage })));
const KineticsPage = lazy(() => import('./pages/KineticsPage').then((m) => ({ default: m.KineticsPage })));
const EquilibriumPage = lazy(() => import('./pages/EquilibriumPage').then((m) => ({ default: m.EquilibriumPage })));
const ChallengesPage = lazy(() => import('./pages/ChallengesPage').then((m) => ({ default: m.ChallengesPage })));

export const TABS = [
  { id: 'build', label: 'Build', unit: 'Unit 2' },
  { id: 'forces', label: 'Forces', unit: 'Unit 3' },
  { id: 'reactions', label: 'Energy', unit: 'Units 6, 9' },
  { id: 'equilibrium', label: 'Equilibrium', unit: 'Unit 7' },
  { id: 'acids', label: 'Acids', unit: 'Units 7, 8' },
  { id: 'cells', label: 'Cells', unit: 'Unit 9' },
  { id: 'pes', label: 'PES', unit: 'Unit 1' },
  { id: 'kinetics', label: 'Kinetics', unit: 'Unit 5' },
  { id: 'challenges', label: 'Lessons & FRQs', unit: 'All units' },
] as const;
type TabId = (typeof TABS)[number]['id'] | 'experiments';

/** No hash opens the experiments slideshow, except for share links, which carry a molecule for Build. */
function readTab(): TabId {
  const h = window.location.hash.replace(/^#/, '').split('?')[0];
  const tab = TABS.find((t) => t.id === h)?.id;
  if (tab) return tab;
  if (h === 'experiments' || h === 'about') return 'experiments';
  const q = new URLSearchParams(window.location.search);
  return q.has('p') || q.has('m') || q.has('lesson') ? 'build' : 'experiments';
}

export function App() {
  const s = useStore();
  const [tab, setTab] = useState<TabId>(readTab);
  const [shareOpen, setShareOpen] = useState(false);
  useEffect(() => {
    const on = () => {
      setTab(readTab());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('projector', s.projector);
  }, [s.projector]);

  if (tab === 'experiments') return <ExperimentsPage />;

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <h1>
            <a href="#experiments">Molecule Lab</a>
          </h1>
          <p>AP Chemistry: build molecules and see why structure decides shape, forces, energy and acidity.</p>
        </div>
        <div className="top-controls">
          <a className="back-link" href="#experiments">
            All experiments
          </a>
          <button
            className={s.projector ? 'on' : ''}
            onClick={() => {
              const on = !s.projector;
              s.setProjector(on);
              if (!s.predictFirst) s.setHideAnswers(on);
            }}
            title="Large text for a projector, with answers hidden until you reveal them"
            aria-pressed={s.projector}
          >
            Teacher mode
          </button>
          {tab === 'build' && (
            <button onClick={() => setShareOpen(!shareOpen)} aria-expanded={shareOpen}>
              Share
            </button>
          )}
        </div>
        {shareOpen && tab === 'build' && <SharePanel onClose={() => setShareOpen(false)} />}
      </header>

      <LabAbout tab={tab} />

      {tab === 'build' ? (
        <BuildPage />
      ) : (
        <Suspense fallback={<p className="loading">Loading…</p>}>
          {tab === 'forces' && <ForcesPage />}
          {tab === 'reactions' && <ReactionsPage />}
          {tab === 'equilibrium' && <EquilibriumPage />}
          {tab === 'acids' && <AcidsPage />}
          {tab === 'cells' && <CellsPage />}
          {tab === 'pes' && <PesPage />}
          {tab === 'kinetics' && <KineticsPage />}
          {tab === 'challenges' && <ChallengesPage />}
        </Suspense>
      )}

      <footer className="foot">
        <p>
          Bond dipoles use the AP convention: the arrow points toward the more electronegative atom, with a cross at the positive end. Bonds with ΔEN of 0.35 or less (like C–H) count as nonpolar. Angles come from a repulsion model in which lone pairs push harder than bonding pairs, so they are estimates near the measured values.
        </p>
        <p>
          Data: bond enthalpies, ΔH°f, S°, Ka and E° values from the OpenStax Chemistry 2e tables (bond enthalpies are averages, so ΔH estimates are approximate). PES energies are the approximate values used in AP materials. Progress and answers stay in this browser.
        </p>
        <p>
          <a href="https://github.com/handsonchem/handsonchem.github.io">Source on GitHub</a>
        </p>
      </footer>
    </div>
  );
}

function SharePanel({ onClose }: { onClose: () => void }) {
  const s = useStore();
  const [predict, setPredict] = useState(s.predictFirst);
  const [hide, setHide] = useState(s.hideAnswers && !s.predictFirst);
  const [copied, setCopied] = useState(false);
  const link = shareLink(s.molecule, s.presetKey, { predict, hide });
  return (
    <div className="share" role="dialog" aria-label="Share this molecule">
      <p>
        <b>Send this molecule to your class.</b> Students open the link and see exactly this structure.
      </p>
      <label className="chk">
        <input type="checkbox" checked={predict} onChange={(e) => setPredict(e.target.checked)} /> Students must predict first
      </label>
      <label className="chk">
        <input type="checkbox" checked={hide} disabled={predict} onChange={(e) => setHide(e.target.checked)} /> Hide answers until revealed
      </label>
      <div className="share-row">
        <input id="share-link" readOnly value={link} onFocus={(e) => e.target.select()} />
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(link);
              setCopied(true);
            } catch {
              (document.getElementById('share-link') as HTMLInputElement | null)?.select();
            }
          }}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <button className="link" onClick={onClose}>Close</button>
    </div>
  );
}
