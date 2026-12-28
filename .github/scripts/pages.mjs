// Écrit une page par héros (<id>/index.html) et sitemap.xml, à partir d'index.html et de data.js.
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
const { HEROES, BANNIERES } = vm.runInNewContext(lire('data.js') + '\n' + lire('bannieres.js') + '\n;({ HEROES, BANNIERES })');

const ROLES = { Tank: 'Tank', Bruiser: 'Bruiser', Healer: 'Soigneur', Support: 'Soutien', AssassinMelee: 'Assassin Mêlée', AssassinDistance: 'Assassin Distance' };
const PALIERS = [1, 4, 7, 10, 13, 16, 20];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

const fr = v => (v && typeof v === 'object' ? v.fr : v) || '';
const esc = v => String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// « 8 Décembre 2026 » → 2026-12-08 ; vide si la date n'est pas lisible.
function dateIso(texte) {
  const m = String(texte).toLowerCase().match(/^(\d{1,2})(?:er)? (\S+) (\d{4})$/);
  const mois = m ? MOIS.indexOf(m[2]) + 1 : 0;
  return mois ? `${m[3]}-${String(mois).padStart(2, '0')}-${m[1].padStart(2, '0')}` : '';
}

const buildsDe = h => (h.builds || []).filter(b => b.enabled !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

function talentsDe(h, b) {
  return (b.talentSelections || []).map(s => {
    const talent = (h.talentPool || []).find(p => p.id === s.primaryId);
    const palier = h.talentLevels?.[PALIERS.indexOf(s.level)] ?? s.level;
    return talent ? `<li>Niveau ${palier} : ${esc(fr(talent.name))}</li>` : '';
  }).join('');
}

// La bannière est celle de la vraie fiche (renderDetail, app.js) : elle ne bouge pas quand
// app.js prend la suite. Le reste n'apparaît que si la page tarde vraiment (site.css).
function contenu(h) {
  const teinte = BANNIERES[h.id];
  const image = teinte == null ? { src: h.portrait, classe: 'art art-portrait' } : { src: `assets/heroes/banners/${h.id}.webp`, classe: 'art' };
  return `<div class="fiche-heros est-statique" style="--teinte:${teinte ?? 250}"><div class="bloc"><section class="banniere"><img class="${image.classe}" src="${esc(image.src)}" alt="" />`
    + `<div class="banniere-texte"><div class="role-badge">${esc(ROLES[h.role] || h.role)}</div><h2 class="detail-title">${esc(fr(h.name))}</h2><p class="detail-headline">${esc(fr(h.headline))}</p></div></section>`
    + `<div class="carte attente">`
    + buildsDe(h).map(b => `<h3>${esc(fr(b.label))}</h3><p>${esc(fr(b.summary))}</p><ul>${talentsDe(h, b)}</ul>${b.buildCode ? `<p><code>${esc(b.buildCode)}</code></p>` : ''}`).join('')
    + `<h3>Conseils</h3><ul>${(h.tips || []).map(c => `<li>${esc(fr(c))}</li>`).join('')}</ul></div></div></div>`;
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

function page(h) {
  const nom = fr(h.name), nb = buildsDe(h).length, adresse = `${SITE}${h.id}/`;
  const titre = `${nom} : builds et talents HotS - Eowea`;
  const description = `${nom} dans Heroes of the Storm : ${nb > 1 ? `${nb} builds` : 'le build'}, les talents à prendre, le code à copier en jeu et des conseils. ${fr(h.headline)}`.trim();
  const partage = fs.existsSync(`assets/partage/${h.id}.jpg`) ? h.id : 'accueil';
  const tete = [
    `<title>${esc(titre)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    // Le site de test reste hors de Google ; sur builds, chaque page donne son adresse exacte.
    DEPOT === 'builds' ? `<link rel="canonical" href="${adresse}" />` : `<meta name="robots" content="noindex" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Eowea Builds" />`,
    `<meta property="og:locale" content="fr_FR" />`,
    `<meta property="og:url" content="${adresse}" />`,
    `<meta property="og:title" content="${esc(`${nom} : builds et talents`)}" />`,
    // Discord, X et Facebook : la seule phrase du héros, l'image dit déjà le reste.
    `<meta property="og:description" content="${esc(fr(h.headline) || description)}" />`,
    `<meta property="og:image" content="${SITE}assets/partage/${partage}.jpg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(nom)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    // En anglais, app.js réécrit tout : on ne montre pas d'abord le texte français.
    `<script>try { if (!(localStorage.getItem('eowea_lang') || navigator.language).toLowerCase().startsWith('fr')) document.documentElement.lang = 'en'; } catch (e) { /* navigation privée */ }</script>`
  ].map(l => '  ' + l).join('\n');
  let p = remplacer(modele, '<base href="./" />', '<base href="../" />\n' + tete);
  p = remplacer(p, '<!DOCTYPE html>', '<!DOCTYPE html>\n' + MARQUE);
  return remplacer(p, '<div id="detailView"></div>', `<div id="detailView">${contenu(h)}</div>`);
}

function ecrire(fichier, texte) {
  if (fs.existsSync(fichier) && lire(fichier) === texte) return 0;
  fs.mkdirSync(path.dirname(fichier), { recursive: true });
  fs.writeFileSync(fichier, texte);
  return 1;
}

const heros = HEROES.filter(h => h.enabled !== false);
const estPage = d => fs.existsSync(`${d}/index.html`) && lire(`${d}/index.html`).includes(MARQUE);
let ecrites = 0;
for (const h of heros) {
  // Un identifiant devient un dossier : ni caractère spécial, ni dossier déjà pris par autre chose.
  if (!/^[a-z0-9_-]+$/i.test(h.id) || (fs.existsSync(h.id) && !estPage(h.id))) throw new Error(`Identifiant inutilisable comme adresse : ${h.id}`);
  ecrites += ecrire(`${h.id}/index.html`, page(h));
}

// Un héros retiré ou masqué n'a plus de page.
const ids = new Set(heros.map(h => h.id));
const retirees = fs.readdirSync('.', { withFileTypes: true }).filter(d => d.isDirectory() && !ids.has(d.name) && estPage(d.name)).map(d => d.name);
for (const d of retirees) { fs.unlinkSync(`${d}/index.html`); if (!fs.readdirSync(d).length) fs.rmdirSync(d); }

const dates = new Map(heros.map(h => [h.id, buildsDe(h).map(b => dateIso(fr(b.updatedAt))).sort().pop() || '']));
const url = (adresse, date) => `  <url><loc>${adresse}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`;
ecrites += ecrire('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
  + [url(SITE, [...dates.values()].sort().pop()), ...heros.map(h => url(`${SITE}${h.id}/`, dates.get(h.id)))].join('\n') + '\n</urlset>\n');

console.log(`${heros.length} héros, ${ecrites} fichier(s) écrit(s), ${retirees.length} page(s) retirée(s), pour ${SITE}`);
