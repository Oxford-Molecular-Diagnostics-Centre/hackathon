# Reproducible scientific figures

Run `python make_figures.py` from this folder after installing `requirements.txt` in your Python environment. Outputs are vector PDF and SVG plus 600 dpi PNG. Use `--dpi 150` for a faster preview. Random seeds are fixed; numerical intermediates are exported to `data/derived`.

Run `python update_manuscript.py --manuscript /path/to/Quantum_cancer_review_revised.docx` to place the six plots in this review. This updates the manuscript and creates the figure and reproducibility ZIP files. It expects the review's existing paragraph anchors and preserves its references and editable tables.

## What is data and what is an illustration

- Figure 1 uses a hand-curated CSV describing selected sources already cited in the review. A blank evidence cell means **not documented in the checked source**, not that the experiment was never performed. Hardware can mean a subroutine; it does not imply a full pipeline was run on a QPU. This is a selected atlas, not a systematic-review denominator. The genomic MPS device tests are emulators, as stated in Section V of version 2.
- Figure 2 computes single-bipartition Schmidt spectra for three synthetic DNA sequences. It is not a reconstruction of the published MPS experiment or a claim about real-genome compressibility. One-hot position/base states are normalized and reshaped at the central qubit cut. The discarded weight is the sum of squared singular values excluded at that cut, not a global MPS preparation error.
- Figure 3 computes a synthetic feature-selection QUBO exactly by enumerating all 4,096 bit strings for 12 synthetic genes. It uses absolute Pearson correlations to illustrate relevance and redundancy, whereas the cited single-cell study uses mutual information. No quantum annealer is used and no quantum advantage is inferred. The figure displays optimization mechanics, not biomarker discovery.
- Figure 4 combines a schematic energy-level diagram with three separately reported resource ranges from the photosensitizer preprint. Energy levels are arbitrary. Range endpoints are not paired molecular configurations. Physical and logical qubits are not equated.
- Figure 5 computes a two-qubit fidelity kernel on synthetic features and samples ideal Bernoulli measurement outcomes. It simulates finite-shot noise, not gate noise, patient data, diagnostic accuracy or a hardware benchmark. The feature map is specified in the source and caption. Independent upper-triangle entries are mirrored; the shot-estimated matrix need not remain positive semidefinite.
- Figure 6 evaluates an explicit analytical cost model. It is not a measured runtime result or a hardware forecast. The model is `S = 1 / ((1-f) + f/s + h)`, where `f` is the fraction of the original classical runtime accelerated, `s` its acceleration and `h` added overhead divided by the original runtime.

## Files and scientific checks

`data/study_evidence.csv` and `data/resource_ranges.csv` contain source links and manuscript reference numbers. The script checks state normalization, Schmidt-weight conservation, exact QUBO cardinality, noiseless-kernel symmetry and positive semidefiniteness, and the unit-speed/no-overhead cost-model identity. Numerical arrays and figure metadata are saved with the outputs. Editing a CSV and rerunning regenerates the applicable plots.

These examples are additional explanatory analyses for a narrative review. Authors should review them and describe their synthetic and analytical status accurately in any submission. They are not new biological evidence.
