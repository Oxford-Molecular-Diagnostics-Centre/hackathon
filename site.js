
document.documentElement.classList.add('js');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

function wireFilter(host, items, attr, after) {
  if (!host) return;
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', host).forEach(x => x.setAttribute('aria-pressed', x === b));
    items.forEach(it => { it.hidden = b.dataset.v !== 'all' && it.getAttribute(attr) !== b.dataset.v; });
    if (after) after();
  });
}
wireFilter($('#challenge-filters'), $$('.ch'), 'data-ready', () => {
  $$('.theme').forEach(t => { t.hidden = !$$('.ch', t).some(c => !c.hidden); });
});
wireFilter($('#data-filters'), $$('#data-rows tr'), 'data-tier');
$$('[data-theme-jump]').forEach(link => link.addEventListener('click', () => {
  $('#challenge-filters button[data-v=all]')?.click();
}));

// Participation happens through the linked Microsoft Forms.
const participationQuery = new URLSearchParams(location.search);
const selectedBriefs = {
 'quantum-features': 'Choose a compact biomarker panel',
 'quantum-kernels': 'Test what a quantum kernel adds',
 'quantum-molecules': 'Scope a light-activated molecule benchmark',
 'vaccine': 'Cancer vaccine epitope prioritisation',
 'cfdna-benchmark': 'Multi-cancer blood test benchmark design'
};
const chosen = selectedBriefs[participationQuery.get('challenge')]
 || (participationQuery.get('theme') === 'quantum' ? 'Quantum and hybrid computing' : '')
 || (participationQuery.get('format') === 'decision-sprint' ? 'Evidence-to-experiment sprint' : '');
if ($('#proposal-context') && chosen) {
 $('#selected-challenge').textContent = chosen;
 $('#proposal-context').hidden = false;
}
const audiences = {team:'ai-teams', infrastructure:'supporters', sponsor:'supporters'};
if (document.body.dataset.page === 'propose.html') {
 const selected = audiences[participationQuery.get('role')] || 'clinical-teams';
 $('[data-audience="' + selected + '"]')?.classList.add('audience-selected');
}

const menuButton = $('.nav-toggle');
function closeMenu() { $('.site-head')?.classList.remove('nav-open'); menuButton?.setAttribute('aria-expanded','false'); }
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open)); $('.site-head').classList.toggle('nav-open', open);
});
$('#site-nav')?.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') { closeMenu(); menuButton.focus(); } });
// Open a collapsed brief when reached through a deep link.
function revealLinkedBrief() {
  const el = document.getElementById(location.hash.slice(1));
  for (let ancestor = el?.parentElement; ancestor; ancestor = ancestor.parentElement) {
    if (ancestor.tagName === 'DETAILS') ancestor.open = true;
  }
  if (el?.matches('.ch')) el.querySelector('details')?.setAttribute('open','');
  if (el?.matches('details')) el.setAttribute('open','');
}
addEventListener('hashchange', revealLinkedBrief); revealLinkedBrief();

// LEGACY_SINGLE_PAGE_ROUTES
const LEGACY_ROUTES = {"take-part-home": "index.html", "research-themes": "index.html", "clinical": "index.html", "explore": "index.html", "small-challenges": "index.html", "community": "index.html", "how": "programme.html", "decision-sprint": "programme.html", "schedule": "programme.html", "who": "programme.html", "faq": "programme.html", "terms": "programme.html", "why": "programme.html", "review": "programme.html", "challenges": "challenges.html", "cfdna-benchmark": "challenges.html", "challenge-filters": "challenges.html", "theme-blood": "challenges.html", "multimodal": "challenges.html", "platelet": "challenges.html", "nanopore": "challenges.html", "harmonise": "challenges.html", "theme-tissue": "challenges.html", "histology": "challenges.html", "spatial": "challenges.html", "theme-predict": "challenges.html", "proteomic": "challenges.html", "immuno": "challenges.html", "theme-drugs": "challenges.html", "binding": "challenges.html", "theme-validation": "challenges.html", "assay-prototypes": "challenges.html", "functional-omics": "challenges.html", "theme-quantum": "challenges.html", "quantum-features": "challenges.html", "quantum-kernels": "challenges.html", "quantum-molecules": "challenges.html", "theme-vaccines": "vaccines.html", "vaccine-epitopes": "vaccines.html", "prior-art": "vaccines.html", "vaccine-brief": "vaccines.html", "fair-comparison": "quantum.html", "visual-notebook": "quantum.html", "data": "resources.html", "data-filters": "resources.html", "data-rows": "resources.html", "infrastructure": "resources.html", "data-protection": "resources.html", "sources": "resources.html", "quantum-resources": "resources.html", "community-resources": "resources.html", "events": "precedents.html", "event-grand-challenges": "precedents.html", "event-assay-a-thon": "precedents.html", "event-tesla": "precedents.html", "event-immrep25": "precedents.html", "event-tap": "precedents.html", "event-adaptyv-pmhc": "precedents.html", "event-gem-rbx1": "precedents.html", "event-dream-pd1": "precedents.html", "event-aurora": "precedents.html", "deck-mapping": "precedents.html", "overlap": "precedents.html", "review-before-launch": "precedents.html", "join": "propose.html", "proposal-context": "propose.html", "selected-challenge": "propose.html"};
if (document.body.dataset.page === 'index.html' && location.hash) {
  const id = location.hash.slice(1); const page = LEGACY_ROUTES[id];
  if (page && page !== 'index.html' && !document.getElementById(id)) location.replace(page + location.hash);
}
