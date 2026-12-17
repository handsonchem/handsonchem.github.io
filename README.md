# AP Chem Molecule Lab

A browser app where AP Chemistry students build a molecule once and see why its
structure decides its shape, polarity, intermolecular forces, reaction energy and
acidity. It runs entirely in the browser (no
backend, no accounts), so it works on school Chromebooks.

**Open it:** https://handsonchem.github.io/

## Sections

| Tab | AP units | What students do |
| --- | --- | --- |
| Build | 2 | Draw Lewis structures, see VSEPR shapes in 3D, polarity, resonance; remove an H⁺; check a structure against RDKit |
| Forces | 3 | Compare two substances, see H-bonds and dipole alignment in 3D, rank boiling points |
| Energy | 6, 9 | Balance a reaction, watch bonds break then form, ΔH from bond enthalpies vs ΔH°f, ΔS sign, ΔG with a temperature slider |
| Equilibrium | 7 | Q vs K direction, exact ICE tables for five gas equilibria (with the small-x check), Kc and Kp, a Le Chatelier sandbox (add/remove, volume, temperature, argon, catalyst) graphed over time |
| Acids | 7, 8 | Conjugate-base charge view, the four acid-strength factors, Ka/pH ICE table, buffer beaker with Q vs K, titration curve linked to particles |
| Cells | 9 | Galvanic cell builder with E°cell, ΔG°, K and animated electron and ion flow |
| PES | 1 | Photoelectron spectra for H–Ca, compare two elements, mystery spectra |
| Kinetics | 5 | Particle sandbox with temperature, Ea and catalyst; Maxwell–Boltzmann tail above Ea |
| Lessons & FRQs | all | Guided path per unit, AP-style free-response prompts with model answers, progress |

Every section asks for a prediction before it shows the answer, includes a
misconception check, and respects Teacher mode (answers hidden until revealed).
Progress and written answers are kept in the browser's localStorage only.

### Phase 0 and 1 details (Build tab)

- **2D Lewis editor.** Click to place an atom, drag from an atom to bond it, click a
  bond to cycle single, double, triple. Lone pairs and formal charges
  (FC = V − N − B/2) fill in automatically.
- **Validation.** Counts valence electrons, flags missing octets, and allows
  expanded octets only for period 3 and below. Incomplete octets on B and Be are
  allowed with a note.
- **Best Lewis structure and resonance.** Searches every bond-order arrangement of
  the skeleton and ranks them by the AP rules: complete octets, fewest formal
  charges, negative charge on the most electronegative atom. Equivalent forms are
  listed as resonance structures, and the 3D view shows the averaged hybrid.
- **VSEPR in 3D.** Counts electron domains on every central atom, names the
  electron geometry and molecular shape, and relaxes the domain directions with a
  small repulsion solver in which lone pairs push harder than bonds. H₂O comes out
  at 104.5° and NH₃ at 106.8° without hard-coding. Click an atom to measure angles.
- **Polarity overlay.** Bond dipole arrows from ΔEN (AP crossed-arrow convention),
  a bold net dipole arrow, and a partial-charge colour map.
