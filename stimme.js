/* Natürliche Stimme: Zahlen und Aufgabentexte werden aus vorab erzeugten Sprach-Clips zusammengesetzt.
 * Die Clips liegen gebündelt im Ordner „stimme“ (index.json + mp3-Dateien).
 * Fehlt etwas (Datei, Satz, Internet), liest die Stimme des Geräts vor – dann ändert sich der Klang, nicht die App. */
(function (global) {
  'use strict';
  const ZAHL = /\d+(?:[    ]\d{3})*/g;
  const MAX_ZAHL = 100000;

  const norm = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();

  /** Zeichen und Abkürzungen so umschreiben, wie man sie spricht. */
  function sprechbar(roh) {
    return String(roh)
      .replace(/[­​]/g, '')
      .replace(/−/g, ' minus ')
      .replace(/\+/g, ' plus ')
      .replace(/</g, ' kleiner als ')
      .replace(/>/g, ' größer als ')
      .replace(/=/g, ' gleich ')
      .replace(/\bHT\b/g, 'Hunderttausender')
      .replace(/\bZT\b/g, 'Zehntausender')
      .replace(/\bT\b/g, 'Tausender')
      .replace(/\bH\b/g, 'Hunderter')
      .replace(/\bZ\b/g, 'Zehner')
      .replace(/\bE\b/g, 'Einer')
      .replace(/[„“”"]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /** Text in Zahlen und Sätze zerlegen: [{ zahl, ein }, { satz }, …] */
  function zerlege(roh) {
    const text = sprechbar(roh);
    const stuecke = [];
    let pos = 0;
    let m;
    ZAHL.lastIndex = 0;
    while ((m = ZAHL.exec(text))) {
      stuecke.push({ t: text.slice(pos, m.index) });
      stuecke.push({ z: Number(m[0].replace(/\D/g, '')) });
      pos = m.index + m[0].length;
    }
    stuecke.push({ t: text.slice(pos) });
    const teile = [];
    stuecke.forEach((s, i) => {
      if (s.z !== undefined) {
        const nach = (stuecke[i + 1] && stuecke[i + 1].t) || '';
        teile.push({ zahl: s.z, ein: s.z === 1 && /^\s+[A-ZÄÖÜ]/.test(nach) });
      } else {
        (s.t.match(/[^.!?:;]+[.!?:;]*/g) || []).forEach((p) => {
          const satz = p.trim();
          if (/[a-zäöüß]/i.test(satz)) teile.push({ satz });
        });
      }
    });
    return teile;
  }

  /* ---------- Clips finden ---------- */
  let index = null;

  const clip = (schluessel, langsam) => (langsam && index.l && index.l[schluessel]) || index.n[schluessel];

  function zahlClips(n, langsam) {
    if (n === 0) return [clip('R0', langsam)];
    if (n >= MAX_ZAHL) return n === MAX_ZAHL ? [clip('T100', langsam)] : null;
    const t = Math.floor(n / 1000);
    const r = n % 1000;
    const clips = [];
    if (t) clips.push(clip('T' + t, langsam));
    if (r) clips.push(clip('R' + r, langsam));
    return clips.every(Boolean) ? clips : null;
  }

  /** Liste der Clips oder null, wenn etwas fehlt. */
  function plane(text, langsam) {
    if (!index) return null;
    const plan = [];
    for (const teil of zerlege(text)) {
      if (teil.zahl !== undefined) {
        const clips = teil.ein ? [clip('E1', langsam)] : zahlClips(teil.zahl, langsam);
        if (!clips || !clips.every(Boolean)) return null;
        clips.forEach((c, i) => plan.push({ c, luecke: i === 0 && clips.length > 1 ? 0.03 : 0.12 }));
      } else {
        const c = index.s[norm(teil.satz)];
        if (!c) return null;
        plan.push({ c, luecke: 0.32 });
      }
    }
    return plan.length ? plan : null;
  }

  /* ---------- Abspielen ---------- */
  let ctx = null;
  let aktuell = 0;
  let quellen = [];
  const geladen = new Map();
  const reihenfolge = [];

  function kontext() {
    if (ctx) return ctx;
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; }
    return ctx;
  }

  // iPad/iPhone: Ein stummer Medien-Ton sorgt dafür, dass die Stimme auch bei Stummschaltung zu hören ist.
  let entstummt = false;
  function entstumme() {
    if (entstummt) return;
    entstummt = true;
    try {
      // 0,2 s Stille als WAV selbst bauen (8 kHz, mono, 8 Bit)
      const n = 1600;
      const bytes = new Uint8Array(44 + n);
      const dv = new DataView(bytes.buffer);
      const txt = (o, t) => { for (let i = 0; i < t.length; i++) bytes[o + i] = t.charCodeAt(i); };
      txt(0, 'RIFF'); dv.setUint32(4, 36 + n, true); txt(8, 'WAVE'); txt(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
      dv.setUint16(22, 1, true); dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true);
      txt(36, 'data'); dv.setUint32(40, n, true);
      bytes.fill(128, 44);
      const a = new global.Audio(global.URL.createObjectURL(new global.Blob([bytes], { type: 'audio/wav' })));
      a.setAttribute('playsinline', '');
      a.loop = true;
      a.volume = 0.01;
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) { /* egal */ }
  }

  function lade(datei) {
    if (geladen.has(datei)) return geladen.get(datei);
    const url = index.dateien[datei];
    const p = global.fetch(url)
      .then((r) => { if (!r.ok) throw new Error('Datei fehlt'); return r.arrayBuffer(); })
      .then((b) => new Promise((ok, fehl) => { const r = ctx.decodeAudioData(b, ok, fehl); if (r && r.then) r.then(ok, fehl); }));
    geladen.set(datei, p);
    reihenfolge.push(datei);
    p.catch(() => { geladen.delete(datei); });
    // Speicher schonen: nur die letzten Dateien im Arbeitsspeicher halten
    while (reihenfolge.length > 3) geladen.delete(reihenfolge.shift());
    return p;
  }

  function stopp() {
    aktuell += 1;
    quellen.forEach((q) => { try { q.stop(); } catch (e) { /* schon fertig */ } });
    quellen = [];
  }

  /**
   * Spricht den Text. Gibt true zurück, wenn die natürliche Stimme zuständig ist.
   * bei Fehler: reserve() liest mit der Gerätestimme vor.
   */
  function sprich(text, tempo, reserve) {
    if (!index || !kontext()) return false;
    const langsam = tempo !== undefined && tempo < 0.7;
    const plan = plane(text, langsam);
    if (!plan) return false;
    stopp();
    const nr = aktuell;
    entstumme();
    try { if (ctx.state === 'suspended') ctx.resume(); } catch (e) { /* egal */ }
    Promise.all(plan.map((p) => lade(p.c[0]))).then((puffer) => {
      if (nr !== aktuell) return;
      let t = ctx.currentTime + 0.06;
      plan.forEach((p, i) => {
        const q = ctx.createBufferSource();
        q.buffer = puffer[i];
        q.connect(ctx.destination);
        q.start(t, p.c[1], p.c[2]);
        quellen.push(q);
        t += p.c[2] + p.luecke;
      });
    }).catch(() => { if (nr === aktuell && reserve) reserve(); });
    return true;
  }

  function starte(basis) {
    if (!global.fetch) return;
    const b = basis || 'stimme/';
    global.fetch(b + 'index.json').then((r) => (r.ok ? r.json() : null)).then((j) => {
      if (j && j.n && j.s) {
        Object.keys(j.dateien).forEach((k) => { j.dateien[k] = b + j.dateien[k]; });
        index = j;
      }
    }).catch(() => { /* ohne Clips geht es mit der Gerätestimme */ });
  }

  const Stimme = { zerlege, sprechbar, norm, plane, sprich, stopp, starte, MAX_ZAHL, setzeIndex: (i) => { index = i; }, bereit: () => !!index };
  global.Stimme = Stimme;
  if (typeof module !== 'undefined' && module.exports) module.exports = Stimme;
})(typeof window !== 'undefined' ? window : globalThis);
