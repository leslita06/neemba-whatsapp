/* Moteur de l'agent Neemba (identique à celui qui répond sur WhatsApp). Données fictives de démonstration. */
(function () {
'use strict';
const PAGE = location.origin + location.pathname.replace(/[^/]*$/, '').replace(/\/$/, '');
const log = () => null;
const journal = (o) => { if (window.NeembaAgent && window.NeembaAgent.onAction) window.NeembaAgent.onAction(o); };
// Données de démonstration Neemba Côte d'Ivoire (fictives). Rien ici ne vient du système réel de Neemba.
const SITES = { Y: 'Abidjan (Yopougon)', S: 'San Pédro', B: 'Bouaké' };
const SITE_COURT = { Y: 'Abidjan', S: 'San Pédro', B: 'Bouaké' };

// Le client qui écrit (rattaché à son numéro WhatsApp, comme dans le CRM). Société fictive.
const CLIENT = { societe: 'Lagune BTP', contact: 'Kirane' };

// Parc du client, tel que remonté par le suivi de flotte (fictif).
const MACHINES = [
  { id: 'pelle', nom: 'pelle 320', serie: 'NB-DEMO-PH320-04718', heures: 6842, chantier: 'Yamoussoukro', base: 'B', re: /pelle|excavat|320|04718|ph ?320/ },
  { id: 'pelle2', nom: 'pelle 320', serie: 'NB-DEMO-PH320-05102', heures: 8015, chantier: 'Atelier Neemba, Yopougon', base: 'Y', re: /05102/ },
  { id: 'chargeuse', nom: 'chargeuse 950', serie: 'NB-DEMO-CH950-01236', heures: 9120, chantier: 'San Pédro, port', base: 'S', re: /chargeuse(?! ?-?pelleteuse)|loader|950|01236|ch ?950/ },
  { id: 'bouteur', nom: 'bouteur D6', serie: 'NB-DEMO-BD6-00871', heures: 4310, chantier: 'Bingerville', base: 'Y', re: /bouteur|bulldo|bull\b|d6|00871/ },
  { id: 'groupe', nom: 'groupe électrogène 250 kVA', serie: 'NB-DEMO-GE250-03302', heures: 11870, chantier: 'Abidjan, Zone 4', base: 'Y', re: /groupe|electrogene|kva|generateur|03302/ },
];

// Pièces (références et prix fictifs, HT). Stock par site : Y, S, B.
const PIECES = [
  { ref: 'N-10432', nom: 'Filtre à huile moteur', prix: 32000, stock: { Y: 14, S: 3, B: 0 }, pour: ['pelle', 'chargeuse', 'bouteur'], re: /filtre (a |d'?)?huile(?! hydrau)|filtre moteur/ },
  { ref: 'N-10518', nom: 'Filtre à gazole', prix: 41500, stock: { Y: 9, S: 0, B: 2 }, pour: ['pelle', 'chargeuse', 'bouteur', 'groupe'], re: /filtre (a |de |au )?(gas|gaz)oil|filtre (a |de |au )?gazole|filtre carburant|filtre (a |de )?gasoil/ },
  { ref: 'N-11207', nom: 'Filtre hydraulique', prix: 68000, stock: { Y: 4, S: 2, B: 1 }, pour: ['pelle', 'chargeuse'], re: /filtre hydrau/ },
  { ref: 'N-12040', nom: 'Filtre à air (cartouche primaire)', prix: 54000, stock: { Y: 6, S: 1, B: 2 }, pour: ['pelle', 'chargeuse', 'bouteur', 'groupe'], re: /filtre (a )?air/ },
  { ref: 'N-20311', nom: 'Dent de godet', prix: 24500, unite: "l'unité", stock: { Y: 60, S: 18, B: 6 }, pour: ['pelle', 'chargeuse'], re: /dent|godet/ },
  { ref: 'N-30877', nom: 'Flexible hydraulique de flèche', prix: 145000, stock: { Y: 2, S: 0, B: 0 }, pour: ['pelle'], re: /flexible|durite|tuyau/ },
  { ref: 'N-30412', nom: 'Kit de joints de vérin', prix: 92000, stock: { Y: 3, S: 1, B: 0 }, pour: ['pelle', 'chargeuse'], re: /joint|verin/ },
  { ref: 'N-40120', nom: 'Galet inférieur de chenille', prix: 385000, stock: { Y: 6, S: 2, B: 0 }, pour: ['pelle', 'bouteur'], re: /galet|chenille|train de roul/ },
  { ref: 'N-50214', nom: "Courroie d'alternateur", prix: 27000, stock: { Y: 11, S: 5, B: 4 }, pour: ['pelle', 'chargeuse', 'bouteur', 'groupe'], re: /courroie/ },
  { ref: 'N-60033', nom: 'Batterie 12 V, 1 000 A', prix: 118000, stock: { Y: 7, S: 2, B: 3 }, pour: ['pelle', 'chargeuse', 'bouteur', 'groupe'], re: /batterie/ },
];

// Engins de location (tarifs jour HT fictifs, disponibilités par site).
const LOCATION = [
  { id: 'pelle320', nom: 'Pelle hydraulique 320 (22 t)', jour: 185000, dispo: { Y: 2, S: 1, B: 0 }, re: /pelle|excavat|320/ },
  { id: 'pelle336', nom: 'Pelle hydraulique 336 (36 t)', jour: 290000, dispo: { Y: 1, S: 0, B: 0 }, re: /336|grosse pelle/ },
  { id: 'chargeuse950', nom: 'Chargeuse sur pneus 950', jour: 210000, dispo: { Y: 1, S: 2, B: 0 }, re: /chargeuse(?! ?-?pelleteuse)|loader|950/ },
  { id: 'tractopelle', nom: 'Chargeuse-pelleteuse 432', jour: 95000, dispo: { Y: 3, S: 1, B: 1 }, re: /tractopelle|chargeuse ?-?pelleteuse|backhoe|432|jcb/ },
  { id: 'bouteur', nom: 'Bouteur D6', jour: 260000, dispo: { Y: 0, S: 1, B: 0 }, re: /bouteur|bulldo|bull\b|d6/ },
  { id: 'niveleuse', nom: 'Niveleuse 140', jour: 230000, dispo: { Y: 1, S: 0, B: 1 }, re: /niveleuse|grader/ },
  { id: 'compacteur', nom: 'Compacteur CB10', jour: 120000, dispo: { Y: 2, S: 1, B: 0 }, re: /compacteur|rouleau|cylindre/ },
  { id: 'groupe', nom: 'Groupe électrogène 250 kVA', jour: 75000, dispo: { Y: 4, S: 2, B: 1 }, re: /groupe|electrogene|kva|generateur/ },
];
const TRANSPORT = { Y: 0, S: 450000, B: 380000 }; // aller-retour porte-engin depuis Abidjan (fictif)

// Ordres de travail ouverts du client à l'atelier (fictifs).
const ORDRES = [
  { or: 'OR-26589', machine: 'pelle2', atelier: 'Abidjan (Yopougon)', panne: 'Fuite sur le vérin de flèche', chef: 'M. Koné, chef d\'atelier',
    etapes: [['Machine reçue', '26/11', 1], ['Diagnostic : joints du vérin usés', '27/11', 1], ['Kit de joints N-30412 reçu', '30/11', 1], ['Remontage et essai', '2/12', 0], ['Prête à récupérer', 'prévu le 3/12', 0]] },
  { or: 'OR-26602', machine: 'bouteur', atelier: 'Abidjan (Yopougon)', panne: 'Perte de puissance en montée', chef: 'Mme Tanoh, cheffe d\'atelier',
    etapes: [['Machine reçue', '28/11', 1], ['Diagnostic en cours (injecteurs)', '30/11', 0], ['Devis de réparation envoyé', 'à venir', 0], ['Réparation', 'à venir', 0]] },
];

const TECHS = { Y: 'Yao, technicien terrain', S: 'Ouattara, technicien terrain', B: 'Kouadio, technicien terrain' };

const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const fcfa = (n) => `${Math.round(n).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ')} FCFA`;
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const fmtJour = (d) => `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`;
const salut = () => (new Date().getUTCHours() >= 17 ? 'Bonsoir' : 'Bonjour');
const FERIES = ['2026-12-07', '2026-12-25', '2027-01-01'];
const liste = (opts) => opts.map((o, i) => `*${i + 1}.* ${o.l}`).join('\n');

// Abidjan est à l'heure UTC : les heures ci-dessous sont celles d'Abidjan.
function joursOuvres(n, depuis = new Date()) {
  const out = []; const d = new Date(Date.UTC(depuis.getUTCFullYear(), depuis.getUTCMonth(), depuis.getUTCDate(), 12));
  while (out.length < n) { d.setUTCDate(d.getUTCDate() + 1); const iso = d.toISOString().slice(0, 10); if (d.getUTCDay() === 0 || FERIES.includes(iso)) continue; out.push(new Date(d)); }
  return out;
}

const SITE_RE = [[/san[ -]?p[eé]?d[rh]?o|sanpedro|s\.? ?pedro|\bsp\b/, 'S'], [/bouak/, 'B'], [/abidjan|yopougon|yop\b|zone ?4|plateau|cocody|bingerville|marcory|treichville|koumassi|port[- ]bouet/, 'Y']];
const lireSite = (n) => (SITE_RE.find(([re]) => re.test(n)) || [])[1] || null;
const lireMachine = (n) => MACHINES.find((m) => m.re.test(n)) || null;
const lirePiece = (n) => PIECES.find((p) => p.re.test(n) || n.includes(norm(p.ref))) || null;
const lireEngin = (n) => LOCATION.find((e) => e.re.test(n)) || null;
function lireDuree(n) {
  const NB = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, dix: 10, quinze: 15 };
  const m = n.match(/\b(\d{1,3}|un|une|deux|trois|quatre|cinq|six|sept|huit|dix|quinze)\s*(jours?|j\b|semaines?|sem\b|mois)/);
  if (!m) return /quinzaine/.test(n) ? 14 : null;
  const k = /^\d/.test(m[1]) ? Number(m[1]) : NB[m[1]];
  return /sem/.test(m[2]) ? k * 7 : /mois/.test(m[2]) ? k * 30 : k;
}
const lireQte = (n) => { const m = n.match(/\b(\d{1,3})\s*(?:x\b|pieces?|dents?|filtres?|unites?|batteries?|courroies?|galets?|kits?)|\bx\s*(\d{1,3})\b/); return m ? Number(m[1] || m[2]) : null; };
const dureeTxt = (j) => (j % 30 === 0 ? `${j / 30} mois` : j % 7 === 0 ? `${j / 7} semaine${j > 7 ? 's' : ''}` : `${j} jours`);

let NUM = { OR: 26631, D: 418, BR: 1207 };

// ---------- lecture d'une photo : plaque, étiquette ou référence gravée (sur la machine, sans service extérieur) ----------
function lirePhoto(chemin) {
  const lire = (psm) => (spawnSync('tesseract', [chemin, '-', '-l', 'eng', '--psm', psm], { encoding: 'utf8', timeout: 60000 }).stdout || '');
  return `${lire('11')} ${lire('6')}`.replace(/\s+/g, ' ').trim();
}
function transcrire(chemin) {
  const p = spawnSync('python3', [`${DIR}/transcrire.py`, chemin], { encoding: 'utf8', timeout: 180000, env: { ...process.env, HF_HOME: '/home/node/.cache/huggingface' } });
  const ligne = (p.stdout || '').trim().split('\n').pop();
  try { return JSON.parse(ligne); } catch { return { texte: '', confiance: 0, erreur: (p.stderr || '').slice(-200) }; }
}

// ---------- la conversation ----------
const SUJET = /neemba|piece|pelle|chargeuse|bouteur|niveleuse|compacteur|tractopelle|groupe electrogene|engin|\bkva\b|godet|\bdents?\b|filtre|verin|flexible|chenille|galet|courroie|batterie|location|louer|loue|atelier|reparation|technicien|ordre de travail|\bor-\d|nb-demo|n-\d{5}|panne|en panne|fuite|ne demarre|chauffe/;
const SALUT = /^(bonjour|bonsoir|salut|hello|bjr|bsr|coucou|allo)\b/;
const AUTRES = /\b(sacri|stihl|byd|atto|dolphin|seal|cfao|sodebat|tronconneuse|debroussailleuse|voiture)\b/;
const HUMAIN = /humain|conseill|quelqu'?un|une personne|un agent|parler a|appele[rz]?[- ]moi|rappele[rz]?[- ]moi|commercial|vrai personne/;
const PANNE = /panne|fuite|fuit|ne (demarre|marche|tourne)|demarre (plus|pas)|chauffe|surchauffe|bruit|fume|fumee|bloque|perte de puissance|n'?a plus de (force|puissance)|alarme|code (d'?)?erreur|cass|ne leve|probleme|souci|arret/;
const SUIVI = /ou en est|ou en sont|avance|avancement|statut|etat de (la|ma)|quand .*(pret|fini|termin|recuper)|\bor-\d{4,}|ordre de travail|suivi/;
const LOC = /louer|location|loue[rz]?\b|a louer|besoin d'?un engin|tarif.*(jour|semaine)|disponib.*(engin|pelle|chargeuse|niveleuse|bouteur|compacteur)/;
const MERCI = /^(merci|ok merci|super|parfait|top|d'?accord|ok|c'?est bon|ca marche|bien recu)\b/;

function conversation(envoyer0) {
  let prefixe = '';
  const envoyer = (t, e) => { const p = prefixe; prefixe = ''; return envoyer0(p + t, e); };
  let etat = undefined || 'attente';
  let r = {}; // ce que l'on sait dans la demande en cours
  let derniere = 0;
  const profil = { machine: null };
  const action = (type, detail) => journal({ fil: CLIENT.contact, de: 'agent', action: type, detail });

  const MENU = [{ l: 'Une pièce (photo, référence ou n° de série)', a: 'm-piece' }, { l: 'Une panne : un technicien', a: 'm-panne' },
    { l: 'Louer un engin', a: 'm-loc' }, { l: 'Où en est ma réparation', a: 'm-suivi' }, { l: 'Parler à quelqu\'un de Neemba', a: 'm-humain' }];

  async function accueil() {
    etat = 'menu'; r = { opts: MENU };
    return envoyer(`${salut()} ${CLIENT.contact} 👋 Ici l'assistant Neemba Côte d'Ivoire, pour *${CLIENT.societe}*. Je vois vos ${MACHINES.length} machines suivies et vos 2 réparations en cours.\n\nQue puis-je faire pour vous ?\n${liste(MENU)}\n\nRépondez par le chiffre, ou écrivez simplement votre demande.`, 'accueil');
  }

  async function versHumain(objet) {
    etat = 'humain'; r = {};
    action('humain', objet || 'demande du client');
    return envoyer(`Je vous passe la main 🙋 *Aïcha Diabaté*, conseillère service client à Abidjan, reprend cette conversation ici même avec tout l'historique${objet ? ` (${objet})` : ''}. Elle vous répond dans les 15 minutes, du lundi au samedi de 7 h 30 à 18 h.`, 'humain');
  }

  // --- 1. Pièces ---
  async function fichePiece(p, machine, qte) {
    r = { piece: p, machine, qte: qte || 1 };
    const total = p.prix * (qte || 1);
    const ordre = ['Y', 'S', 'B'];
    const proche = machine ? machine.base : 'Y';
    const stocks = ordre.map((s) => `${p.stock[s] > 0 ? '🟢' : '🔴'} ${SITE_COURT[s]} : ${p.stock[s] > 0 ? `${p.stock[s]} en stock` : 'rupture'}`).join('\n');
    const compat = machine ? `compatible avec votre ${machine.nom} (${machine.serie})` : `pour ${p.pour.map((id) => MACHINES.find((m) => m.id === id).nom).join(', ')}`;
    const opts = [];
    const siteRetrait = p.stock[proche] > 0 ? proche : ordre.find((s) => p.stock[s] > 0);
    if (siteRetrait) opts.push({ l: `Retrait au comptoir ${/^[AEIOU]/.test(SITE_COURT[siteRetrait]) ? "d'" : 'de '}${SITE_COURT[siteRetrait]}, prêt dans 1 h`, a: 'p-retrait', site: siteRetrait });
    if (machine) opts.push({ l: `Livraison sur votre chantier de ${machine.chantier}${p.stock[machine.base] > 0 ? ', demain matin' : ', sous 48 h (transfert depuis ' + SITE_COURT[siteRetrait || 'Y'] + ')'}`, a: 'p-livraison' });
    else opts.push({ l: 'Livraison sur chantier', a: 'p-livraison' });
    opts.push({ l: 'Autre (quantité, autre pièce, question)', a: 'p-autre' });
    r.opts = opts; etat = 'piece-choix';
    action('piece', `${p.ref} ${p.nom}${machine ? ' / ' + machine.serie : ''}`);
    return envoyer(`✅ Pièce trouvée : *${p.nom}*\nRéf. ${p.ref}, ${compat}.\n💰 ${fcfa(p.prix)} HT${p.unite ? ' ' + p.unite : ''}${(qte || 1) > 1 ? ` (x${qte} = *${fcfa(total)} HT*)` : ''}, prix indicatif\n\n📦 Stock :\n${stocks}\n\nComment la voulez-vous ?\n${liste(opts)}`, 'piece');
  }

  async function piecesDeMachine(m) {
    profil.machine = m;
    const ps = PIECES.filter((p) => p.pour.includes(m.id === 'pelle2' ? 'pelle' : m.id)).slice(0, 5);
    r = { machine: m, opts: ps.map((p) => ({ l: `${p.nom} (${p.ref})`, a: 'p-choix', p })).concat([{ l: 'Autre pièce : écrivez-la ou envoyez sa photo', a: 'p-autre' }]) };
    etat = 'piece-liste';
    action('machine', `${m.serie} identifiée`);
    return envoyer(`🔎 Machine reconnue : *${m.nom}*, n° de série ${m.serie}\n${m.heures.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ')} h au compteur (suivi de flotte), chantier de ${m.chantier}.\n\nLes pièces les plus demandées pour cette machine :\n${liste(r.opts)}`, 'piece');
  }

  async function photoPiece(texteOcr) {
    const n = norm(texteOcr);
    const ref = n.match(/n-?\s?(\d{5})/); const p = ref ? PIECES.find((x) => x.ref === `N-${ref[1]}`) : lirePiece(n);
    const m = lireMachine(n.replace(/\s/g, '-')) || MACHINES.find((x) => n.replace(/[^a-z0-9]/g, '').includes(x.serie.toLowerCase().replace(/[^a-z0-9]/g, '').slice(-5)));
    log(`PHOTO lue : « ${texteOcr.slice(0, 120)} »`);
    if (p) return fichePiece(p, m || profil.machine, null);
    if (m && /nb|demo|\d{5}/.test(n)) return piecesDeMachine(m);
    // Rien de lisible : proposer les pièces probables au lieu de questionner.
    const base = profil.machine || MACHINES[0];
    const ps = PIECES.filter((x) => x.pour.includes(base.id)).slice(0, 4);
    r = { machine: profil.machine, opts: ps.map((x) => ({ l: `${x.nom} (${x.ref})`, a: 'p-choix', p: x })).concat([{ l: 'Autre : écrivez la référence gravée sur la pièce', a: 'p-autre' }]) };
    etat = 'piece-liste';
    return envoyer(`📷 Photo bien reçue. Je ne lis pas de référence dessus, alors voici les pièces les plus probables${profil.machine ? ` pour votre ${profil.machine.nom}` : ''} :\n${liste(r.opts)}\n\nAstuce : une photo de la plaque ou de la référence gravée me permet de l'identifier à coup sûr.`, 'piece');
  }

  // --- 2. Pannes ---
  async function panne(n) {
    const m = lireMachine(n) || r.machine || null;
    r = { ...r, panne: r.panne || n, machine: m };
    if (!m) {
      r.opts = MACHINES.filter((x) => !ORDRES.some((o) => o.machine === x.id)).map((x) => ({ l: `${cap(x.nom)} (${x.chantier})`, a: 'pa-machine', m: x })).concat([{ l: 'Autre machine', a: 'pa-autre' }]);
      etat = 'panne-machine';
      return envoyer(`Compris, je vous envoie un technicien 🔧 Sur quelle machine ?\n${liste(r.opts)}`, 'panne');
    }
    profil.machine = m;
    r.opts = [{ l: 'Elle est à l\'arrêt', a: 'pa-arret' }, { l: 'Elle tourne encore, avec le problème', a: 'pa-tourne' }];
    etat = 'panne-gravite';
    const fl = /chauffe|temperature/.test(n) ? `\n📡 Votre suivi de flotte a remonté une alerte de température moteur ce matin sur cette machine.` : '';
    return envoyer(`Je note : *${m.nom}* (${m.serie}), chantier de ${m.chantier}.${fl}\nUne seule question pour envoyer la bonne équipe : la machine est-elle à l'arrêt ?\n${liste(r.opts)}`, 'panne');
  }

  async function creneauxTechnicien(arret) {
    const m = r.machine; const j = joursOuvres(3);
    const h = new Date().getUTCHours();
    const opts = [];
    if (arret && h < 14) opts.push({ l: `Aujourd'hui, avant 17 h (intervention urgente)`, a: 'pa-cren' });
    opts.push({ l: `${cap(fmtJour(j[0]))}, 8 h - 10 h`, a: 'pa-cren' }, { l: `${cap(fmtJour(j[0]))}, 14 h - 16 h`, a: 'pa-cren' }, { l: `${cap(fmtJour(j[1]))}, 8 h - 10 h`, a: 'pa-cren' });
    opts.push({ l: 'Autre (proposez votre date)', a: 'pa-autre-date' });
    r.arret = arret; r.opts = opts; etat = 'panne-creneau';
    return envoyer(`${arret ? 'Machine à l\'arrêt : je passe la demande en priorité ⚡' : 'Noté, la machine continue de tourner.'}\nTechnicien de ${SITE_COURT[m.base]} pour ${m.chantier}. Créneaux libres :\n${liste(opts)}`, 'panne');
  }

  async function confirmerTechnicien(libelle) {
    const m = r.machine; const or = `OR-${NUM.OR++}`;
    action('ticket', `${or} ${m.serie} : ${r.panne.slice(0, 80)}`);
    etat = 'fin'; const res = { or, libelle }; r = { opts: null };
    return envoyer(`✅ Ticket atelier *${or}* créé\n🛠️ ${cap(m.nom)}, ${m.serie}\n📍 ${m.chantier}\n🗓️ ${res.libelle}\n👷 ${TECHS[m.base]}\n\nLe chef d'atelier confirme l'heure exacte par message. Pour suivre l'intervention, écrivez simplement « où en est ${or} ».`, 'panne');
  }

  // --- 3. Location ---
  async function location(n) {
    r.engin = lireEngin(n) || r.engin || null;
    r.site = lireSite(n) || r.site || null;
    r.duree = lireDuree(n) || r.duree || null;
    if (!r.engin) {
      const site = r.site || 'Y';
      r.opts = LOCATION.filter((e) => e.dispo[site] > 0).slice(0, 5).map((e) => ({ l: `${e.nom}, ${fcfa(e.jour)} HT / jour`, a: 'l-engin', e })).concat([{ l: 'Autre engin', a: 'l-autre' }]);
      etat = 'loc-engin';
      return envoyer(`Avec plaisir 🚜 Engins disponibles${r.site ? ` à ${SITE_COURT[site]}` : ''} :\n${liste(r.opts)}`, 'location');
    }
    if (!r.site) {
      r.opts = ['Y', 'S', 'B'].map((s) => ({ l: `${SITE_COURT[s]} : ${r.engin.dispo[s] > 0 ? r.engin.dispo[s] + ' disponible' + (r.engin.dispo[s] > 1 ? 's' : '') : 'livrable depuis Abidjan'}`, a: 'l-site', s })).concat([{ l: 'Autre lieu de chantier', a: 'l-autre-site' }]);
      etat = 'loc-site';
      return envoyer(`${r.engin.nom} : où est le chantier ?\n${liste(r.opts)}`, 'location');
    }
    if (!r.duree) {
      r.opts = [{ l: '1 semaine', a: 'l-duree', d: 7 }, { l: '2 semaines', a: 'l-duree', d: 14 }, { l: '1 mois', a: 'l-duree', d: 30 }, { l: 'Autre durée', a: 'l-autre-duree' }];
      etat = 'loc-duree';
      return envoyer(`${r.engin.nom} à ${SITE_COURT[r.site]}. Pour combien de temps ?\n${liste(r.opts)}`, 'location');
    }
    return devisLocation();
  }

  async function devisLocation() {
    const { engin: e, site: s, duree: d } = r;
    const dispo = e.dispo[s] > 0;
    const remise = d >= 28 ? 0.15 : d >= 14 ? 0.1 : 0;
    const base = e.jour * d; const net = Math.round(base * (1 - remise));
    const transport = dispo ? (s === 'Y' ? 0 : 150000) : TRANSPORT[s] || 0;
    const total = net + transport;
    const debut = joursOuvres(dispo ? 1 : 2)[dispo ? 0 : 1];
    const num = `DL-2026-${String(NUM.D++).padStart(4, '0')}`;
    const q = new URLSearchParams({ n: num, c: CLIENT.societe, e: e.nom, s: SITE_COURT[s], d: String(d), j: String(e.jour), r: String(Math.round(remise * 100)), t: String(transport), deb: fmtJour(debut) });
    r.devis = { num, total, debut, lien: `${PAGE}/devis.html?${q.toString()}` };
    action('devis', `${num} ${e.nom}, ${dureeTxt(d)} à ${SITE_COURT[s]}, ${fcfa(total)} HT`);
    r.opts = [{ l: 'Je réserve l\'engin', a: 'l-reserver' }, { l: 'Je veux parler à un commercial', a: 'm-humain' }, { l: 'Autre (changer la durée ou l\'engin)', a: 'l-modifier' }];
    etat = 'loc-devis';
    return envoyer(`${dispo ? '🟢' : '🟠'} *${e.nom}* ${dispo ? `disponible à ${SITE_COURT[s]}` : `pas sur place, livrée depuis Abidjan`} à partir du ${fmtJour(debut)}.\n\n🧾 Devis ${num} (indicatif, HT)\n• ${dureeTxt(d)} x ${fcfa(e.jour)} / jour = ${fcfa(base)}${remise ? `\n• Remise longue durée ${Math.round(remise * 100)} % : -${fcfa(base - net)}` : ''}\n• Transport aller-retour : ${transport ? fcfa(transport) : 'inclus'}\n• *Total : ${fcfa(total)} HT*\nEntretien et assistance inclus.\n\n📄 Votre devis PDF : ${r.devis.lien}\n\n${liste(r.opts)}`, 'location');
  }

  // --- 4. Suivi ---
  async function suivi(n) {
    const num = n.match(/or-?\s?(\d{5})/);
    const m = lireMachine(n);
    const fam = (id) => MACHINES.find((y) => y.id === id).nom.split(' ')[0];
    let o = num ? ORDRES.find((x) => x.or === `OR-${num[1]}`) : m ? (ORDRES.find((x) => x.machine === m.id) || ORDRES.find((x) => fam(x.machine) === fam(m.id))) : null;
    if (num && !o && Number(num[1]) >= 26631) return envoyer(`Le ticket OR-${num[1]} vient d'être créé : le technicien n'est pas encore intervenu. Le chef d'atelier vous écrit dès qu'il est en route 🔧`, 'suivi');
    if (!o) {
      if (m) return envoyer(`Votre ${m.nom} n'a pas d'ordre de travail ouvert chez nous. Vous avez actuellement :\n${ORDRES.map((x) => `• ${x.or} : ${MACHINES.find((y) => y.id === x.machine).nom}, ${x.atelier}`).join('\n')}`, 'suivi');
      o = ORDRES[0];
      r = { opts: ORDRES.map((x) => ({ l: `${x.or} : ${MACHINES.find((y) => y.id === x.machine).nom}, ${x.atelier}`, a: 's-ordre', o: x })) };
      etat = 'suivi-choix';
      return envoyer(`Vous avez 2 machines à l'atelier. Laquelle ?\n${liste(r.opts)}`, 'suivi');
    }
    return etatOrdre(o);
  }
  async function etatOrdre(o) {
    const m = MACHINES.find((y) => y.id === o.machine);
    action('suivi', `${o.or} consulté`);
    etat = 'fin'; r = {};
    const faites = o.etapes.filter((e) => e[2]).length;
    const barre = '🟩'.repeat(faites) + '⬜'.repeat(o.etapes.length - faites);
    return envoyer(`🛠️ *${o.or}* : ${m.nom} (${m.serie})\nAtelier ${o.atelier}, suivi par ${o.chef}\nPanne : ${o.panne}\n\n${barre}  ${faites}/${o.etapes.length}\n${o.etapes.map((e) => `${e[2] ? '✅' : '⏳'} ${e[0]} (${e[1]})`).join('\n')}\n\nJe vous préviens ici dès que l'étape suivante est validée.`, 'suivi');
  }

  // --- choix dans une liste ---
  async function agir(o, n) {
    switch (o.a) {
      case 'm-piece': etat = 'piece-attente'; r = {}; return envoyer('Envoyez la photo de la pièce (ou de sa référence gravée), son nom, ou le n° de série de la machine 📷', 'piece');
      case 'm-panne': r = {}; return panne('');
      case 'm-loc': r = {}; return location('');
      case 'm-suivi': return suivi('');
      case 'm-humain': return versHumain(etat.startsWith('loc') ? 'location' : null);
      case 'p-choix': return fichePiece(o.p, r.machine || profil.machine, lireQte(n));
      case 'p-retrait': {
        const br = `BR-${NUM.BR++}`; action('reservation', `${br} ${r.piece.ref} x${r.qte} au comptoir ${SITE_COURT[o.site]}`); etat = 'fin';
        const p = r.piece; const q = r.qte || 1; r = {};
        return envoyer(`✅ Réservé : *${p.nom}* x${q}, bon ${br}\n📍 Comptoir pièces, ${SITES[o.site]}\n🕐 Prête dans 1 h, gardée 48 h\nPrésentez le bon ${br} au comptoir. Paiement sur place ou sur votre compte client.`, 'piece');
      }
      case 'p-livraison': {
        const br = `BL-${NUM.BR++}`; const m = r.machine || profil.machine; action('livraison', `${br} ${r.piece.ref} x${r.qte} vers ${m ? m.chantier : 'chantier'}`); etat = 'fin';
        const p = r.piece; const q = r.qte; r = {};
        return envoyer(`✅ Commande de livraison *${br}* : ${p.nom} x${q}\n🚚 Vers ${m ? 'votre chantier de ' + m.chantier : 'votre chantier'}\n💰 ${fcfa(p.prix * q)} HT + livraison ${fcfa(m && m.base !== 'Y' ? 25000 : 15000)}\nLe magasinier confirme l'heure de passage par message ce soir.`, 'piece');
      }
      case 'p-autre': etat = 'piece-attente'; return envoyer('Dites-moi la pièce, la quantité ou la référence, ou envoyez une photo 📷', 'piece');
      case 'pa-machine': r.machine = o.m; return panne(r.panne || '');
      case 'pa-autre': etat = 'fin'; return versHumain('machine hors de votre parc suivi');
      case 'pa-arret': return creneauxTechnicien(true);
      case 'pa-tourne': return creneauxTechnicien(false);
      case 'pa-cren': return confirmerTechnicien(o.l);
      case 'pa-autre-date': etat = 'panne-date'; return envoyer('Quel jour vous arrange ? Par exemple « jeudi matin » ou « le 4 ».', 'panne');
      case 'l-engin': r.engin = o.e; return location('');
      case 'l-autre': return versHumain('engin hors de la liste');
      case 'l-site': r.site = o.s; return location('');
      case 'l-autre-site': etat = 'loc-lieu'; return envoyer('Où se trouve le chantier ? (ville ou zone)', 'location');
      case 'l-duree': r.duree = o.d; return location('');
      case 'l-autre-duree': etat = 'loc-duree-libre'; return envoyer('Pour combien de jours ? (par exemple « 10 jours » ou « 3 mois »)', 'location');
      case 'l-reserver': {
        action('reservation', `${r.devis.num} pré-réservé`); etat = 'fin'; const d = r.devis; r = {};
        return envoyer(`✅ Engin pré-réservé sur le devis ${d.num}. Un commercial location vous appelle avant 17 h pour fixer la livraison du ${fmtJour(d.debut)} et le bon de commande.`, 'location');
      }
      case 'l-modifier': { const keep = { engin: null, site: r.site, duree: null }; r = keep; return location(''); }
      case 's-ordre': return etatOrdre(o.o);
      default: return undefined;
    }
  }

  function lireChoix(n) {
    const m = n.match(/^\s*(?:le |la |option |choix |n ?°? ?)?([1-9])\s*[.!)]?\s*$/);
    if (m) return Number(m[1]);
    const ORD = { premier: 1, premiere: 1, deuxieme: 2, second: 2, troisieme: 3, quatrieme: 4, cinquieme: 5, dernier: 9 };
    const o = Object.keys(ORD).find((w) => new RegExp(`\\b${w}\\b`).test(n));
    if (o && n.length < 30) return ORD[o];
    return null;
  }

  async function traiter(t, { photo = null, vocal = null } = {}) {
    const n = norm(t); const brut = (t || '').trim();
    const ilYa = Date.now() - derniere; derniere = Date.now();
    if (AUTRES.test(n) && !/neemba/.test(n)) { log('IGNORÉ (autre démonstration)'); return undefined; }
    if (etat === 'attente' || (etat === 'fin' && ilYa > 3 * 3600e3)) {
      const ok = photo || /neemba/.test(n) || (SUJET.test(n) && brut.length < 400) || (SALUT.test(n) && brut.length < 40);
      if (!ok) { log('IGNORÉ (hors conversation Neemba)'); return undefined; }
      etat = 'actif';
    }
    if (etat === 'humain') {
      if (/assistant|neemba|menu/.test(n)) return accueil();
      log('IGNORÉ (conseillère en charge)'); return undefined;
    }
    if (vocal && brut) prefixe = `🎙️ Note vocale reçue : « ${brut} »\n\n`;
    if (photo) return photoPiece(photo.ocr || '');
    if (HUMAIN.test(n) && !/technicien/.test(n)) return versHumain(null);

    // Réponse à une liste proposée.
    if (r.opts) {
      const c = lireChoix(n);
      if (c) return c <= r.opts.length ? agir(r.opts[Math.min(c, r.opts.length) - 1], n) : agir(r.opts[r.opts.length - 1], n);
      const i = r.opts.findIndex((o) => { const k = norm(o.l).split(/[,(:]/)[0].trim(); return k.length > 4 && n.includes(k); });
      if (i >= 0 && n.length < 60) return agir(r.opts[i], n);
    }
    // Réponses libres attendues.
    if (etat === 'panne-date' && n) { const l = `${cap(brut)} (à confirmer par l'atelier)`; return confirmerTechnicien(l); }
    if (etat === 'loc-duree-libre' && lireDuree(n)) { r.duree = lireDuree(n); return location(''); }
    if (etat === 'loc-lieu') { r.site = lireSite(n) || 'Y'; r.lieu = brut; return location(''); }

    // Le sujet est dit : on y va directement, sans bienvenue.
    const serie = n.match(/nb-?demo-?[a-z0-9]*-?(\d{5})|\b0(4718|1236|0871|3302)\b/);
    if (serie) { const m = MACHINES.find((x) => x.serie.endsWith(serie[1] || '0' + serie[2])); if (m && !lirePiece(n)) return piecesDeMachine(m); }
    if (SUIVI.test(n) || (/reparation/.test(n) && /ma |mon |la /.test(n) && !PANNE.test(n))) return suivi(n);
    if (LOC.test(n) || (lireEngin(n) && lireDuree(n)) || (etat.startsWith('loc') && (lireDuree(n) || lireSite(n)))) return location(n);
    const p = lirePiece(n);
    if (p && !PANNE.test(n.replace(/filtre|piece/g, ''))) return fichePiece(p, lireMachine(n) || profil.machine, lireQte(n));
    if (PANNE.test(n) || /technicien|depann/.test(n)) { r = { panne: brut }; return panne(n); }
    if (/filtre|piece|consommable|entretien/.test(n) && (lireMachine(n) || profil.machine)) return piecesDeMachine(lireMachine(n) || profil.machine);
    if (/piece/.test(n)) return agir(MENU[0], n);
    if (MERCI.test(n) && n.length < 30) { etat = 'fin'; return envoyer('Avec plaisir 🙏 Je reste disponible ici, à toute heure.', 'fin'); }
    if (SALUT.test(n) && n.length < 40) return accueil();
    if (vocal) return envoyer(`🎙️ J'ai entendu : « ${brut || '…'} ». Je n'ai pas saisi la demande. C'est pour :\n${liste(MENU)}`, 'vocal').then(() => { r = { opts: MENU }; });
    r = { opts: MENU };
    return envoyer(`Je n'ai pas bien compris 🙏 Choisissez, ou reformulez :\n${liste(MENU)}`, 'aide');
  }
  return { traiter, get etat() { return etat; } };
}


window.NeembaAgent = { conversation, PIECES, MACHINES, ORDRES, LOCATION, CLIENT, onAction: null };
})();