- **Teaching layer.** Predict-first questions with feedback on the common
  misconceptions ("a polar bond means a polar molecule", "lone pairs don't affect
  shape"), the Unit 2 lesson path (CH₄ → NH₃ → H₂O → CO₂ → SF₄ → XeF₄), a teacher
  projector mode that hides answers until revealed, and share links.

## For teachers

- Pick a molecule from **Load a molecule** or draw one.
- **Teacher mode** enlarges everything for a projector and hides the shape and
  polarity until you press **Reveal answers**.
- **Share** makes a link to the exact structure on screen. Tick *Students must
  predict first* to make students answer before they see the 3D model.
- Link formats: `?p=SF4` opens a preset, `?p=SF4&predict=1` adds predict-first,
  `?lesson=unit2` starts the Unit 2 lesson. Each tab has its own address, such as
  `#acids` or `#cells`, so you can link a class straight to one section.

## Development

```sh
npm install
npm run dev        # local dev server
npm test           # engine unit tests and the golden set
npm run e2e        # browser smoke test of every tab (after npm run build)
npm run build      # production build in dist/
npm run build:single  # everything inlined into one HTML file (dist-single/)
```

The chemistry engine (`src/engine/`) has no React or browser dependencies, so it is
tested directly with Vitest. `tests/golden.json` holds the textbook answers (shape,
angles, polarity, formal charges, resonance count) for 40 molecules, including the
15 in the Phase 1 gate: H₂O, NH₃, CH₄, CO₂, BF₃, SO₂, SO₃, NO₃⁻, CO₃²⁻, PCl₅, SF₄,
ClF₃, XeF₂, SF₆, XeF₄. CI fails if any answer changes.

Other checks in `tests/`: every preset is cross-checked against RDKit
(`@rdkit/rdkit`, connectivity, charge and unpaired electrons); the IMF ranking
matches measured boiling points for all six ranking sets; thermodynamics, acid
strength, pH, titration, cell potential and PES values are pinned to textbook
answers.

Reference data lives in `src/data/`: `elements.json`, `bondEnthalpies.json`
(OpenStax Chemistry 2e Table 7.2), `thermo.json` (ΔH°f and S°), `acids.json` (Ka),
`reductionPotentials.json` (E°) and `pes.json` (approximate AP binding energies).

## Deployment

`.github/workflows/deploy.yml` tests and builds every push and pull request, and
publishes `main` to GitHub Pages. One-time setup in the repository:
**Settings → Pages → Build and deployment → Source: GitHub Actions**.

The site never goes down for an update: a new version is only published after the
unit tests, the build and the browser tests all pass, and GitHub Pages swaps the
whole site at once. If any step fails, the previous version stays live. A deploy
that has started on `main` is never cancelled by a later push; the later push
queues behind it.

## Modelling notes

- Bonds with ΔEN of 0.35 or less (C–H is 0.35) count as nonpolar covalent, so
  hydrocarbons come out nonpolar.
- For expanded-octet atoms the app prefers the structure with the fewest formal
  charges (for example O=S=O for SO₂). The octet-only structure with formal charges
  is also accepted on the AP exam.
- Angles are model estimates. The parent geometry and the direction of each
  distortion (below 109.5°, below 90° and so on) match the textbook; exact values
  differ slightly from measured ones.

- **Bond-enthalpy estimates are approximate by design.** CH₄ combustion comes out
  at −800 kJ against −802.5 kJ tabulated. NH₃ formation comes out at about
  −109 kJ against −91.8 kJ (about 19% off) because average N–H and N≡N values do
  not fit NH₃ exactly. The app shows both numbers and says why they differ.
- Equilibrium K values are the usual textbook Kc values at the temperature shown;
  heating or cooling in the sandbox moves K with the van 't Hoff equation, assuming
  ΔH° stays constant. The sandbox's approach to equilibrium is drawn as a smooth
  exponential in the reaction extent, so the curves always keep the stoichiometry;
  it shows direction and end point, not a real rate law.
- The Build tab's RDKit check downloads RDKit (about 7 MB) from jsDelivr the first
  time it is pressed, so it needs internet access; everything else works offline.

## Roadmap status

All phases of the roadmap (0–5) and the pedagogy layer are built. Ideas beyond the
roadmap: teacher accounts and class dashboards (needs a backend), more molecules
with rings in the IMF sets, and Nernst-equation concentration sliders for cells.

## Visitor stats (private)

The live site counts visits with [GoatCounter](https://www.goatcounter.com): no cookies, no IP addresses, no personal data, only aggregate counts per page (each lab's `#hash` is its own page, e.g. `/kinetics`). Counting only runs on `*.github.io`, never locally, in tests or in the single-file copy.

The stats dashboard is private: https://handson-chemistry.goatcounter.com needs a login. Invite other people under Settings > Users. To use a different site code, set `VITE_GOATCOUNTER_CODE` at build time or change the default in `src/analytics.ts`.
