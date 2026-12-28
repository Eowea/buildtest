// Écrit une page par héros, en français (<id>/index.html) et en anglais (en/<id>/index.html),
// l'accueil anglais (en/index.html) et sitemap.xml, à partir d'index.html, data.js, bannieres.js et
// presentations.js.
//
// Chaque page est le site lui-même : même en-tête, même code. Seuls changent le titre, la
// description, l'image de partage et un premier contenu en toutes lettres (nom, builds,
// talents, conseils). Google et Discord lisent ce contenu ; app.js le remplace aussitôt par
// la vraie fiche.
//
// Lancé par .github/workflows/pages.yml quand data.js ou index.html changent, ou à la main :
//   node .github/scripts/pages.mjs
// Ne jamais modifier ces pages à la main : elles sont réécrites.

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const DEPOT = (process.env.GITHUB_REPOSITORY || process.cwd()).split(/[\\/]/).pop();
const SITE = `https://eowea.github.io/${DEPOT}/`;
const MARQUE = '<!-- Page écrite par .github/scripts/pages.mjs : ne pas modifier. -->';

const lire = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const { HEROES, BANNIERES, PRESENTATIONS, artDeFiche, teteDeFiche } = vm.runInNewContext(['data.js', 'bannieres.js', 'presentations.js'].map(lire).join('\n') + '\n;({ HEROES, BANNIERES, PRESENTATIONS, artDeFiche, teteDeFiche })');

// Les titres sont ceux qu'app.js pose ensuite (pageTitle et homeTitle).
const LANGUES = {
  fr: {
    dossier: '', locale: 'fr_FR',
    roles: { Tank: 'Tank', Bruiser: 'Bruiser', Healer: 'Soigneur', Support: 'Soutien', AssassinMelee: 'Assassin Mêlée', AssassinDistance: 'Assassin Distance' },
    difficulte: n => `Difficulté\u00a0: ${['basse', 'moyenne', 'élevée', 'très élevée'][n - 1]}`,
    niveau: n => `Niveau ${n} : `, conseils: 'Conseils',
    titre: nom => `${nom} : builds et talents HotS - Eowea`,
    titreCourt: nom => `${nom} : builds et talents`,
    description: (nom, nb) => `${nom} dans Heroes of the Storm : ${nb > 1 ? `${nb} builds` : 'le build'}, les talents à prendre, le code à copier en jeu et des conseils.`
  },
  en: {
    dossier: 'en/', locale: 'en_US',
    roles: { Tank: 'Tank', Bruiser: 'Bruiser', Healer: 'Healer', Support: 'Support', AssassinMelee: 'Melee Assassin', AssassinDistance: 'Ranged Assassin' },
    difficulte: n => `Difficulty: ${['Easy', 'Medium', 'Hard', 'Very Hard'][n - 1]}`,
    niveau: n => `Level ${n}: `, conseils: 'Tips',
    titre: nom => `${nom}: HotS builds and talents - Eowea`,
    titreCourt: nom => `${nom}: builds and talents`,
    description: (nom, nb) => `${nom} in Heroes of the Storm: ${nb > 1 ? `${nb} builds` : 'the build'}, which talents to pick, the code to copy in game and tips.`,
    accueil: { titre: 'Eowea - HotS Builds', description: "Eowea's Heroes of the Storm builds: for every hero, which talents to pick, the code to copy in game and tips to play them well." }
  }
};
const PALIERS = [1, 4, 7, 10, 13, 16, 20];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

const fr = v => (v && typeof v === 'object' ? v.fr : v) || '';
const dans = (v, l) => (v && typeof v === 'object' ? v[l] || v.fr : v) || '';
const esc = v => String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// « 8 Décembre 2026 » → 2026-12-08 ; vide si la date n'est pas lisible.
function dateIso(texte) {
  const m = String(texte).toLowerCase().match(/^(\d{1,2})(?:er)? (\S+) (\d{4})$/);
  const mois = m ? MOIS.indexOf(m[2]) + 1 : 0;
  return mois ? `${m[3]}-${String(mois).padStart(2, '0')}-${m[1].padStart(2, '0')}` : '';
}

