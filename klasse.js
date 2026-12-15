/* Lehrer-Übersicht ohne Server: Das Kind zeigt einen QR-Code mit seinem Stand, das Lehrer-Tablet scannt ihn.
 * Es werden keine Daten ins Internet gesendet. Der Code enthält nur Spitzname, Tier, Avatar und Lernstand. */
(function (global) {
  'use strict';
  const B = global.Bausteine;
  const K = global.Katalog;
  const Z = global.Zahlen;
  const h = B.h;
  const F = Z.format;
  const PRAEFIX = 'ZE1.';
  const MAX_ZEICHEN = 1500;
  const SCHLUESSEL = 'zahlen-expedition-klasse-v1';
  const UEB = Object.keys(K.UEBUNGEN);

  /* ---------- Bibliotheken bei Bedarf nachladen ---------- */
  const geladenes = {};
  function ladeSkript(url) {
    if (!geladenes[url]) {
      geladenes[url] = new Promise((ok, fehl) => {
        const s = document.createElement('script');
        s.src = url;
        s.onload = ok;
        s.onerror = () => { delete geladenes[url]; fehl(new Error('Konnte ' + url + ' nicht laden')); };
        document.head.appendChild(s);
      });
    }
    return geladenes[url];
  }
  const braucheKompression = () => (global.fflate ? Promise.resolve() : ladeSkript('lib/fflate.js'));
  const braucheQrSchreiben = () => (global.qrcode ? Promise.resolve() : ladeSkript('lib/qrcode.js'));
  const braucheQrLesen = () => (global.jsQR ? Promise.resolve() : ladeSkript('lib/jsQR.js'));

  /* ---------- Code erzeugen und lesen ---------- */
  const zuBase64 = (bytes) => {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return global.btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  const vonBase64 = (text) => {
    const roh = global.atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    const b = new Uint8Array(roh.length);
    for (let i = 0; i < roh.length; i++) b[i] = roh.charCodeAt(i);
    return b;
  };

  function stand(p, maxFehler) {
    const wahl = global.Avatar ? global.Avatar.aktuell(p) : {};
    const sterne = {};
    UEB.forEach((id) => { const s = p.sterne[id]; if (s && s.some(Boolean)) sterne[id] = s.join(''); });
    const sx = {};
    UEB.forEach((id) => { if (p.stat[id]) sx[id] = p.stat[id]; });
    return {
      v: 1, i: p.id, n: p.name, t: p.tier,
      av: { hut: wahl.hut || '', brille: wahl.brille || '', hals: wahl.hals || '', begleiter: wahl.begleiter || '', hintergrund: wahl.hintergrund || '', rahmen: wahl.rahmen || '' },
      s: p.schritte, m: p.muenzenGesamt, mk: p.muenzen, r: p.richtig, z: p.zweiter, se: p.besteSerie, rd: p.runden, tg: p.tage.length,
      ab: K.ABZEICHEN.map((a) => (p.abzeichen[a.id] ? 1 : 0)).join(''),
      st: sterne, sx, fe: p.fehler.slice(0, maxFehler), ts: Date.now(),
    };
  }

  /** Liefert den Text für den QR-Code. */
  async function erzeugeCode(p) {
    await braucheKompression();
    let n = 8;
    for (;;) {
      const json = JSON.stringify(stand(p, n));
      const text = PRAEFIX + zuBase64(global.fflate.deflateSync(new TextEncoder().encode(json), { level: 9 }));
      if (text.length <= MAX_ZEICHEN || n === 0) return text;
      n -= 1;
    }
  }

  const zahl = (x, max) => (typeof x === 'number' && isFinite(x) ? Math.max(0, Math.min(max || 1e9, Math.round(x))) : 0);
  const text = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');

  async function lese(codeText) {
    const t = String(codeText || '').trim();
    if (t.indexOf(PRAEFIX) !== 0) throw new Error('Das ist kein Code aus der Zahlen-Expedition.');
    await braucheKompression();
    let d;
    try { d = JSON.parse(new TextDecoder().decode(global.fflate.inflateSync(vonBase64(t.slice(PRAEFIX.length))))); } catch (e) { throw new Error('Der Code ist unvollständig oder beschädigt.'); }
    if (!d || d.v !== 1 || typeof d.i !== 'string' || typeof d.n !== 'string') throw new Error('Der Code passt nicht zu dieser Version.');
    const sx = {};
    Object.keys(d.sx || {}).forEach((id) => {
      const a = d.sx[id];
      if (UEB.indexOf(id) >= 0 && Array.isArray(a)) sx[id] = [zahl(a[0]), zahl(a[1]), zahl(a[2])];
    });
    const st = {};
    Object.keys(d.st || {}).forEach((id) => { if (UEB.indexOf(id) >= 0) st[id] = text(d.st[id], 3).replace(/[^0-3]/g, '').padEnd(3, '0'); });
    const av = d.av || {};
    return {
      v: 1, i: text(d.i, 40), n: text(d.n, 14), t: text(d.t, 8),
      av: { hut: text(av.hut, 20), brille: text(av.brille, 20), hals: text(av.hals, 20), begleiter: text(av.begleiter, 20), hintergrund: text(av.hintergrund, 20) || 'himmel', rahmen: text(av.rahmen, 20) || 'kein' },
      s: zahl(d.s, K.ZIEL), m: zahl(d.m), mk: zahl(d.mk), r: zahl(d.r), z: zahl(d.z), se: zahl(d.se), rd: zahl(d.rd), tg: zahl(d.tg),
      ab: text(d.ab, 80).replace(/[^01]/g, ''), st, sx,
      fe: (Array.isArray(d.fe) ? d.fe : []).slice(0, 12).map((f) => ({ u: UEB.indexOf(f && f.u) >= 0 ? f.u : '', s: zahl(f && f.s, 3), f: text(f && f.f, 90), l: text(f && f.l, 80), a: text(f && f.a, 30), d: text(f && f.d, 10) })),
      ts: zahl(d.ts, 8.64e15),
    };
  }

  /* ---------- QR-Code zeichnen ---------- */
  async function qrBild(codeText) {
    await braucheQrSchreiben();
    const qr = global.qrcode(0, 'L');
    qr.addData(codeText, 'Byte');
    qr.make();
    const n = qr.getModuleCount();
    const rand = 4;
    let d = '';
    for (let r = 0; r < n; r++) {
      let c = 0;
      while (c < n) {
        if (!qr.isDark(r, c)) { c++; continue; }
        let e = c;
        while (e < n && qr.isDark(r, e)) e++;
        d += 'M' + (c + rand) + ' ' + (r + rand) + 'h' + (e - c) + 'v1h-' + (e - c) + 'z';
        c = e;
      }
    }
    const box = h('span', { class: 'qr-bild' });
    box.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 2 * rand) + ' ' + (n + 2 * rand) + '" shape-rendering="crispEdges" role="img" aria-label="QR-Code mit deinem Lernstand">' +
      '<rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
    return box;
  }

  /* ---------- Speicher des Lehrer-Geräts ---------- */
  const Klasse = {
    daten: { kinder: {} },
    laden() {
      try {
        const d = JSON.parse(global.localStorage.getItem(SCHLUESSEL));
        if (d && d.kinder && typeof d.kinder === 'object') this.daten = d;
      } catch (e) { /* leer anfangen */ }
    },
    sichern() { try { global.localStorage.setItem(SCHLUESSEL, JSON.stringify(this.daten)); return true; } catch (e) { return false; } },
    liste() { return Object.keys(this.daten.kinder).map((k) => this.daten.kinder[k]); },
    async importiere(codeText) {
      const k = await lese(codeText);
      const alt = this.daten.kinder[k.i];
      k.empfangen = Date.now();
      k.neu = !alt;
      this.daten.kinder[k.i] = k;
      this.sichern();
      return k;
    },
    entferne(id) { delete this.daten.kinder[id]; this.sichern(); },
    leere() { this.daten = { kinder: {} }; this.sichern(); },
  };

  /* ---------- Kennzahlen ---------- */
  const summe = (k) => UEB.reduce((s, id) => { const a = k.sx[id]; return a ? [s[0] + a[0], s[1] + a[1], s[2] + a[2]] : s; }, [0, 0, 0]);
  const versuche = (k) => { const s = summe(k); return s[0] + s[1] + s[2]; };
  const quote = (k) => { const n = versuche(k); return n ? summe(k)[0] / n : null; };
  const besteSterne = (k, id) => Math.max(0, ...(k.st[id] || '0').split('').map(Number));
  const sterneGesamt = (k) => UEB.reduce((s, id) => s + besteSterne(k, id), 0);
  const abzeichenZahl = (k) => (k.ab.match(/1/g) || []).length;
  const prozent = (q) => (q === null ? '–' : Math.round(q * 100) + ' %');
  const zeitText = (ts) => (ts ? new Date(ts).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '–');
  const klasseFuer = (q) => (q === null ? 'leer' : q >= 0.75 ? 'gut' : q >= 0.5 ? 'mittel' : 'schwach');

  function kindAvatar(k, groesse) {
    return global.Avatar.avatar({ name: k.n }, groesse || '2.6rem', Object.assign({ tier: k.t }, k.av));
  }

  /* ---------- Bildschirm: Mein Stand (Kind) ---------- */
  function schirmStand(p, ctx) {
    const box = h('div', { class: 'seite schmal' });
    box.append(
      h('a', { class: 'zurueck', href: '#/abzeichen' }, '◀ Zurück'),
      h('h1', {}, 'Mein Stand für meine Lehrkraft'),
      h('p', {}, 'Halte dein Tablet ruhig und stelle die Helligkeit hoch. Deine Lehrkraft scannt diesen Code. Er enthält nur deinen Spitznamen und deine Punkte.'));
    const karte = h('div', { class: 'karte qr-karte' }, h('p', { class: 'hinweis' }, 'Code wird erstellt …'));
    box.appendChild(karte);
    erzeugeCode(p).then(async (code) => {
      const bild = await qrBild(code);
      karte.innerHTML = '';
      const kopie = h('button', {
        class: 'knopf hell', 'data-aktion': 'kopieren',
        onclick: () => {
          if (global.navigator.clipboard && global.navigator.clipboard.writeText) global.navigator.clipboard.writeText(code).then(() => ctx.toast('Kopiert', 'Der Code liegt in der Zwischenablage.', '📋'), () => {});
        },
      }, '📋 Code kopieren');
      karte.append(
        h('div', { class: 'qr-kopf' }, global.Avatar.avatar(p, '3.4rem'), h('strong', {}, p.name), h('span', { class: 'qr-punkte' }, '👣 ' + F(p.schritte) + ' · 🪙 ' + p.muenzen)),
        bild,
        h('p', { class: 'aktionen' }, kopie),
        h('details', { class: 'woerterhilfe' }, h('summary', {}, 'Code als Text (falls das Scannen nicht klappt)'), h('textarea', { class: 'code-text', readonly: true, rows: '5', onfocus: (ev) => ev.target.select() }, code)));
    }).catch((e) => {
      karte.innerHTML = '';
      karte.appendChild(h('p', { class: 'meldung fast' }, 'Der Code konnte nicht erstellt werden. ' + (e && e.message ? e.message : '')));
    });
    return box;
  }

  /* ---------- Bildschirm: Klassenübersicht (Lehrkraft) ---------- */
  function schirmKlasse(ctx) {
    Klasse.laden();
    const box = h('div', { class: 'seite breit' });
    let ansicht = 'uebersicht';
    let sortierung = { feld: 'n', richtung: 1 };
    let auswahl = null;
    let kamera = null; // Aufräumfunktion
    const protokoll = [];
    const kopf = h('div', {});
    const scanBox = h('div', { class: 'karte scan-karte' });
    const inhalt = h('div', {});
    box.append(
      h('a', { class: 'zurueck', href: '#/info' }, '◀ Für Erwachsene'),
      h('h1', {}, 'Klassenübersicht'),
      kopf, scanBox, inhalt);

    /* --- Stände einsammeln --- */
    let beendet = false;
    const protokollListe = h('ul', { class: 'scan-liste' });
    function zeichneProtokoll() {
      protokollListe.innerHTML = '';
      protokoll.slice(0, 5).forEach((x) => protokollListe.appendChild(h('li', {}, '✓ ' + x.n + (x.neu ? ' (neu)' : ' (aktualisiert)') + ' · ' + new Date(x.zeit).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }))));
    }
    function meldeImport(k) {
      protokoll.unshift({ n: k.n, neu: k.neu, zeit: Date.now() });
      ctx.ton('gut');
      zeichne();
      zeichneProtokoll();
    }

    function startKamera(video, status) {
      if (!global.navigator.mediaDevices || !global.navigator.mediaDevices.getUserMedia) {
        status.textContent = 'Dieses Gerät erlaubt hier keine Kamera. Nutze „Code einfügen“.';
        return;
      }
      status.textContent = 'Kamera wird gestartet …';
      Promise.all([braucheQrLesen(), braucheKompression(), global.navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false })]).then(async ([, , strom]) => {
        if (beendet) { strom.getTracks().forEach((t) => t.stop()); return; }
        video.srcObject = strom;
        video.setAttribute('playsinline', '');
        video.muted = true;
        await video.play();
        status.textContent = 'Halte die Kamera auf den QR-Code eines Kindes.';
        const leinwand = document.createElement('canvas');
        const g = leinwand.getContext('2d', { willReadFrequently: true });
        let letzter = '';
        let seit = 0;
        const takt = global.setInterval(() => {
          if (video.readyState < 2 || !video.videoWidth) return;
          const skal = Math.min(1, 1100 / Math.max(video.videoWidth, video.videoHeight));
          leinwand.width = Math.round(video.videoWidth * skal);
          leinwand.height = Math.round(video.videoHeight * skal);
          g.drawImage(video, 0, 0, leinwand.width, leinwand.height);
          const bild = g.getImageData(0, 0, leinwand.width, leinwand.height);
          const treffer = global.jsQR(bild.data, bild.width, bild.height, { inversionAttempts: 'dontInvert' });
          if (!treffer || !treffer.data) return;
          if (treffer.data === letzter && Date.now() - seit < 5000) return;
          letzter = treffer.data;
          seit = Date.now();
          Klasse.importiere(treffer.data).then((k) => { status.textContent = '✓ ' + k.n + (k.neu ? ' ist neu dabei.' : ' wurde aktualisiert.') + ' Nächstes Kind scannen …'; meldeImport(k); }, (e) => { status.textContent = e.message; });
        }, 200);
        kamera = () => { global.clearInterval(takt); strom.getTracks().forEach((t) => t.stop()); video.srcObject = null; kamera = null; };
      }).catch((e) => {
        status.textContent = 'Die Kamera konnte nicht gestartet werden (' + (e && e.name ? e.name : 'Fehler') + '). Erlaube den Zugriff in den Einstellungen oder nutze „Code einfügen“.';
      });
    }

    function baueScan() {
      const status = h('p', { class: 'scan-status', role: 'status', 'aria-live': 'polite' }, 'Jedes Kind öffnet „Meinen Stand zeigen“ im Forscherpass. Du scannst den Code.');
      const video = h('video', { class: 'scan-video', hidden: true, 'aria-label': 'Kamerabild' });
      const feld = h('textarea', { class: 'code-text', rows: '3', placeholder: 'Code hier einfügen (beginnt mit ZE1.)', 'aria-label': 'Code einfügen' });
      scanBox.append(
        h('h2', {}, 'Stände einsammeln'),
        h('div', { class: 'aktionen' },
          h('button', { class: 'knopf', 'data-aktion': 'scannen', onclick: (ev) => { ev.currentTarget.hidden = true; video.hidden = false; startKamera(video, status); } }, '📷 Kamera starten')),
        video, status,
        h('details', { class: 'woerterhilfe' }, h('summary', {}, 'Code einfügen statt scannen'), feld,
          h('p', {}, h('button', {
            class: 'knopf hell klein', 'data-aktion': 'einfuegen',
            onclick: () => Klasse.importiere(feld.value).then((k) => { feld.value = ''; status.textContent = '✓ ' + k.n + (k.neu ? ' ist neu dabei.' : ' wurde aktualisiert.'); meldeImport(k); }, (e) => { status.textContent = e.message; }),
          }, 'Übernehmen'))),
        protokollListe);
    }
    ctx.aufraeumen(() => { beendet = true; if (kamera) kamera(); });

    /* --- Auswertung --- */
    function sortiert(liste) {
      const f = sortierung.feld;
      const wert = { n: (k) => k.n.toLowerCase(), s: (k) => k.s, m: (k) => k.m, st: sterneGesamt, ab: abzeichenZahl, q: (k) => (quote(k) === null ? -1 : quote(k)), ts: (k) => k.empfangen || 0 };
      return liste.slice().sort((a, b) => {
        const x = wert[f](a);
        const y = wert[f](b);
        return (x < y ? -1 : x > y ? 1 : 0) * sortierung.richtung;
      });
    }
    const kopfZelle = (feld, text) => h('th', { scope: 'col', 'aria-sort': sortierung.feld === feld ? (sortierung.richtung > 0 ? 'ascending' : 'descending') : 'none' },
      h('button', { class: 'sortieren', onclick: () => { sortierung = { feld, richtung: sortierung.feld === feld ? -sortierung.richtung : (feld === 'n' ? 1 : -1) }; zeichne(); } }, text + (sortierung.feld === feld ? (sortierung.richtung > 0 ? ' ▲' : ' ▼') : '')));

    function tabUebersicht(liste) {
      const maxS = Math.max(1, ...liste.map((k) => k.s));
      return h('div', { class: 'tabellen-scroll' }, h('table', { class: 'klasse-tabelle' },
        h('thead', {}, h('tr', {}, kopfZelle('n', 'Kind'), kopfZelle('s', '👣 Schritte'), kopfZelle('m', '🪙 Münzen'), kopfZelle('st', '★ Sterne'), kopfZelle('ab', '🏅 Abzeichen'), kopfZelle('q', 'Sofort richtig'), kopfZelle('ts', 'Stand vom'))),
        h('tbody', {}, sortiert(liste).map((k) => {
          const q = quote(k);
          return h('tr', { class: 'klick', tabindex: '0', onclick: () => { auswahl = k.i; zeichne(); global.scrollTo(0, 0); }, onkeydown: (ev) => { if (ev.key === 'Enter') { auswahl = k.i; zeichne(); } } },
            h('th', { scope: 'row' }, h('span', { class: 'kind-zelle' }, kindAvatar(k), h('strong', {}, k.n))),
            h('td', {}, h('span', { class: 'balken' }, h('i', { style: 'width:' + Math.round((k.s / maxS) * 100) + '%' })), F(k.s)),
            h('td', {}, F(k.m)),
            h('td', {}, sterneGesamt(k) + ' / ' + UEB.length * 3),
            h('td', {}, abzeichenZahl(k) + ' / ' + K.ABZEICHEN.length),
            h('td', {}, h('span', { class: 'quote ' + klasseFuer(q) }, prozent(q))),
            h('td', {}, zeitText(k.empfangen)));
        }))));
    }

    function tabRaster(liste) {
      const kopfInseln = K.INSELN.map((insel) => h('th', { colspan: String(insel.uebungen.length), class: 'insel-kopf-zelle', style: '--farbe:' + insel.farbe, scope: 'colgroup' }, insel.bild + ' ' + insel.name));
      const kopfUeb = K.INSELN.flatMap((insel) => insel.uebungen.map((id) => h('th', { scope: 'col', class: 'ueb-kopf', title: K.UEBUNGEN[id].titel }, h('span', { 'aria-hidden': 'true' }, K.UEBUNGEN[id].bild), h('span', { class: 'nur-lesen' }, K.UEBUNGEN[id].titel))));
      return h('div', {},
        h('p', { class: 'hinweis' }, 'Zahl = Anteil der Aufgaben, die im ersten Versuch richtig waren. Grün ab 75 %, gelb ab 50 %, rot darunter. Ein Punkt (·) bedeutet: noch nicht geübt. Tippe auf ein Kind für Einzelheiten.'),
        h('div', { class: 'tabellen-scroll raster-scroll' }, h('table', { class: 'raster' },
          h('thead', {}, h('tr', {}, h('th', { rowspan: '2', scope: 'col' }, 'Kind'), kopfInseln), h('tr', {}, kopfUeb)),
          h('tbody', {}, sortiert(liste).map((k) => h('tr', {},
            h('th', { scope: 'row' }, h('button', { class: 'sortieren', onclick: () => { auswahl = k.i; zeichne(); global.scrollTo(0, 0); } }, h('span', { class: 'kind-zelle' }, kindAvatar(k, '2rem'), h('strong', {}, k.n)))),
            K.INSELN.flatMap((insel) => insel.uebungen.map((id) => {
              const a = k.sx[id];
              const n = a ? a[0] + a[1] + a[2] : 0;
              const q = n ? a[0] / n : null;
              return h('td', { class: 'zelle ' + klasseFuer(q), title: K.UEBUNGEN[id].titel + ': ' + (n ? a[0] + ' sofort, ' + a[1] + ' im 2. Versuch, ' + a[2] + ' falsch' : 'noch nicht geübt') }, q === null ? '·' : String(Math.round(q * 100)));
            }))))))));
    }

    function tabFehler(liste) {
      const proUeb = UEB.map((id) => {
        let r = 0;
        let z = 0;
        let f = 0;
        const kinder = [];
        liste.forEach((k) => { const a = k.sx[id]; if (a) { r += a[0]; z += a[1]; f += a[2]; if (a[2] > 0) kinder.push(k.n + ' (' + a[2] + ')'); } });
        return { id, r, z, f, n: r + z + f, kinder };
      }).filter((x) => x.n > 0).map((x) => Object.assign(x, { q: x.f / x.n })).sort((a, b) => b.q - a.q || b.f - a.f);
      return h('div', {},
        h('h2', {}, 'Wo gibt es die meisten Fehler?'),
        proUeb.length ? h('div', { class: 'tabellen-scroll' }, h('table', { class: 'klasse-tabelle' },
          h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Übung'), h('th', { scope: 'col' }, 'Aufgaben'), h('th', { scope: 'col' }, 'Falsch'), h('th', { scope: 'col' }, 'Betroffene Kinder'))),
          h('tbody', {}, proUeb.map((x) => h('tr', {},
            h('th', { scope: 'row' }, K.UEBUNGEN[x.id].bild + ' ' + K.UEBUNGEN[x.id].titel),
            h('td', {}, String(x.n)),
            h('td', {}, h('span', { class: 'quote ' + (x.q >= 0.4 ? 'schwach' : x.q >= 0.2 ? 'mittel' : 'gut') }, Math.round(x.q * 100) + ' %')),
            h('td', {}, x.kinder.join(', ') || '–')))))) : h('p', {}, 'Noch keine Daten.'),
        h('h2', {}, 'Letzte Fehler der Kinder'),
        h('div', { class: 'fehler-karten' }, sortiert(liste).filter((k) => k.fe.length).map((k) => h('div', { class: 'karte' },
          h('h3', {}, h('span', { class: 'kind-zelle' }, kindAvatar(k, '2rem'), k.n)), fehlerListe(k.fe.slice(0, 4))))),
        liste.some((k) => k.fe.length) ? null : h('p', {}, 'Keine Fehler gespeichert.'));
    }

    function fehlerListe(fe) {
      return h('ul', { class: 'fehler-liste' }, fe.map((f) => h('li', {},
        h('strong', {}, (K.UEBUNGEN[f.u] ? K.UEBUNGEN[f.u].titel : 'Aufgabe') + ': '), f.f,
        f.a ? h('span', { class: 'fehler-antwort' }, ' Antwort: ' + f.a) : null,
        f.l ? h('span', { class: 'fehler-loesung' }, ' Lösung: ' + f.l) : null,
        f.d ? h('span', { class: 'fehler-datum' }, ' (' + f.d.split('-').reverse().join('.') + ')') : null)));
    }

    function detail(k) {
      const q = quote(k);
      const s = summe(k);
      return h('div', {},
        h('p', {}, h('button', { class: 'knopf hell klein', onclick: () => { auswahl = null; zeichne(); } }, '◀ Alle Kinder')),
        h('div', { class: 'karte detail-kopf' }, kindAvatar(k, '5rem'),
          h('div', {}, h('h2', {}, k.n),
            h('p', {}, '👣 ' + F(k.s) + ' Schritte · 🪙 ' + k.mk + ' Münzen (gesamt verdient: ' + k.m + ') · ★ ' + sterneGesamt(k) + ' von ' + UEB.length * 3 + ' Sternen · 🏅 ' + abzeichenZahl(k) + ' Abzeichen'),
            h('p', {}, 'Richtig gelöst: ' + F(k.r) + ' (davon sofort: ' + s[0] + ', im zweiten Versuch: ' + s[1] + ') · Falsch: ' + s[2] + ' · Sofort richtig: ' + prozent(q) + ' · Übungstage: ' + k.tg + ' · Beste Serie: ' + k.se),
            h('p', { class: 'hinweis' }, 'Stand vom ' + zeitText(k.empfangen)))),
        K.INSELN.map((insel) => h('div', { class: 'karte', style: '--farbe:' + insel.farbe },
          h('h3', {}, insel.bild + ' ' + insel.name),
          h('div', { class: 'tabellen-scroll' }, h('table', { class: 'klasse-tabelle' },
            h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Übung'), h('th', { scope: 'col' }, 'Sterne (leicht / mittel / schwer)'), h('th', { scope: 'col' }, 'Sofort richtig'), h('th', { scope: 'col' }, '2. Versuch'), h('th', { scope: 'col' }, 'Falsch'))),
            h('tbody', {}, insel.uebungen.map((id) => {
              const a = k.sx[id] || [0, 0, 0];
              const n = a[0] + a[1] + a[2];
              const st = (k.st[id] || '000').split('').map(Number);
              return h('tr', {},
                h('th', { scope: 'row' }, K.UEBUNGEN[id].bild + ' ' + K.UEBUNGEN[id].titel),
                h('td', {}, st.map((x) => '★'.repeat(x) + '☆'.repeat(3 - x)).join('  ·  ')),
                h('td', {}, h('span', { class: 'quote ' + klasseFuer(n ? a[0] / n : null) }, n ? a[0] + ' (' + Math.round((a[0] / n) * 100) + ' %)' : '–')),
                h('td', {}, String(a[1])), h('td', {}, String(a[2])));
            })))))),
        h('div', { class: 'karte' }, h('h3', {}, 'Letzte Fehler'), k.fe.length ? fehlerListe(k.fe) : h('p', {}, 'Keine Fehler gespeichert.')),
        h('div', { class: 'karte' }, h('h3', {}, 'Abzeichen'), h('div', { class: 'abzeichen-reihe' }, K.ABZEICHEN.map((a, i) => h('span', { class: 'medaille klein' + (k.ab[i] === '1' ? '' : ' offen'), title: a.name + (k.ab[i] === '1' ? '' : ' (noch offen)') }, a.bild)))),
        h('p', {}, h('button', {
          class: 'knopf hell klein gefahr-text', 'data-aktion': 'entfernen',
          onclick: (ev) => {
            const knopf = ev.currentTarget;
            if (knopf.dataset.sicher) { Klasse.entferne(k.i); auswahl = null; zeichne(); return; }
            knopf.dataset.sicher = '1';
            knopf.textContent = 'Wirklich entfernen? Nochmal tippen.';
          },
        }, 'Dieses Kind aus der Übersicht entfernen')));
    }

    function csv(liste) {
      const spalten = ['Name', 'Schritte', 'Münzen gesamt', 'Sterne', 'Abzeichen', 'Richtig', 'Sofort richtig', '2. Versuch', 'Falsch', 'Übungstage', 'Stand vom'].concat(UEB.map((id) => K.UEBUNGEN[id].titel + ' (% sofort richtig)'));
      const zelle = (x) => '"' + String(x).replace(/"/g, '""') + '"';
      const zeilen = sortiert(liste).map((k) => {
        const s = summe(k);
        return [k.n, k.s, k.m, sterneGesamt(k), abzeichenZahl(k), k.r, s[0], s[1], s[2], k.tg, zeitText(k.empfangen)].concat(UEB.map((id) => { const a = k.sx[id]; const n = a ? a[0] + a[1] + a[2] : 0; return n ? Math.round((a[0] / n) * 100) : ''; })).map(zelle).join(';');
      });
      return [spalten.map(zelle).join(';')].concat(zeilen).join('\n');
    }

    function zeichne() {
      const liste = Klasse.liste();
      kopf.innerHTML = '';
      inhalt.innerHTML = '';
      if (!liste.length) {
        kopf.appendChild(h('p', { class: 'karte' }, 'Noch kein Kind in der Übersicht. Scanne unten die Codes deiner Kinder. Diese Seite zeigt nur Daten, die du auf diesem Gerät selbst gescannt hast.'));
        return;
      }
      const gesamt = liste.reduce((s, k) => s + k.s, 0);
      const mitQuote = liste.map(quote).filter((q) => q !== null);
      kopf.appendChild(h('dl', { class: 'werte' },
        h('div', {}, h('dt', {}, '👧 Kinder'), h('dd', {}, String(liste.length))),
        h('div', {}, h('dt', {}, '👣 Ø Schritte'), h('dd', {}, F(Math.round(gesamt / liste.length)))),
        h('div', {}, h('dt', {}, '✔ Ø sofort richtig'), h('dd', {}, prozent(mitQuote.length ? mitQuote.reduce((a, b) => a + b, 0) / mitQuote.length : null))),
        h('div', {}, h('dt', {}, '🏅 Abzeichen'), h('dd', {}, String(liste.reduce((s, k) => s + abzeichenZahl(k), 0))))));
      if (auswahl && Klasse.daten.kinder[auswahl]) { inhalt.appendChild(detail(Klasse.daten.kinder[auswahl])); return; }
      auswahl = null;
      const reiter = [['uebersicht', 'Übersicht'], ['raster', 'Raster: Wer kann was?'], ['fehler', 'Fehler']];
      inhalt.appendChild(h('div', { class: 'kat-leiste', role: 'tablist' }, reiter.map(([id, name]) => h('button', {
        class: 'kat' + (ansicht === id ? ' gewaehlt' : ''), role: 'tab', 'aria-selected': String(ansicht === id), 'data-ansicht': id, onclick: () => { ansicht = id; zeichne(); },
      }, name))));
      inhalt.appendChild(ansicht === 'raster' ? tabRaster(liste) : ansicht === 'fehler' ? tabFehler(liste) : tabUebersicht(liste));
      const ausgabe = h('textarea', { class: 'code-text', rows: '6', readonly: true, hidden: true, 'aria-label': 'Tabelle zum Kopieren' });
      inhalt.appendChild(h('div', { class: 'aktionen unten' },
        h('button', {
          class: 'knopf hell', 'data-aktion': 'csv',
          onclick: () => {
            const t = csv(liste);
            if (global.navigator.clipboard && global.navigator.clipboard.writeText) global.navigator.clipboard.writeText(t).then(() => ctx.toast('Kopiert', 'Die Tabelle kann in Excel, Numbers oder Pages eingefügt werden.', '📋'), () => { ausgabe.value = t; ausgabe.hidden = false; });
            else { ausgabe.value = t; ausgabe.hidden = false; }
          },
        }, '📋 Tabelle kopieren'),
        h('button', {
          class: 'knopf hell gefahr-text', 'data-aktion': 'alle-loeschen',
          onclick: (ev) => {
            const knopf = ev.currentTarget;
            if (knopf.dataset.sicher) { Klasse.leere(); auswahl = null; zeichne(); return; }
            knopf.dataset.sicher = '1';
            knopf.textContent = 'Wirklich alle löschen? Nochmal tippen.';
          },
        }, 'Übersicht leeren')), ausgabe);
    }

    zeichne();
    baueScan();
    return box;
  }

  global.Klasse = { Klasse, stand, erzeugeCode, lese, qrBild, schirmStand, schirmKlasse, quote, summe };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.Klasse;
})(typeof window !== 'undefined' ? window : globalThis);
