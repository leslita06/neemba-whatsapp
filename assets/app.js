(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var A = window.NeembaAgent;

/* ---------- icônes ---------- */
var P = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
var IC = {
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z" ' + P + '/>',
  check: '<path d="M20 6 9 17l-5-5" ' + P + '/>',
  clock: '<circle cx="12" cy="12" r="9" ' + P + '/><path d="M12 7v5l3 2" ' + P + '/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" ' + P + '/>',
  msg: '<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.2-4.6A8 8 0 1 1 21 12z" ' + P + '/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3" ' + P + '/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" ' + P + '/>',
  user: '<circle cx="12" cy="8" r="4" ' + P + '/><path d="M4 21a8 8 0 0 1 16 0" ' + P + '/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z" ' + P + '/><path d="M3 8l9 5 9-5M12 13v8" ' + P + '/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.8-.7-.7-2.8z" ' + P + '/>',
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" ' + P + '/><circle cx="7" cy="18" r="2" ' + P + '/><circle cx="17" cy="18" r="2" ' + P + '/>',
  doc: '<path d="M14 3H6v18h12V7z" ' + P + '/><path d="M14 3v4h4M9 12h6M9 16h6" ' + P + '/>',
  camera: '<path d="M4 7h3l2-3h6l2 3h3v12H4z" ' + P + '/><circle cx="12" cy="13" r="3.5" ' + P + '/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2" ' + P + '/><circle cx="9" cy="10" r="2" ' + P + '/><path d="m21 16-5-5-9 9" ' + P + '/>',
  search: '<circle cx="11" cy="11" r="7" ' + P + '/><path d="m20 20-3.5-3.5" ' + P + '/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a8 8 0 0 0 16 0v-3a2 2 0 0 0-4 0" ' + P + '/>',
  play: '<path d="M7 4v16l13-8z" fill="currentColor"/>'
};
function ic(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
function peindre(root) { (root || document).querySelectorAll('[data-ic]').forEach(function (e) { if (!e.firstChild) e.innerHTML = ic(e.getAttribute('data-ic')); }); }

/* ---------- utilitaires ---------- */
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function wa(s) { return esc(s).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">lien</a>').replace(/\n/g, '<br>'); }
var heure = (function () { var h = 13, m = 30; return function (pas) { m += pas || 1; if (m >= 60) { h++; m -= 60; } return h + ':' + String(m).padStart(2, '0'); }; })();
var tick = '<svg viewBox="0 0 18 12"><path d="M1 6.5 4.5 10 11 2M7 10l.5.5L14 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
var wait = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- conversation ---------- */
var chat = $('#chat'), sugg = $('#sugg'), form = $('#form'), msg = $('#msg'), st = $('#ph-status');
var conv, gen = 0, file = Promise.resolve(), opts = [];

function defiler() { chat.scrollTop = chat.scrollHeight; }
function bulle(cote, html) {
  var d = document.createElement('div'); d.className = 'm ' + cote;
  d.innerHTML = '<div class="b">' + html + '<span class="t">' + heure(cote === 'out' ? 1 : 0) + (cote === 'out' ? tick : '') + '</span></div>';
  chat.appendChild(d); defiler(); return d;
}
function lireOptions(t) {
  var o = []; t.replace(/\*(\d)\.\* ([^\n]+)/g, function (_, n, l) { o.push({ n: n, l: l }); return _; });
  return o;
}
function montrerOptions(o) {
  opts = o; sugg.innerHTML = '';
  o.forEach(function (x) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = x.l; b.title = x.l;
    b.addEventListener('click', function () { client(x.l, x.n); });
    sugg.appendChild(b);
  });
}
function envoyerAgent(g) {
  return function (texte) {
    if (g !== gen) return Promise.resolve();
    var html = wa(texte);
    var lien = texte.match(/https?:\/\/\S+devis\.html\?\S+/);
    if (lien) {
      var u = new URL(lien[0]); var num = u.searchParams.get('n');
      html = wa(texte.replace(lien[0], '')).replace(/📄 Votre devis PDF : (<br>)?/, '') ;
      html = html.replace(/(Entretien et assistance inclus\.)/, '$1<button type="button" class="doc" data-devis="' + esc('devis.html' + u.search) + '"><span class="pdf">PDF</span><span><b>Devis ' + esc(num) + '.pdf</b><small>1 page, PDF</small></span></button>');
    }
    bulle('in', html);
    montrerOptions(lireOptions(texte));
    return Promise.resolve();
  };
}
function taper(ms) {
  st.textContent = 'en train d\u2019écrire…'; st.classList.add('typing');
  var t = document.createElement('div'); t.className = 'typing-b'; t.innerHTML = '<i></i><i></i><i></i>'; chat.appendChild(t); defiler();
  return wait(reduit ? 150 : ms).then(function () { t.remove(); st.textContent = 'en ligne'; st.classList.remove('typing'); });
}
/* Le client écrit (bouton, saisie ou scénario). valeur = ce que l'agent lit (le chiffre d'un choix). */
function client(affiche, valeur, extra) {
  var g = gen;
  file = file.then(function () {
    if (g !== gen) return;
    sugg.innerHTML = '';
    if (extra && extra.photo) bulle('out', '<img class="ph" src="' + extra.photo + '" alt="Photo envoyée">' + (affiche ? wa(affiche) : ''));
    else if (extra && extra.vocal) bulle('out', '<div class="voice"><span class="vp">' + ic('play') + '</span><span class="vw">' + onde() + '</span><span class="vd">0:0' + extra.duree + '</span></div>');
    else bulle('out', wa(affiche));
    activite('client');
    return taper(extra && extra.vocal ? 1500 : extra && extra.photo ? 1300 : 900).then(function () {
      if (g !== gen) return;
      if (extra && extra.photo) return conv.traiter('', { photo: { ocr: extra.ocr } });
      if (extra && extra.vocal) return conv.traiter(extra.vocal, { vocal: { texte: extra.vocal, confiance: 0.92 } });
      return conv.traiter(valeur != null ? String(valeur) : affiche);
    });
  });
  return file;
}
function onde() { var s = ''; [6, 12, 18, 9, 22, 14, 8, 20, 26, 12, 7, 16, 22, 10, 18, 24, 12, 8, 14, 6, 10, 18, 12, 6].forEach(function (h) { s += '<i style="height:' + h + 'px"></i>'; }); return s; }

/* ---------- panneau « ce que l'agent a fait » et chaîne ---------- */
var liste = $('#act-list'), vide = $('#act-empty'), vu = {};
var TYPES = {
  machine: { k: 'pieces', ic: 'search', t: 'Machine reconnue', s: 'Suivi de flotte' },
  piece: { k: 'pieces', ic: 'box', t: 'Pièce trouvée', s: 'ERP, stock 3 sites' },
  reservation: { k: 'pieces', ic: 'check', t: 'Pièce réservée au comptoir', s: 'ERP, bon de retrait' },
  livraison: { k: 'facturation', ic: 'truck', t: 'Livraison commandée', s: 'Proforma prête à facturer' },
  ticket: { k: 'atelier', ic: 'wrench', t: 'Ticket atelier créé', s: 'Ordre de travail' },
  suivi: { k: 'atelier', ic: 'clock', t: 'Ordre de travail consulté', s: 'Atelier, en temps réel' },
  devis: { k: 'location', ic: 'doc', t: 'Devis de location préparé', s: 'PDF envoyé au client' },
  humain: { k: 'humain', ic: 'hand', t: 'Passé à une conseillère', s: 'Avec tout l\u2019historique' }
};
var kTotal = $('#k-total'), kAuto = $('#k-auto'), kHum = $('#k-hum');
function bump(el, d) { el.textContent = String(Number(el.textContent) + d); el.classList.add('bump'); setTimeout(function () { el.classList.remove('bump'); }, 1200); }
var compte = false;
function activite(k) {
  allumer(k);
  if (k === 'client' && !compte) { compte = true; bump(kTotal, 1); }
}
function allumer(k) { var li = document.querySelector('#chain li[data-k="' + k + '"]'); if (li) li.classList.add('on'); }
A.onAction = function (o) {
  if (!o.action || !TYPES[o.action]) return;
  var T = TYPES[o.action];
  var titre = T.t;
  if (o.action === 'reservation' && /^DL-/.test(o.detail)) titre = 'Engin pré-réservé';
  var k = (o.action === 'reservation' && /^DL-/.test(o.detail)) ? 'location' : T.k;
  vide.hidden = true;
  var li = document.createElement('li'); li.className = 'new';
  li.innerHTML = '<span class="a-ic k-' + k + '">' + ic(T.ic) + '</span><div><div class="a-t"><b>' + esc(titre) + '</b><time>' + heure(0) + '</time></div><div class="a-d">' + esc(o.detail) + '</div><span class="a-s">' + esc(T.s) + '</span></div>';
  liste.insertBefore(li, liste.firstChild);
  setTimeout(function () { li.classList.remove('new'); }, 2500);
  allumer(k === 'humain' ? 'client' : k);
  if (o.action === 'devis' || o.action === 'livraison' || /^BR-/.test(o.detail)) allumer('facturation');
  if (o.action === 'humain') bump(kHum, 1);
  else if (!vu.auto && /reservation|livraison|ticket|suivi/.test(o.action)) { vu.auto = 1; bump(kAuto, 1); }
};

/* ---------- parcours rejouables ---------- */
var OCR_PLAQUE = 'MODEL 320 SERIAL No, NB-DEMO-PH320-04718 YEAR 2021 22 000 kg';
var PARCOURS = [
  { id: 'piece', ic: 'camera', t: 'Pièce sur photo', d: 'Plaque de série, stock des 3 sites, livraison', pas: [
    { photo: 'assets/img/photo-plaque.jpg?v=1', ocr: OCR_PLAQUE, txt: '' },
    { v: '1', a: 'Filtre à huile moteur (N-10432)' },
    { v: '2' } ] },
  { id: 'panne', ic: 'mic', t: 'Panne en note vocale', d: 'Une question, puis un technicien', pas: [
    { vocal: 'Bonjour, ma chargeuse chauffe beaucoup depuis ce matin et elle perd de la puissance.', duree: 7 },
    { v: '2' }, { v: '1' } ] },
  { id: 'loc', ic: 'truck', t: 'Location 2 semaines', d: 'Disponibilité, tarif, devis PDF', pas: [
    { txt: 'Bonjour, je cherche une niveleuse pour 2 semaines à San Pedro' },
    { v: '1' } ] },
  { id: 'suivi', ic: 'wrench', t: 'Suivi de réparation', d: 'État de l\u2019ordre de travail, puis un humain', pas: [
    { txt: 'Où en est la réparation de ma pelle ?' },
    { txt: 'Je veux parler à quelqu\u2019un' } ] }
];
var paths = $('#paths');
PARCOURS.forEach(function (p) {
  var b = document.createElement('button'); b.type = 'button'; b.className = 'path'; b.setAttribute('aria-pressed', 'false'); b.dataset.p = p.id;
  b.innerHTML = '<span class="p-ic">' + ic(p.ic) + '</span><span><b>' + esc(p.t) + '</b><small>' + esc(p.d) + '</small></span>';
  b.addEventListener('click', function () { jouer(p); });
  paths.appendChild(b);
});
function jouer(p) {
  reset();
  paths.querySelectorAll('.path').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.p === p.id)); });
  var g = gen;
  var seq = Promise.resolve();
  p.pas.forEach(function (s, i) {
    seq = seq.then(function () { return wait(reduit ? 100 : i ? 1700 : 500); }).then(function () {
      if (g !== gen) return;
      if (s.photo) return client(s.txt, null, { photo: s.photo, ocr: s.ocr });
      if (s.vocal) return client('', null, { vocal: s.vocal, duree: s.duree });
      if (s.v) { var o = opts[Number(s.v) - 1]; return client(o ? o.l : s.v, s.v); }
      return client(s.txt);
    });
  });
}

