// fo-audit-tour — giro grafico di TUTTE le schermate (admin, lavoratore, editor, viewer) a 360 · 390 · 768 · 1280 px.
// Per ogni schermata: foto a pagina intera e misure (scorrimento laterale, scritte < 12,5px fuori dalle tabelle,
// comandi più bassi di 32px fuori dalle tabelle, elementi che escono dallo schermo, testo tagliato, errori di pagina).
// SOLO DATI INVENTATI. Uso: node collaudo/fo-audit-tour.cjs  (LARG=390,1280 per ridurre)
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const fs = require('fs');
const LARG = (process.env.LARG || '360,390,768,1280').split(',').map(Number);
const DIR = H.OUT + '/tour'; try { fs.mkdirSync(DIR, { recursive: true }); } catch (e) {}

async function misura(p) {
  return p.evaluate(() => {
    const iw = innerWidth, out = { piccole: [], bassi: [], fuori: [], tagliati: [] };
    const inTab = el => el.closest('table, .tbl-wrap, .revtag, script, style');
    const vis = el => { const st = getComputedStyle(el); if (st.display === 'none' || st.visibility === 'hidden') return null; const r = el.getBoundingClientRect(); return (r.width && r.height) ? r : null; };
    const scorre = el => { for (let x = el.parentElement; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if (o === 'auto' || o === 'scroll') return true; } return false; };
    document.querySelectorAll('#app-main *, #app-login *, body > div *').forEach(el => {
      if (inTab(el)) return; const r = vis(el); if (!r) return; const st = getComputedStyle(el);
      const txt = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').trim();
      if (txt && parseFloat(st.fontSize) < 12.5) out.piccole.push(st.fontSize + ':' + txt.slice(0, 28));
      if (/^(BUTTON|SELECT|INPUT)$/.test(el.tagName) && el.type !== 'hidden' && el.type !== 'checkbox' && el.type !== 'radio' && r.height < 32) out.bassi.push(Math.round(r.height) + ':' + (el.textContent || el.value || el.placeholder || el.tagName).trim().slice(0, 24));
      if (r.right > iw + 1 && !scorre(el)) out.fuori.push(Math.round(r.right) + ':' + el.tagName + ':' + (txt || el.className).slice(0, 24));
      if (txt && (st.overflow === 'hidden' || st.overflowX === 'hidden' || st.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 2) out.tagliati.push(txt.slice(0, 30));
    });
    out.sw = document.documentElement.scrollWidth; out.iw = iw; out.h = document.documentElement.scrollHeight;
    const u = a => [...new Set(a)];
    out.piccole = u(out.piccole); out.bassi = u(out.bassi); out.fuori = u(out.fuori); out.tagliati = u(out.tagliati);
    return out;
  });
}

(async () => {
  const browser = await H.chromium.launch();
  const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
  const W1 = H.u('WRK00001', 'rossi.prova@esempio.it', 'worker', 'ROSSI', 'MARIO');
  const W2 = H.u('WRK00002', 'nuova.prova@esempio.it', 'worker', 'NUOVI', 'NINA');
  const ED = H.u('EDT00001', 'editor.prova@esempio.it', 'editor', 'EDITORI', 'ELIO', { viewableWorkers: ['WRK00001'] });
  const VW = H.u('VWR00001', 'viewer.prova@esempio.it', 'viewer', 'GUARDI', 'GINA', { viewableWorkers: ['WRK00001'], canViewLight: true, viewableLightEditors: ['EDT00001'] });
  const giorni = {
    2: { t1f: '09:00', t1t: '13:00', t2f: '14:00', t2t: '16:30' }, 3: { t1f: '08:30', t1t: '12:30', iF: '16:00', iT: '17:00', mot: 'Riunione di équipe' },
    4: { absence: 'FERIE' }, 5: { t1f: '09:00', t1t: '12:00', perm: 1 }, 6: { t1f: '09:00', t1t: '13:00', spole: 1 },
    9: { t1f: '09:00', t1t: '13:00' }, 10: { absence: 'MALATTIA' }, 11: { t1f: '0900', t1t: '1330' }, 12: { t1f: '9', t1t: '12' }
  };
  const docs = Object.assign({},
    H.ts('WRK00001', 2026, 11, 0, giorni, { workerName: 'ROSSI MARIO' }),
    H.ts('WRK00001', 2026, 11, 1, { 4: { absence: 'FERIE' }, 10: { absence: 'MALATTIA' }, 3: { t1f: '14:00', t1t: '15:30' } }, { workerName: 'ROSSI MARIO', mansione: 'Insegnante/Istruttore', sede: 'Casa di quartiere', dettagli: 'PIAZZA FINTA 2', alunno: '' }),
    H.ts('WRK00001', 2026, 10, 0, { 5: { t1f: '09:00', t1t: '13:00' } }, { workerName: 'ROSSI MARIO' }),
    { 'svccaps/WRK00001__0': { workerUid: 'WRK00001', serviceIdx: 0, maxHours: 100, periodType: 'civile', periodYear: 2026 },
      'residui/WRK00001': { tetto: 400, usate: 12, restano: 388, periodo: 'civile', anno: 2026 },
      'lightsheets/LGT00001': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'LUCE LINA', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'MUSICA', comune: 'PROVOPOLI', sede: 'VIA LUCE 3', hours: { 2026: { 2: 3, 3: 4.5 } }, skip: {} } });
  const utenti = [ADM, W1, W2, ED, VW];
  const tutti = [];
  for (const L of LARG) {
    const t = await H.apri(browser, H.seme('tour-' + L, utenti, docs), { viewport: { width: L, height: L < 800 ? 780 : 900 } });
    const p = t.page;
    await p.clock.setFixedTime(new Date('2026-11-20T10:00:00')).catch(() => {});
    const foto = async (ruolo, nome) => {
      await p.waitForTimeout(700);
      const m = await misura(p); const f = DIR + '/' + ruolo + '-' + nome + '-' + L + '.png';
      await p.screenshot({ path: f, fullPage: true });
      const ok = m.sw <= m.iw && m.piccole.length === 0 && m.fuori.length === 0;
      c('T-' + L + '-' + ruolo + '-' + nome, ruolo + ' «' + nome + '» a ' + L + 'px', 'niente scorrimento laterale, niente fuori schermo, 0 scritte < 12,5px',
        'sw=' + m.sw + '/' + m.iw + ' h=' + m.h + ' piccole=' + m.piccole.length + ' bassi=' + m.bassi.length + ' fuori=' + m.fuori.length + ' tagliati=' + m.tagliati.length, ok ? true : 'PARZIALE');
      tutti.push({ L, ruolo, nome, m });
    };
    await p.waitForSelector('#app-login:not(.hide)');
    await foto('login', 'accesso');
    // ---- lavoratore
    await H.entra(t, W1.auth.email); await p.waitForTimeout(800);
    const vw = [['home', () => { ws.view = 'home'; return renderWorker(); }],
      ['configura', () => { ws.addingService = true; ws.view = 'servizi'; return renderWorker(); }],
      ['servizi', () => { ws.addingService = false; ws.view = 'riepilogo'; return renderWorker(); }],
      ['foglio', () => { ws.year = 2026; ws.month = 11; ws.si = 0; ws.view = 'foglio'; return renderWorker(); }],
      ['unico', () => { ws.year = 2026; ws.month = 11; ws.view = 'unico'; ws.fuExtra = {}; return renderWorker(); }]];
    for (const [n, fn] of vw) { await p.evaluate(fn); await foto('lavoratore', n); }
    await p.evaluate(() => auth.signOut()); await p.waitForTimeout(600);
    // ---- lavoratore nuovo (niente servizi)
    await H.entra(t, W2.auth.email); await p.waitForTimeout(800);
    await foto('nuovo', 'home');
    await p.evaluate(() => { ws.view = 'riepilogo'; return renderWorker(); }); await foto('nuovo', 'servizi-vuoti');
    await p.evaluate(() => auth.signOut()); await p.waitForTimeout(600);
    // ---- editor
    await H.entra(t, ED.auth.email); await p.waitForTimeout(800);
    await foto('editor', 'home');
    await p.evaluate(() => { ws.view = 'light'; return renderWorker(); }); await foto('editor', 'light');
    await p.evaluate(() => { ls.addOpen = true; ls.editId = null; return renderLightEditor(); }); await foto('editor', 'light-nuovo');
    await p.evaluate(() => renderEditorVisualizza()).catch(() => {}); await foto('editor', 'visualizza');
    await p.evaluate(() => auth.signOut()); await p.waitForTimeout(600);
    // ---- viewer
    await H.entra(t, VW.auth.email); await p.waitForTimeout(1200);
    await foto('viewer', 'vista');
    await p.evaluate(() => auth.signOut()); await p.waitForTimeout(600);
    // ---- admin
    await H.entra(t, H.ADMIN); await p.waitForTimeout(800);
    const va = [['operatori', () => { as.view = 'list'; return renderAdmin(); }],
      ['scheda-mese', () => { as.view = 'worker'; as.uid = 'WRK00001'; as.name = 'ROSSI MARIO'; as.subTab = 'mese'; as.year = 2026; as.month = 11; return renderAdmin(); }],
      ['scheda-servizio', () => { as.subTab = 'servizio'; return renderAdmin(); }],
      ['scheda-civile', () => { as.subTab = 'civile'; return renderAdmin(); }],
      ['scheda-scol', () => { as.subTab = 'scol'; return renderAdmin(); }],
      ['scheda-massi', () => { as.subTab = 'massi'; return renderAdmin(); }],
      ['quadro', () => { as.view = 'quadro'; as.year = 2026; return renderAdmin(); }],
      ['quadroSc', () => { as.view = 'quadroSc'; return renderAdmin(); }],
      ['insieme', () => { as.view = 'insieme'; return renderAdmin(); }],
      ['light', () => { as.view = 'light'; as.lightYear = 2026; return renderAdmin(); }],
      ['massimali', () => { as.view = 'massimali'; return renderAdmin(); }],
      ['viewer', () => { as.view = 'worker'; as.uid = 'VWR00001'; as.name = 'GUARDI GINA'; as.subTab = 'mese'; return renderAdmin(); }]];
    for (const [n, fn] of va) { await p.evaluate(fn).catch(e => t.errori.push('eval ' + n + ': ' + e.message)); await p.waitForTimeout(900); await foto('admin', n); }
    const e = await H.fine(t);
    c('T-' + L + '-err', 'errori di pagina a ' + L + 'px', '0', e.length + ' ' + e.join('|').slice(0, 300), e.length === 0);
  }
  fs.writeFileSync(DIR + '/misure.json', JSON.stringify(tutti, null, 1));
  await browser.close();
  H.riepilogo('fo-audit-tour');
})().catch(e => { console.error('ERRORE SCRIPT', e); process.exit(1); });
