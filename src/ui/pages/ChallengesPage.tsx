import { useState } from 'react';
import { Section, useReveal } from '../common';
import { loadAnswer, resetProgress, saveAnswer, useProgress } from '../progress';

type Lesson = { unit: string; title: string; steps: { text: string; href: string; module?: string }[] };

export const LESSONS: Lesson[] = [
  {
    unit: 'Unit 1',
    title: 'Atomic structure and PES',
    steps: [
      { text: 'Read the sodium spectrum: count electrons in each peak.', href: '#pes' },
      { text: 'Compare O and F: why do all F peaks sit further left?', href: '#pes', module: 'pes' },
      { text: 'Solve three mystery spectra.', href: '#pes', module: 'pes' },
    ],
  },
  {
    unit: 'Unit 2',
    title: 'Lewis structures, VSEPR and polarity',
    steps: [
      { text: 'Run the Unit 2 lesson on the Build page (CH₄ → XeF₄), predicting each shape first.', href: '?lesson=unit2#build', module: 'build' },
      { text: 'Draw CO₂ and SO₂ yourself: same formula pattern, different polarity. Why?', href: '#build' },
      { text: 'Load O₃ and step through its resonance forms.', href: '#build' },
    ],
  },
  {
    unit: 'Unit 3',
    title: 'Intermolecular forces',
    steps: [
      { text: 'Compare ethanol and dimethyl ether: same formula, different boiling points.', href: '#forces', module: 'forces' },
      { text: 'Answer the “what breaks when water boils” check.', href: '#forces', module: 'misconceptions' },
      { text: 'Rank every boiling-point set.', href: '#forces', module: 'ranking' },
    ],
  },
  {
    unit: 'Units 5 and 9',
    title: 'Kinetics and thermodynamics',
    steps: [
      { text: 'Methane combustion: predict exo or endo, then compare ΔH from bond enthalpies with the table.', href: '#reactions', module: 'reactions' },
      { text: 'N₂O₄ ⇌ 2NO₂: drag the temperature until ΔG changes sign.', href: '#reactions' },
      { text: 'Kinetics sandbox: raise T by 50 K and watch the tail of the distribution.', href: '#kinetics', module: 'kinetics' },
    ],
  },
  {
    unit: 'Unit 7',
    title: 'Equilibrium',
    steps: [
      { text: 'Start N₂O₄ ⇌ 2NO₂ from products only: compare Q with K and predict the shift.', href: '#equilibrium', module: 'equilibrium' },
      { text: 'Solve the N₂ + O₂ ⇌ 2NO ICE table and check whether “x is small” holds.', href: '#equilibrium' },
      { text: 'In the sandbox, halve the volume for N₂O₄ and then for H₂ + I₂. Why does only one shift?', href: '#equilibrium' },
    ],
  },
  {
    unit: 'Unit 8',
    title: 'Acids and bases',
    steps: [
      { text: 'Remove H⁺ from acetic acid and ethanol: where does the charge go?', href: '#acids' },
      { text: 'Work through the four factor presets.', href: '#acids', module: 'acids' },
      { text: 'Add acid and base to the buffer; then titrate acetic acid to equivalence.', href: '#acids' },
    ],
  },
  {
    unit: 'Unit 9',
    title: 'Electrochemistry',
    steps: [
      { text: 'Build a Zn/Cu cell and predict the anode.', href: '#cells', module: 'cells' },
      { text: 'Swap in Ag⁺/Ag: how do E°, ΔG° and K change?', href: '#cells' },
      { text: 'Answer the salt bridge check.', href: '#cells', module: 'misconceptions' },
    ],
  },
];

type Frq = { id: string; unit: string; prompt: string; parts: string[]; model: string[]; href: string };