/* ---------- saisie libre et pièces jointes ---------- */
form.addEventListener('submit', function (e) {
  e.preventDefault(); var t = msg.value.trim(); if (!t) return; msg.value = '';
  var n = t.match(/^\s*(\d)\s*$/); var o = n && opts[Number(n[1]) - 1];
  client(o ? o.l : t, n ? n[1] : null);
});
var menu = $('#att-menu');
$('#att').addEventListener('click', function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; });
document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) menu.hidden = true; });
menu.querySelectorAll('button').forEach(function (b) {
  b.addEventListener('click', function () {
    menu.hidden = true; var k = b.dataset.att;
    if (k === 'plaque') client('', null, { photo: 'assets/img/photo-plaque.jpg?v=1', ocr: OCR_PLAQUE });
    else if (k === 'dent') client('', null, { photo: 'assets/img/photo-dent.jpg?v=1', ocr: 'N-20311' });
    else client('', null, { vocal: 'Ma pelle 320 ne démarre plus depuis ce matin sur le chantier.', duree: 5 });
  });
});

/* ---------- devis ---------- */
var modal = $('#modal'), frame = $('#modal-f');
chat.addEventListener('click', function (e) {
  var d = e.target.closest('[data-devis]'); if (!d) return;
  frame.src = d.getAttribute('data-devis'); modal.hidden = false;
});
function fermer() { modal.hidden = true; frame.src = 'about:blank'; }
$('#modal-x').addEventListener('click', fermer);
modal.addEventListener('click', function (e) { if (e.target === modal) fermer(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) fermer(); });

