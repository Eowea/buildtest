/* =========================================================================
   BANNIÈRES DES HÉROS

   Un héros listé ici a une illustration dans assets/heroes/banners/<id>.webp
   (l'image de son écran de chargement dans le jeu). Le nombre est la teinte de
   sa fiche, en degrés (0 rouge, 30 orangé, 120 vert, 210 bleu, 270 violet).

   Un héros absent de cette liste affiche simplement son portrait : rien ne
   casse quand on en ajoute un depuis l'admin.
   ========================================================================= */
const BANNIERES = {
  abathur: 110,
  alarak: 350,
  alexstrasza: 350,
  ana: 230,
  anduin: 215,
  anubarak: 265,
  artanis: 212,
  arthas: 205,
  auriel: 195,
  azmodan: 8,
  blaze: 10,
  cassia: 45,
  chen: 190,
  chogall: 275,
  chromie: 42,
  deathwing: 10,
  deckard: 350,
  dehaka: 210,
  diablo: 350,
  dva: 310,
  etc: 350,
  falstad: 200,
  fenix: 190,
  gall: 275,
  garrosh: 8,
  gazlowe: 125,
  genji: 230,
  greymane: 210,
  guldan: 115,
  hanzo: 190,
  hogger: 30,
  illidan: 130,
  imperius: 30,
  jaina: 205,
  johanna: 45,
  junkrat: 30,
  kaelthas: 10,
  kelthuzad: 230,
  kerrigan: 350,
  kharazim: 10,
  leoric: 185,
  lili: 10,
  liming: 275,
  lostvikings: 10,
  ltmorales: 195,
  lucio: 135,
  luisaile: 190,
  lunara: 125,
  maiev: 210,
  malfurion: 140,
  malganis: 130,
  malthael: 190,
  medivh: 250,
  mei: 210,
  mephisto: 10,
  muradin: 215,
  murky: 130,
  nazeebo: 285,
  nova: 195,
  orphea: 350,
  probius: 210,
  qhira: 12,
  ragnaros: 10,
  raynor: 210,
  rehgar: 150,
  rexxar: 10,
  samuro: 10,
  sgthammer: 10,
  sonya: 10,
  stitches: 110,
  stukov: 330,
  sylvanas: 210,
  tassadar: 205,
  thebutcher: 10,
  thrall: 210,
  tracer: 30,
  tychus: 230,
  tyrael: 190,
  tyrande: 190,
  uther: 42,
  valeera: 350,
  valla: 350,
  varian: 215,
  whitemane: 10,
  xalatath: 250,
  xul: 170,
  yrel: 290,
  zagara: 10,
  zarya: 10,
  zeratul: 160,
  zuljin: 140
};

/* L'univers d'origine de chaque héros, d'après les fichiers du jeu. Il sert au filtre de
   l'accueil. Un héros absent de cette liste reste visible tant qu'on ne filtre pas. */
const UNIVERS = {
  warcraft: 'kaelthas anduin rehgar luisaile alexstrasza lili malfurion tyrande uther whitemane anubarak arthas chen chogall chromie deathwing etc falstad gall garrosh gazlowe greymane guldan hogger illidan jaina kelthuzad lunara maiev malganis medivh muradin murky ragnaros rexxar samuro stitches sylvanas thrall valeera varian yrel zuljin xalatath'.split(' '),
  starcraft: 'ltmorales stukov abathur alarak artanis blaze dehaka fenix kerrigan nova probius raynor sgthammer tassadar tychus zagara zeratul'.split(' '),
  diablo: 'deckard auriel kharazim azmodan cassia diablo imperius johanna leoric liming malthael mephisto nazeebo sonya thebutcher tyrael valla xul'.split(' '),
  overwatch: 'ana lucio dva genji hanzo junkrat mei tracer zarya'.split(' '),
  nexus: 'lostvikings orphea qhira'.split(' ')
};

/* Le haut d'une fiche montre l'art du héros (assets/heroes/arts/<id>.webp). Le cadrage dit
   où est son corps dans l'image, où commence le dessin, et l'échelle en pour cent.
   Un héros absent de cette liste garde son illustration, ou son portrait. */
