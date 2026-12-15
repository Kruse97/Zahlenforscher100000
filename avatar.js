/* Avatar und Münzen-Laden: Das Tier lässt sich mit gesammelten Münzen anziehen und schmücken. */
(function (global) {
  'use strict';
  const B = global.Bausteine;
  const K = global.Katalog;
  const h = B.h;

  const KATEGORIEN = [
    { id: 'tier', name: 'Tier', bild: '🦊' },
    { id: 'hut', name: 'Kopf', bild: '🎩' },
    { id: 'brille', name: 'Gesicht', bild: '🕶️' },
    { id: 'hals', name: 'Schmuck', bild: '🏅' },
    { id: 'begleiter', name: 'Begleiter', bild: '🐝' },
    { id: 'hintergrund', name: 'Hintergrund', bild: '🌈' },
    { id: 'rahmen', name: 'Rahmen', bild: '🖼️' },
  ];

  // preis 0 = gehört jedem Kind von Anfang an
  const ARTIKEL = {
    tier: [
      ...K.TIERE.map((t) => ({ id: t, bild: t, name: 'Starttier', preis: 0 })),
      { id: '🐶', bild: '🐶', name: 'Hund', preis: 20 }, { id: '🐱', bild: '🐱', name: 'Katze', preis: 20 },
      { id: '🐰', bild: '🐰', name: 'Hase', preis: 25 }, { id: '🐻', bild: '🐻', name: 'Bär', preis: 25 },
      { id: '🐵', bild: '🐵', name: 'Affe', preis: 30 }, { id: '🦉', bild: '🦉', name: 'Eule', preis: 45 },
      { id: '🐺', bild: '🐺', name: 'Wolf', preis: 50 }, { id: '🦈', bild: '🦈', name: 'Hai', preis: 60 },
      { id: '🦖', bild: '🦖', name: 'T-Rex', preis: 80 }, { id: '🐲', bild: '🐲', name: 'Drache', preis: 100 },
    ],
    hut: [
      { id: 'kaeppi', bild: '🧢', name: 'Käppi', preis: 15 }, { id: 'schleife', bild: '🎀', name: 'Schleife', preis: 15 },
      { id: 'sommerhut', bild: '👒', name: 'Sommerhut', preis: 20 }, { id: 'blume', bild: '🌸', name: 'Blume', preis: 20 },
      { id: 'kopfhoerer', bild: '🎧', name: 'Kopfhörer', preis: 25 }, { id: 'zylinder', bild: '🎩', name: 'Zylinder', preis: 30 },
      { id: 'helm', bild: '⛑️', name: 'Forscherhelm', preis: 35 }, { id: 'doktor', bild: '🎓', name: 'Doktorhut', preis: 40 },
      { id: 'krone', bild: '👑', name: 'Krone', preis: 90 },
    ],
    brille: [
      { id: 'pflaster', bild: '🩹', name: 'Pflaster', preis: 10 }, { id: 'brille', bild: '👓', name: 'Brille', preis: 15 },
      { id: 'sonne', bild: '🕶️', name: 'Sonnenbrille', preis: 25 }, { id: 'taucher', bild: '🥽', name: 'Taucherbrille', preis: 35 },
    ],
    hals: [
      { id: 'glocke', bild: '🔔', name: 'Glöckchen', preis: 15 }, { id: 'schal', bild: '🧣', name: 'Schal', preis: 20 },
      { id: 'kette', bild: '📿', name: 'Kette', preis: 30 }, { id: 'medaille', bild: '🏅', name: 'Medaille', preis: 40 },
      { id: 'gold', bild: '🥇', name: 'Goldmedaille', preis: 60 }, { id: 'edelstein', bild: '💎', name: 'Edelstein', preis: 120 },
    ],
    begleiter: [
      { id: 'schnecke', bild: '🐌', name: 'Schnecke', preis: 20 }, { id: 'kaefer', bild: '🐞', name: 'Marienkäfer', preis: 25 },
      { id: 'ball', bild: '⚽', name: 'Fußball', preis: 25 }, { id: 'biene', bild: '🐝', name: 'Biene', preis: 30 },
      { id: 'glitzer', bild: '✨', name: 'Glitzer', preis: 30 }, { id: 'kueken', bild: '🐥', name: 'Küken', preis: 35 },
      { id: 'vogel', bild: '🐦', name: 'Vogel', preis: 40 }, { id: 'schmetterling', bild: '🦋', name: 'Schmetterling', preis: 40 },
      { id: 'spiel', bild: '🎮', name: 'Controller', preis: 40 }, { id: 'skate', bild: '🛹', name: 'Skateboard', preis: 45 },
      { id: 'papagei', bild: '🦜', name: 'Papagei', preis: 60 }, { id: 'rakete', bild: '🚀', name: 'Rakete', preis: 70 },
      { id: 'roboter', bild: '🤖', name: 'Roboter', preis: 80 }, { id: 'ufo', bild: '🛸', name: 'Ufo', preis: 100 },
      { id: 'minidrache', bild: '🐉', name: 'Mini-Drache', preis: 120 },
    ],
    hintergrund: [
      { id: 'himmel', bild: '', name: 'Himmelblau', preis: 0 }, { id: 'sonne', bild: '', name: 'Sonnengelb', preis: 8 },
      { id: 'minze', bild: '', name: 'Minzgrün', preis: 8 }, { id: 'rosa', bild: '', name: 'Zuckerrosa', preis: 8 },
      { id: 'lila', bild: '', name: 'Lila', preis: 12 }, { id: 'abend', bild: '', name: 'Sonnenuntergang', preis: 30 },
      { id: 'nacht', bild: '', name: 'Sternennacht', preis: 40 }, { id: 'feuer', bild: '', name: 'Feuer', preis: 60 },
      { id: 'regenbogen', bild: '', name: 'Regenbogen', preis: 70 }, { id: 'galaxie', bild: '', name: 'Galaxie', preis: 90 },
      { id: 'gold', bild: '', name: 'Gold', preis: 110 },
    ],
    rahmen: [
      { id: 'kein', bild: '', name: 'Ohne Rahmen', preis: 0 }, { id: 'holz', bild: '', name: 'Holz', preis: 15 },
      { id: 'silber', bild: '', name: 'Silber', preis: 30 }, { id: 'gold', bild: '', name: 'Gold', preis: 60 },
      { id: 'regenbogen', bild: '', name: 'Regenbogen', preis: 90 }, { id: 'neon', bild: '', name: 'Neon', preis: 120 },
    ],
  };

  const artikel = (kat, id) => (ARTIKEL[kat] || []).find((a) => a.id === id) || null;
  const gehoert = (p, kat, id) => {
    const a = artikel(kat, id);
    return !!a && (a.preis === 0 || !!p.besitz[kat + ':' + id]);
  };

  /** Ausgewählte Teile des Kindes (ungültige Werte fallen auf Standard zurück). */
  function aktuell(p) {
    const a = p.avatar || {};
    const wahl = {};
    ['hut', 'brille', 'hals', 'begleiter'].forEach((k) => { wahl[k] = a[k] && gehoert(p, k, a[k]) ? a[k] : ''; });
    wahl.hintergrund = a.hintergrund && gehoert(p, 'hintergrund', a.hintergrund) ? a.hintergrund : 'himmel';
    wahl.rahmen = a.rahmen && gehoert(p, 'rahmen', a.rahmen) ? a.rahmen : 'kein';
    wahl.tier = p.tier;
    return wahl;
  }

  /** Zeichnet den Avatar. wahl: Teile (Standard: die des Kindes). groesse: CSS-Länge. */
  function avatar(p, groesse, wahl) {
    const w = wahl || aktuell(p);
    const teil = (kat, klasse) => {
      const a = w[kat] ? artikel(kat, w[kat]) : null;
      return a ? h('span', { class: 'av-teil ' + klasse, 'aria-hidden': 'true' }, a.bild) : null;
    };
    return h('span', {
      class: 'avatar rahmen-' + w.rahmen, style: '--av:' + (groesse || '5rem'), role: 'img',
      'aria-label': 'Avatar von ' + p.name,
    }, h('span', { class: 'av-scheibe hg-' + w.hintergrund },
      h('span', { class: 'av-tier' }, w.tier),
      teil('hals', 'av-hals'), teil('brille', 'av-brille'), teil('hut', 'av-hut'), teil('begleiter', 'av-beg')));
  }

  /* ---------- Kaufen und Anlegen ---------- */
  function kaufen(p, kat, id) {
    const a = artikel(kat, id);
    if (!a || gehoert(p, kat, id)) return { ok: false, grund: 'schon' };
    if (p.muenzen < a.preis) return { ok: false, grund: 'zuwenig', fehlt: a.preis - p.muenzen };
    p.muenzen -= a.preis;
    p.besitz[kat + ':' + id] = K.heute();
    return { ok: true };
  }
  function anlegen(p, kat, id) {
    if (!gehoert(p, kat, id)) return false;
    if (kat === 'tier') p.tier = id;
    else p.avatar[kat] = id;
    return true;
  }
  function ablegen(p, kat) {
    if (kat === 'tier' || kat === 'hintergrund' || kat === 'rahmen') return false;
    p.avatar[kat] = '';
    return true;
  }
  const traegtTeil = (p, kat, id) => aktuell(p)[kat] === id;

  /* ---------- Bildschirm: Mein Avatar ---------- */
  /** ctx: { sichern, toast, ton, bestaetigung } – kommt aus app.js */
  function schirm(p, ctx) {
    let kat = 'hut';
    let vorschau = null; // { kat, id }
    const box = h('div', { class: 'seite' });

    function zeichne() {
      box.innerHTML = '';
      const wahl = aktuell(p);
      if (vorschau) wahl[vorschau.kat] = vorschau.id;
      const a = vorschau ? artikel(vorschau.kat, vorschau.id) : null;
      const meins = vorschau ? gehoert(p, vorschau.kat, vorschau.id) : false;
      const traegt = vorschau ? traegtTeil(p, vorschau.kat, vorschau.id) : false;

      let aktion = null;
      let hinweis = 'Tippe ein Teil an, um es anzuprobieren.';
      if (a) {
        hinweis = a.name + (a.preis && !meins ? ' · ' + a.preis + ' 🪙' : '');
        if (meins && !traegt) {
          aktion = h('button', { class: 'knopf', 'data-aktion': 'anlegen', onclick: () => { anlegen(p, vorschau.kat, vorschau.id); ctx.sichern(); ctx.ton('gut'); vorschau = null; zeichne(); } }, '✔ Anlegen');
        } else if (meins && traegt && vorschau.kat !== 'tier' && vorschau.kat !== 'hintergrund' && vorschau.kat !== 'rahmen') {
          aktion = h('button', { class: 'knopf hell', onclick: () => { ablegen(p, vorschau.kat); ctx.sichern(); vorschau = null; zeichne(); } }, 'Ablegen');
        } else if (!meins) {
          const genug = p.muenzen >= a.preis;
          aktion = h('button', {
            class: 'knopf', 'data-aktion': 'kaufen', disabled: genug ? null : true,
            onclick: () => {
              const r = kaufen(p, vorschau.kat, vorschau.id);
              if (!r.ok) return;
              anlegen(p, vorschau.kat, vorschau.id);
              ctx.sichern();
              ctx.ton('stern');
              ctx.toast('Gekauft!', a.name + ' ist jetzt dein Eigentum.', a.bild || '🎁');
              B.konfetti();
              vorschau = null;
              zeichne();
            },
          }, genug ? 'Kaufen für ' + a.preis + ' 🪙' : 'Dir fehlen noch ' + (a.preis - p.muenzen) + ' 🪙');
        }
      }

      box.append(
        h('a', { class: 'zurueck', href: '#/' }, '◀ Zur Karte'),
        h('div', { class: 'avatar-kopf' },
          h('div', { class: 'avatar-buehne' }, avatar(p, 'clamp(7rem, 30vw, 11rem)', wahl)),
          h('div', { class: 'avatar-info' },
            h('h1', {}, 'Dein Avatar, ' + p.name),
            h('p', { class: 'muenzen-stand', 'aria-live': 'polite' }, h('span', { class: 'muenze', 'aria-hidden': 'true' }, '🪙'), ' ' + p.muenzen + ' Münzen'),
            h('p', { class: 'vorschau-text' }, hinweis),
            aktion ? h('div', { class: 'aktionen' }, aktion) : null)),
        h('div', { class: 'kat-leiste', role: 'tablist', 'aria-label': 'Was möchtest du ändern?' }, KATEGORIEN.map((k) => h('button', {
          class: 'kat' + (k.id === kat ? ' gewaehlt' : ''), role: 'tab', 'aria-selected': String(k.id === kat), 'data-kat': k.id,
          onclick: () => { kat = k.id; vorschau = null; zeichne(); },
        }, h('span', { 'aria-hidden': 'true' }, k.bild), ' ' + k.name))),
        h('div', { class: 'laden-gitter' }, ARTIKEL[kat].map((x) => {
          const mein = gehoert(p, kat, x.id);
          const an = traegtTeil(p, kat, x.id);
          const probe = vorschau && vorschau.kat === kat && vorschau.id === x.id;
          const vorlage = aktuell(p);
          vorlage[kat] = x.id;
          const bild = x.bild
            ? h('span', { class: 'artikel-bild', 'aria-hidden': 'true' }, x.bild)
            : h('span', { class: 'artikel-bild' }, avatar(p, '3.4rem', vorlage));
          return h('button', {
            class: 'artikel' + (an ? ' traegt' : '') + (probe ? ' probe' : '') + (mein ? ' mein' : ''), 'data-artikel': x.id,
            onclick: () => { vorschau = { kat, id: x.id }; zeichne(); },
          }, bild, h('strong', {}, x.name),
          h('span', { class: 'artikel-status' }, an ? '✔ Angelegt' : mein ? 'Gehört dir' : x.preis + ' 🪙'));
        })),
        h('p', { class: 'fusszeile' }, 'Münzen gibt es für richtige Antworten, Sterne und neue Abzeichen.'));
    }
    zeichne();
    return box;
  }

  global.Avatar = { KATEGORIEN, ARTIKEL, avatar, aktuell, kaufen, anlegen, ablegen, gehoert, schirm };
  B.avatar = avatar;
  if (typeof module !== 'undefined' && module.exports) module.exports = global.Avatar;
})(typeof window !== 'undefined' ? window : globalThis);