/* ---------- remise à zéro ---------- */
function reset() {
  gen++; file = Promise.resolve(); opts = []; vu = {}; compte = false;
  chat.innerHTML = '<div class="day">Aujourd\u2019hui</div>'; sugg.innerHTML = '';
  liste.innerHTML = ''; vide.hidden = false;
  document.querySelectorAll('#chain li').forEach(function (li) { li.classList.remove('on'); });
  kTotal.textContent = '47'; kAuto.textContent = '34'; kHum.textContent = '9';
  st.textContent = 'en ligne'; st.classList.remove('typing');
  paths.querySelectorAll('.path').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
  conv = A.conversation(envoyerAgent(gen));
}
$('#reset').addEventListener('click', function () { reset(); montrerOptions([{ n: null, l: 'Bonjour' }]); });

/* ---------- graphiques ---------- */
var COUL = { pieces: '#003B83', atelier: '#C2410C', location: '#B39843', reclam: '#8C8C8C' };
var NOMS = { pieces: 'Pièces', atelier: 'Atelier', location: 'Location', reclam: 'Réclamations' };
var H = [[7, 2, 1, 0, 0], [8, 4, 2, 1, 0], [9, 4, 2, 1, 1], [10, 3, 2, 1, 0], [11, 3, 1, 1, 0], [12, 1, 1, 0, 1], [13, 2, 2, 1, 1], [14, 2, 1, 1, 0], [15, 1, 1, 0, 1], [16, 0, 0, 1, 1]];
function barres() {
  var W = 560, Hh = 220, g = 34, base = Hh - 26, max = 8, bw = (W - g) / H.length;
  var s = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Demandes par heure et par motif">';
  for (var y = 0; y <= max; y += 2) { var yy = base - (y / max) * (base - 10); s += '<line x1="' + g + '" x2="' + W + '" y1="' + yy + '" y2="' + yy + '" stroke="#EEF1F4"/><text x="' + (g - 8) + '" y="' + (yy + 4) + '" font-size="11" fill="#8C8C8C" text-anchor="end">' + y + '</text>'; }
  H.forEach(function (r, i) {
    var x = g + i * bw + bw * 0.22, w = bw * 0.56, cum = 0;
    ['pieces', 'atelier', 'location', 'reclam'].forEach(function (k, j) {
      var v = r[j + 1]; if (!v) return;
      var h = (v / max) * (base - 10), y = base - cum - h; cum += h;
      s += '<rect class="gb" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(h - 1.5, 1).toFixed(1) + '" rx="3" fill="' + COUL[k] + '"><title>' + r[0] + ' h, ' + NOMS[k] + ' : ' + v + '</title></rect>';
    });
    s += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (Hh - 6) + '" font-size="11" fill="#6B7785" text-anchor="middle">' + r[0] + ' h</text>';
  });
  $('#c-heures').innerHTML = s + '</svg>';
  $('#legend').innerHTML = Object.keys(NOMS).map(function (k) { return '<span><i style="background:' + COUL[k] + '"></i>' + NOMS[k] + '</span>'; }).join('');
}
function donut() {
  var D = [['pieces', 22], ['atelier', 13], ['location', 7], ['reclam', 5]], tot = 47, R = 52, C = 2 * Math.PI * R, off = 0;
  var s = '<svg viewBox="0 0 140 140" role="img" aria-label="Répartition par motif"><circle cx="70" cy="70" r="' + R + '" fill="none" stroke="#EEF1F4" stroke-width="18"/>';
  D.forEach(function (d) { var l = (d[1] / tot) * C; s += '<circle cx="70" cy="70" r="' + R + '" fill="none" stroke="' + COUL[d[0]] + '" stroke-width="18" stroke-dasharray="' + (l - 2).toFixed(1) + ' ' + C.toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '" transform="rotate(-90 70 70)"/>'; off += l; });
  s += '<text x="70" y="68" text-anchor="middle" font-size="26" font-weight="750" fill="#0F2233">47</text><text x="70" y="88" text-anchor="middle" font-size="11" fill="#6B7785">demandes</text></svg>';
  $('#c-motifs').innerHTML = '<div class="donut">' + s + '<ul>' + D.map(function (d) { return '<li><i style="background:' + COUL[d[0]] + '"></i><span>' + NOMS[d[0]] + '</span><b>' + Math.round(d[1] / tot * 100) + ' %</b></li>'; }).join('') + '</ul></div>';
}
function delai() {
  $('#c-delai').innerHTML = '<div class="delai">' +
    '<div class="row"><span>Avec l\u2019agent<b>18 s</b></span><div class="bar"><i data-w="3" style="background:#1F9D6B"></i></div></div>' +
    '<div class="row"><span>Avant, au téléphone et sur WhatsApp<b>2 h 40</b></span><div class="bar"><i data-w="100" style="background:#C2410C"></i></div></div>' +
    '<div class="row"><span>Le soir et le week-end, avant<b>lendemain</b></span><div class="bar"><i data-w="100" style="background:#8C8C8C;opacity:.55"></i></div></div>' +
    '<small>Médianes sur les demandes du jour. Estimations de démonstration.</small></div>';
}
function animerBarres() { document.querySelectorAll('.delai .bar i').forEach(function (i) { i.style.width = i.dataset.w + '%'; }); }

/* ---------- chiffres d'impact animés ---------- */
function compter() {
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var fin = Number(el.dataset.count), suf = el.dataset.suffix || '', t0 = null;
    if (reduit) { el.textContent = fin + suf; return; }
    function f(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / 1100, 1); el.textContent = Math.round(fin * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(f); }
    requestAnimationFrame(f);
  });
}

peindre(); barres(); donut(); delai(); compter();
if ('IntersectionObserver' in window) {
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { animerBarres(); io.disconnect(); } }); }, { threshold: 0.3 });
  io.observe($('#c-delai'));
} else animerBarres();
reset();
var demander = /[?&]parcours=(\w+)/.exec(location.search);
var auto = PARCOURS.find(function (p) { return demander && p.id === demander[1]; });
if (auto) jouer(auto); else if (!/[?&]vide=1/.test(location.search)) jouer(PARCOURS[0]);
window.__neemba = { jouer: function (id) { jouer(PARCOURS.find(function (p) { return p.id === id; })); }, reset: reset };
})();