const buildsDe = h => (h.builds || []).filter(b => b.enabled !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

function talentsDe(h, b, l) {
  return (b.talentSelections || []).map(s => {
    const talent = (h.talentPool || []).find(p => p.id === s.primaryId);
    const palier = h.talentLevels?.[PALIERS.indexOf(s.level)] ?? s.level;
    return talent ? `<li>${LANGUES[l].niveau(palier)}${esc(dans(talent.name, l))}</li>` : '';
  }).join('');
}

// La bannière est celle de la vraie fiche (renderDetail, app.js) : elle ne bouge pas quand
// app.js prend la suite. Le reste n'apparaît que si la page tarde vraiment (site.css).
function contenu(h, l) {
  const teinte = BANNIERES[h.id], difficulte = PRESENTATIONS[h.id]?.[0];
  return `<div class="fiche-heros est-statique" style="--teinte:${teinte ?? 250}"><div class="bloc"><section class="banniere">${artDeFiche(h)}`
    + `<div class="banniere-texte">${teteDeFiche(h, esc(dans(h.name, l)), esc(LANGUES[l].roles[h.role] || h.role), difficulte && LANGUES[l].difficulte(difficulte))}<p class="detail-headline">${esc(dans(h.headline, l))}</p></div></section>`
    + `<div class="carte attente">`
    + buildsDe(h).map(b => `<h3>${esc(dans(b.label, l))}</h3><p>${esc(dans(b.summary, l))}</p><ul>${talentsDe(h, b, l)}</ul>${b.buildCode ? `<p><code>${esc(b.buildCode)}</code></p>` : ''}`).join('')
    + `<h3>${LANGUES[l].conseils}</h3><ul>${(h.tips || []).map(c => `<li>${esc(dans(c, l))}</li>`).join('')}</ul></div></div></div>`;
}

// Le modèle : index.html sans ses commentaires ni les balises propres à l'accueil.
const modele = lire('index.html')
  .replace(/<!--(?!\[)[\s\S]*?-->/g, '')
  .replace(/^\s*<(?:title>.*<\/title>|meta (?:name="(?:description|robots|twitter:[^"]*)"|property="og:[^"]*")[^>]*>|link rel="canonical"[^>]*>)\s*$/gm, '')
  .replace(/\n(?:[ \t]*\n)+/g, '\n');

function remplacer(texte, cherche, par) {
  if (texte.split(cherche).length !== 2) throw new Error(`index.html : « ${cherche} » devrait s'y trouver une fois`);
  return texte.replace(cherche, () => par);
}

// La page d'un héros, ou l'accueil sans héros (en anglais seulement : l'accueil français est index.html).
function page(h, l) {
  const L = LANGUES[l], adresse = `${SITE}${L.dossier}${h ? h.id + '/' : ''}`;
  const nom = h ? dans(h.name, l) : 'Eowea Builds', phrase = h ? dans(h.headline, l) : L.accueil.description;
  const description = h ? `${L.description(nom, buildsDe(h).length)} ${phrase}`.trim() : phrase;
  const partage = [h?.id, 'accueil'].map(n => `assets/partage/${L.dossier}${n}.jpg`).find(f => fs.existsSync(f));
  const tete = [
    `<title>${esc(h ? L.titre(nom) : L.accueil.titre)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    // Le site de test reste hors de Google ; sur builds, chaque page donne son adresse exacte.
    DEPOT === 'builds' ? `<link rel="canonical" href="${adresse}" />` : `<meta name="robots" content="noindex" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Eowea Builds" />`,
    `<meta property="og:locale" content="${L.locale}" />`,
    `<meta property="og:url" content="${adresse}" />`,
    `<meta property="og:title" content="${esc(h ? L.titreCourt(nom) : L.accueil.titre)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    ...(partage ? [
      `<meta property="og:image" content="${SITE}${partage}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta property="og:image:alt" content="${esc(nom)}" />`
    ] : []),
    `<meta name="twitter:card" content="summary_large_image" />`,
    // Un visiteur qui a choisi l'autre langue ne voit pas d'abord le texte de celle-ci.
    `<script>try { var l = localStorage.getItem('eowea_lang'); if (l && l !== '${l}') document.documentElement.classList.add('autre-langue'); } catch (e) { /* navigation privée */ }</script>`
  ].map(x => '  ' + x).join('\n');
  const profondeur = '../'.repeat((L.dossier ? 1 : 0) + (h ? 1 : 0));
  let p = remplacer(modele, '<base href="./" />', `<base href="${profondeur}" />\n` + tete);
  p = remplacer(p, '<!DOCTYPE html>', '<!DOCTYPE html>\n' + MARQUE);
  if (l === 'en') {
    p = remplacer(p, '<html lang="fr">', '<html lang="en">');
    p = remplacer(p, 'placeholder="Rechercher un héros..."', 'placeholder="Search for a hero..."');
  }
  return h ? remplacer(p, '<div id="detailView"></div>', `<div id="detailView">${contenu(h, l)}</div>`) : p;
}