const CADRES = {
  abathur: [691, 248, 55], alarak: [637, 60, 60], alexstrasza: [642, 0, 60], ana: [591, 0, 60], anduin: [950, 150, 56],
  anubarak: [524, 35, 56], artanis: [612, 50, 56], arthas: [735, 200, 55], auriel: [644, 1, 61], azmodan: [658, 129, 54],
  blaze: [567, 167, 62], cassia: [593, 0, 60], chen: [411, 307, 55], chogall: [578, 0, 60], chromie: [605, 472, 100],
  deathwing: [950, 150, 56], deckard: [590, 40, 56], dehaka: [657, 200, 61], diablo: [572, 39, 56], dva: [577, 150, 52],
  etc: [660, 90, 55], falstad: [625, 150, 69], fenix: [663, 328, 55], gall: [578, 0, 60], garrosh: [627, 36, 62],
  gazlowe: [641, 360, 73], genji: [600, 0, 60], greymane: [589, 0, 60], guldan: [608, 110, 56], hanzo: [594, 0, 60],
  hogger: [950, 150, 56], illidan: [590, 34, 61], imperius: [950, 150, 56], jaina: [681, 200, 57], johanna: [681, 0, 60],
  junkrat: [512, 0, 60], kaelthas: [691, 200, 65], kelthuzad: [596, 0, 60], kerrigan: [585, 351, 70], kharazim: [593, 0, 60],
  leoric: [640, 0, 60], lili: [528, 376, 75], liming: [680, 0, 60], lostvikings: [637, 364, 55], ltmorales: [599, 20, 56],
  lucio: [611, 0, 60], luisaile: [591, 320, 71], lunara: [571, 0, 60], maiev: [628, 142, 64], malfurion: [618, 110, 52],
  malganis: [950, 150, 56], malthael: [571, 3, 60], medivh: [662, 0, 56], mei: [950, 150, 56], mephisto: [950, 150, 56],
  muradin: [668, 280, 67], murky: [586, 520, 100], nazeebo: [572, 110, 56], nova: [586, 0, 60], orphea: [950, 150, 56],
  probius: [584, 510, 50], qhira: [950, 150, 56], ragnaros: [590, 0, 60], raynor: [576, 0, 60], rehgar: [602, 0, 60],
  rexxar: [635, 0, 60], samuro: [558, 131, 60], sgthammer: [619, 200, 55], sonya: [632, 200, 56], stitches: [590, 185, 61],
  stukov: [590, 0, 60], sylvanas: [587, 0, 60], tassadar: [619, 0, 60], thebutcher: [635, 200, 62], thrall: [630, 0, 60],
  tracer: [545, 0, 60], tychus: [652, 37, 59], tyrael: [675, 233, 57], tyrande: [623, 0, 60], uther: [617, 0, 60],
  valeera: [594, 0, 60], valla: [678, 0, 60], varian: [565, 146, 70], whitemane: [950, 150, 56], xalatath: [950, 150, 56],
  xul: [596, 110, 58], yrel: [502, 2, 60], zagara: [625, 89, 56], zarya: [575, 0, 60], zeratul: [682, 339, 55],
  zuljin: [625, 50, 55]
};
// Sert à app.js et à .github/scripts/pages.mjs : la page déjà écrite et la vraie fiche sont identiques.
function artDeFiche(h) {
  const cadre = CADRES[h.id], teinte = BANNIERES[h.id];
  if (cadre) return `<div class="banniere-art"><img src="assets/heroes/arts/${h.id}.webp" alt="" style="--x:${cadre[0]};--y:${cadre[1]};--k:${cadre[2] / 100}" onerror="this.remove()" /></div>`;
  return teinte == null ? `<img class="art art-portrait" src="${h.portrait}" alt="" onerror="this.remove()" />`
    : `<img class="art" src="assets/heroes/banners/${h.id}.webp" alt="" onerror="this.remove()" />`;
}
