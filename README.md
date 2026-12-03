# Cancer AI Challenges

A static website for focused cancer research challenges, with three participation routes:

1. Clinical and research teams proposing questions.
2. AI and data science teams participating in the work.
3. Infrastructure providers and sponsors enabling the challenges.

The third route offers separate infrastructure and sponsorship forms. Quantum and hybrid computing is one of seven research themes.

## Editing and building

Edit page fragments in `content/pages/`, page metadata in `content/pages.json`, and shared branding, navigation and footer content in `content/layout.html`.

`content/participation.json` defines the three entry cards. `content/forms.json` holds the four Microsoft Forms **response** URLs. Do not put editor or collaboration URLs on the public site.

The related-initiatives page is generated from `research/precedents.json` by `scripts/event_review.py`. Community links include the CRUK Data Interest Groups, its Slack discussion channel and Cancer Grand Challenges. The programme explains our smaller, bounded challenge format.

Regenerate the HTML after changes:

```sh
python scripts/build_site.py
python scripts/check_site.py
```

`styles.css`, `visuals.css` and `site.css` contain the original components; `v3.css` contains the current presentation and responsive overrides. `site.js` handles navigation, catalogue filters, linked briefs and participation context. All four form links work without JavaScript.

## Local preview

From the parent Hackathon directory:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/v3/.

With Playwright and Google Chrome installed, the browser regression script can be run from this directory while that server is running:

```sh
node scripts/browser_check.cjs
```

Set `BROWSER_CHANNEL=msedge` to use Edge. The script checks page layouts, assets, form links, filters, deep links, community resources and mobile navigation. Preview PNGs are local review artifacts.

## GitHub Pages

The generated HTML, styles, scripts and local assets are ready for static hosting. Publish this repository's root through GitHub Pages. Python is used only to rebuild the static files; it is not needed by the hosted site. Relative links support a project URL such as `/hackathon/`. `.nojekyll` identifies the output as a plain static site.

Participation opens the appropriate Microsoft Form. Response access, retention, permissions and collection settings are managed in Microsoft Forms; there is no submission backend in this repository. Search indexing is enabled.

## Research illustrations

Native SVG diagrams are schematics. Two scientific figures copied from the supplied quantum materials illustrate synthetic feature selection and kernel sampling. Their provenance and methodological limits are recorded in `assets/research/README.md` and `SOURCE-NOTES.md`. They are not patient results or evidence of quantum advantage.
