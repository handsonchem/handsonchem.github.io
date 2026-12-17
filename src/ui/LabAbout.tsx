/** A short "About this lab" panel at the top of each section: what it teaches and how to use it. */
type About = { teaches: string; steps: string[] };

const ABOUT: Record<string, About> = {
  build: {
    teaches: 'Lewis structures, formal charge, resonance, VSEPR shapes and molecular polarity (Unit 2).',
    steps: [
      'Pick a molecule from Load a molecule, or draw one: click to place an atom, drag from one atom to another to bond them, and click a bond to make it double or triple.',
      'Lone pairs and formal charges fill in for you. Fix any warning, such as a missing octet.',
      'Answer the prediction question, then read the shape and polarity cards.',
      'Turn the 3D model to see the shape, bond dipoles and net dipole. Click an atom to measure its angles.',
      'Press Remove H⁺ to see the conjugate base.',
    ],
  },
  forces: {
    teaches: 'Intermolecular forces (dispersion, dipole–dipole, hydrogen bonding, ion–dipole) and how they set boiling points (Unit 3).',
    steps: [
      'Pick two substances and predict which one boils higher.',
      'Read the forces the lab finds in each, and the explanation of which wins.',
      'In See the attraction, green dashes are hydrogen bonds and pink dashes line up δ+ with δ−.',
      'Try Ranking mode to put several substances in boiling-point order.',
    ],
  },
  reactions: {
    teaches: 'Balancing equations, ΔH from bond enthalpies and from ΔH°f, the sign of ΔS, and ΔG = ΔH − TΔS (Units 6 and 9).',
    steps: [
      'Pick a reaction or build your own from the species list; press Balance if you need the coefficients.',
      'Watch every reactant bond break (energy in) and every product bond form (energy out).',
      'Compare the bond-enthalpy estimate of ΔH with the value from ΔH°f.',
      'Move the temperature slider to see when ΔG changes sign.',
    ],
  },
  equilibrium: {
    teaches: 'The equilibrium constant K, the reaction quotient Q, ICE tables, Kp and Kc, and Le Chatelier’s principle (Unit 7).',
    steps: [
      'Pick a reaction. The cards show Kc, Kp and whether the forward reaction is endo- or exothermic.',
      'Type starting concentrations, or press Products only, then predict which way the mixture shifts by comparing Q with K.',
      'Read the ICE table: the Change row comes from the coefficients, and the Equilibrium row is solved exactly. Check the “x is small” shortcut when it appears.',
      'In the sandbox, add or remove a substance, change the volume or temperature, or add argon or a catalyst, and watch the graph settle back to Q = K.',
      'Answer the four Le Chatelier checks.',
    ],
  },
  acids: {
    teaches: 'Acid strength from conjugate-base stability, Ka and pH with an ICE table, buffers, and titration curves (Units 7 and 8).',
    steps: [
      'Press Remove H⁺ and see where the negative charge goes on the conjugate base.',
      'Work through the four acid-strength factors by predicting which acid in each pair is stronger.',
      'Choose a weak acid and concentration to solve the ICE table and check the 5% shortcut.',
      'Add strong acid or base to the buffer beaker and watch Q return to K.',
      'Drag the volume slider along the titration curve to see what is in the flask.',
    ],
  },
  cells: {
    teaches: 'Galvanic cells: anode and cathode, E°cell, ΔG° = −nFE° and K, and how electrons and ions move (Unit 9).',
    steps: [
      'Pick two different half-cells and predict which electrode is the anode.',
      'Watch electrons flow through the wire and ions cross the salt bridge.',
      'Read E°cell, ΔG° and K for the cell you built.',
      'Answer the salt-bridge check.',
    ],
  },
  pes: {
    teaches: 'Reading photoelectron spectra: binding energy, electrons per subshell and electron configuration (Unit 1).',
    steps: [
      'Pick an element from H to Ca. Each peak is a subshell: its position is how tightly the electrons are held, its height is how many there are.',
      'Blue peaks are s subshells and red peaks are p subshells.',
      'Compare two elements and explain the shift in the peaks.',
      'Identify the element behind the mystery spectrum.',
    ],
  },
  kinetics: {
    teaches: 'Collision theory: activation energy, temperature, catalysts and the Maxwell–Boltzmann distribution (Unit 5).',
    steps: [
      'Set the temperature and activation energy, or add a catalyst.',
      'Watch blue A and red B particles: a collision makes grey product only if it carries at least Ea.',
      'See how much of the energy distribution lies above Ea, and how that changes the rate.',
      'Answer the check on why heating speeds a reaction up.',
    ],
  },
  challenges: {
    teaches: 'A guided path through each unit, and AP-style free-response questions with model answers (all units).',
    steps: [
      'Choose a unit lesson. A tick appears once you answer a question in that part of the lab.',
      'Write your free-response answer first, then compare it with the model answer.',
      'Check Your progress to see what you have done. It is stored only in this browser.',
    ],
  },
};

export function LabAbout({ tab }: { tab: string }) {
  const a = ABOUT[tab];
  if (!a) return null;
  return (
    <details className="lab-about">
      <summary>
        <b>About this lab.</b> {a.teaches}
      </summary>
      <div className="lab-about-body">
        <h2>How to use it</h2>
        <ol>
          {a.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="note">Teacher mode, top right, enlarges everything for a projector and hides answers until you reveal them.</p>
      </div>
    </details>
  );
}