export const FRQS: Frq[] = [
  {
    id: 'frq-shape',
    unit: 'Unit 2',
    prompt: 'SF₄ and CF₄ both have four fluorine atoms bonded to a central atom.',
    parts: ['(a) Draw the Lewis structure of SF₄.', '(b) Identify the molecular geometry of each.', '(c) Explain why CF₄ is nonpolar but SF₄ is polar.'],
    model: [
      '(a) S in the center with four S–F single bonds and one lone pair on S; three lone pairs on each F (34 valence electrons).',
      '(b) CF₄: tetrahedral. SF₄: seesaw (trigonal bipyramidal electron geometry with the lone pair equatorial).',
      '(c) The four C–F bond dipoles in CF₄ point to the corners of a tetrahedron and cancel. In SF₄ the lone pair makes the shape asymmetric, so the S–F bond dipoles do not cancel and there is a net dipole.',
    ],
    href: '#build',
  },
  {
    id: 'frq-imf',
    unit: 'Unit 3',
    prompt: 'Ethanol (C₂H₅OH) boils at 78 °C and dimethyl ether (CH₃OCH₃) boils at −24 °C.',
    parts: ['(a) Both have the formula C₂H₆O. Explain the difference in boiling points in terms of intermolecular forces.', '(b) Does boiling ethanol break any covalent bonds? Justify.'],
    model: [
      '(a) Ethanol has an H bonded to O, so its molecules hydrogen-bond to each other. Dimethyl ether has no O–H; its strongest forces are dipole–dipole. Both have similar London forces (same electrons), so the extra hydrogen bonding in ethanol needs more energy to overcome.',
      '(b) No. Boiling separates molecules by overcoming intermolecular forces; the vapor is still C₂H₅OH, so no covalent bonds break.',
    ],
    href: '#forces',
  },
  {
    id: 'frq-thermo',
    unit: 'Unit 9',
    prompt: 'For N₂O₄(g) → 2NO₂(g), ΔH° = +57.2 kJ/mol and ΔS° = +175.9 J/(mol·K).',
    parts: ['(a) Is the reaction thermodynamically favorable at 298 K? Show your calculation.', '(b) Calculate the temperature above which the reaction becomes favorable.', '(c) Explain the sign of ΔS° in terms of particles.'],
    model: [
      '(a) ΔG° = ΔH° − TΔS° = 57.2 − 298(0.1759) = +4.8 kJ/mol. ΔG° > 0, so it is not favorable at 298 K.',
      '(b) ΔG° = 0 at T = ΔH°/ΔS° = 57.2 / 0.1759 ≈ 325 K. Above about 325 K the reaction is favorable.',
      '(c) One mole of gas becomes two moles of gas, so there are more possible arrangements (microstates): ΔS° > 0.',
    ],
    href: '#reactions',
  },
  {
    id: 'frq-equilibrium',
    unit: 'Unit 7',
    prompt: 'At 100 °C, N₂O₄(g) ⇌ 2NO₂(g) has Kc = 0.36. A flask starts with 0.100 M N₂O₄ and no NO₂.',
    parts: ['(a) Write the expression for Kc.', '(b) Calculate the equilibrium concentrations of N₂O₄ and NO₂.', '(c) The flask is compressed to half its volume. Predict the direction of the shift and justify it by comparing Q with K.', '(d) The forward reaction is endothermic. How does K change if the temperature is raised?'],
    model: [
      '(a) Kc = [NO₂]² / [N₂O₄].',
      '(b) ICE: [N₂O₄] = 0.100 − x, [NO₂] = 2x. 4x² / (0.100 − x) = 0.36, so 4x² + 0.36x − 0.036 = 0 and x = 0.060 M. [N₂O₄] = 0.040 M, [NO₂] = 0.120 M. (x is 60% of 0.100, so the small-x shortcut cannot be used.)',
      '(c) Halving V doubles both concentrations: Q = (2 × 0.120)² / (2 × 0.040) = 0.72 > K. The reaction shifts left, toward N₂O₄, the side with fewer moles of gas.',
      '(d) Heat acts as a reactant, so raising T shifts the equilibrium right and K increases.',
    ],
    href: '#equilibrium',
  },
  {
    id: 'frq-acid',
    unit: 'Unit 8',
    prompt: 'Acetic acid, CH₃COOH, has Ka = 1.8 × 10⁻⁵. Trichloroacetic acid, CCl₃COOH, has Ka = 0.22.',
    parts: ['(a) Calculate the pH of 0.10 M CH₃COOH.', '(b) Explain, in terms of the structure of the conjugate bases, why CCl₃COOH is the stronger acid.', '(c) What is the pH at the half-equivalence point when 0.10 M CH₃COOH is titrated with NaOH? Justify.'],
    model: [
      '(a) x² / (0.10 − x) = 1.8 × 10⁻⁵; x ≈ 1.3 × 10⁻³ M = [H₃O⁺]; pH ≈ 2.87.',
      '(b) The three electronegative Cl atoms pull electron density away from the carboxylate group (inductive effect), spreading out the negative charge of CCl₃COO⁻. A more stable conjugate base means a stronger acid.',
      '(c) pH = pKa = 4.74, because [CH₃COOH] = [CH₃COO⁻], so log([A⁻]/[HA]) = 0.',
    ],
    href: '#acids',
  },
  {
    id: 'frq-cell',
    unit: 'Unit 9',
    prompt: 'A galvanic cell is built from Zn in 1 M Zn²⁺ and Cu in 1 M Cu²⁺.',
    parts: ['(a) Identify the anode and write its half-reaction.', '(b) Calculate E°cell and ΔG°.', '(c) Describe the movement of ions in the salt bridge.'],
    model: [
      '(a) Zn is the anode (lower E°, −0.76 V): Zn(s) → Zn²⁺(aq) + 2e⁻.',
      '(b) E°cell = 0.34 − (−0.76) = 1.10 V. ΔG° = −nFE° = −2(96 485)(1.10) = −212 kJ/mol.',
      '(c) Anions move toward the Zn (anode) compartment, where Zn²⁺ is being produced; cations move toward the Cu (cathode) compartment, where Cu²⁺ is being used up. This keeps both solutions neutral.',
    ],
    href: '#cells',
  },
  {
    id: 'frq-kinetics',
    unit: 'Unit 5',
    prompt: 'A reaction has an activation energy of 50 kJ/mol.',
    parts: ['(a) Using the Maxwell–Boltzmann distribution, explain why the rate increases when the temperature increases from 300 K to 310 K.', '(b) A catalyst is added. Explain how it changes the rate, using the same distribution.'],
    model: [
      '(a) At higher temperature the distribution flattens and shifts to higher energies, so a larger fraction of collisions have energy ≥ Ea. More effective collisions per second means a faster rate (here about 1.9 times faster).',
      '(b) A catalyst provides a different pathway with a lower Ea. The Ea line moves left on the same distribution, so a larger fraction of collisions are effective. The distribution itself does not change.',
    ],
    href: '#kinetics',
  },
  {
    id: 'frq-pes',
    unit: 'Unit 1',
    prompt: 'The photoelectron spectrum of an element shows peaks at 104, 6.84, 3.67 and 0.50 MJ/mol with relative heights 2 : 2 : 6 : 1.',
    parts: ['(a) Identify the element.', '(b) Explain why the peak at 0.50 MJ/mol is so much lower in energy than the one at 3.67 MJ/mol.'],
    model: [
      '(a) 2 + 2 + 6 + 1 = 11 electrons: sodium, 1s² 2s² 2p⁶ 3s¹.',
      '(b) The 3s electron is in a higher shell, farther from the nucleus, and is shielded by the ten core electrons, so it feels a much smaller effective nuclear charge and needs less energy to remove.',
    ],
    href: '#pes',
  },
];