function ecrire(fichier, texte) {
  if (fs.existsSync(fichier) && lire(fichier) === texte) return 0;
  fs.mkdirSync(path.dirname(fichier), { recursive: true });
  fs.writeFileSync(fichier, texte);
  return 1;
}

const heros = HEROES.filter(h => h.enabled !== false);
const estPage = d => fs.existsSync(`${d}/index.html`) && lire(`${d}/index.html`).includes(MARQUE);
let ecrites = 0, retirees = 0;
for (const h of heros) {
  // Un identifiant devient un dossier : ni caractère spécial, ni dossier déjà pris par autre chose.
  if (!/^[a-z0-9_-]+$/i.test(h.id) || h.id === 'en' || (fs.existsSync(h.id) && !estPage(h.id))) throw new Error(`Identifiant inutilisable comme adresse : ${h.id}`);
  for (const l in LANGUES) ecrites += ecrire(`${LANGUES[l].dossier}${h.id}/index.html`, page(h, l));
}
ecrites += ecrire('en/index.html', page(null, 'en'));

// Un héros retiré ou masqué n'a plus de page.
const ids = new Set([...heros.map(h => h.id), 'en']);
for (const { dossier } of Object.values(LANGUES)) {
  for (const d of fs.readdirSync(dossier || '.', { withFileTypes: true })) {
    const chemin = dossier + d.name;
    if (!d.isDirectory() || ids.has(d.name) || !estPage(chemin)) continue;
    fs.unlinkSync(`${chemin}/index.html`);
    if (!fs.readdirSync(chemin).length) fs.rmdirSync(chemin);
    retirees++;
  }
}

// Le plan du site dit aussi à Google quelles pages sont la même dans l'autre langue.
const dates = new Map(heros.map(h => [h.id, buildsDe(h).map(b => dateIso(fr(b.updatedAt))).sort().pop() || '']));
const url = (chemin, date) => Object.values(LANGUES).map(L => `  <url><loc>${SITE}${L.dossier}${chemin}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}`
  + Object.keys(LANGUES).map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${LANGUES[l].dossier}${chemin}"/>`).join('') + '</url>').join('\n');
ecrites += ecrire('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`
  + [url('', [...dates.values()].sort().pop()), ...heros.map(h => url(`${h.id}/`, dates.get(h.id)))].join('\n') + '\n</urlset>\n');

console.log(`${heros.length} héros, ${ecrites} fichier(s) écrit(s), ${retirees} page(s) retirée(s), pour ${SITE}`);