export function ChallengesPage() {
  const progress = useProgress();
  const count = (m?: string) => (m ? Object.values(progress[m] ?? {}).filter(Boolean).length : 0);
  const modules = Object.entries(progress);
  return (
    <div className="page">
      <Section title="Guided lessons" lead="A short path through each unit. A tick appears once you have answered a question in that part of the lab on this device.">
        <div className="lessons">
          {LESSONS.map((l) => (
            <article key={l.unit} className="card">
              <h3>
                <span className="tag">{l.unit}</span> {l.title}
              </h3>
              <ol>
                {l.steps.map((s, i) => (
                  <li key={i}>
                    <a href={s.href}>{s.text}</a> {s.module && count(s.module) > 0 && <span className="ok" aria-label="done">✓</span>}
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </Section>
      <Section title="AP-style free response" lead="Write your answer first; it is saved in this browser. Then compare with the model answer.">
        {FRQS.map((f) => (
          <FrqCard key={f.id} f={f} />
        ))}
      </Section>
      <Section title="Your progress" lead="Stored only in this browser. Nothing is sent anywhere.">
        {modules.length === 0 ? (
          <p className="note">No answers yet.</p>
        ) : (
          <table className="progress">
            <thead>
              <tr>
                <th>Area</th>
                <th>Correct</th>
                <th>Attempted</th>
              </tr>
            </thead>
            <tbody>
              {modules.map(([m, items]) => (
                <tr key={m}>
                  <td>{m}</td>
                  <td>{Object.values(items).filter(Boolean).length}</td>
                  <td>{Object.keys(items).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <button onClick={() => resetProgress()}>Reset progress</button>
      </Section>
    </div>
  );
}

function FrqCard({ f }: { f: Frq }) {
  const [text, setText] = useState(() => loadAnswer(f.id));
  const [show, setShow] = useState(false);
  const [hidden, reveal] = useReveal(f.id);
  return (
    <article className="card frq">
      <h3>
        <span className="tag">{f.unit}</span> {f.prompt}
      </h3>
      <ul className="parts">
        {f.parts.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <textarea
        value={text}
        rows={5}
        placeholder="Your answer…"
        aria-label={`Your answer to: ${f.prompt}`}
        onChange={(e) => {
          setText(e.target.value);
          saveAnswer(f.id, e.target.value);
        }}
      />
      <div className="seg-row">
        <button
          onClick={() => {
            if (hidden) reveal();
            setShow(!show);
          }}
          disabled={!text.trim() && !show}
          title={!text.trim() ? 'Write an answer first' : undefined}
        >
          {show ? 'Hide model answer' : 'Show model answer'}
        </button>
        <a href={f.href}>Explore it in the lab</a>
      </div>
      {show && !hidden && (
        <div className="answer right model">
          {f.model.map((m) => (
            <p key={m}>{m}</p>
          ))}
        </div>
      )}
    </article>
  );
}
