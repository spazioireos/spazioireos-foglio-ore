// fo-rev23 — il 4 ottobre (San Francesco) è festivo solo dal 2026 (Christian, 29/11/2026). Confronto con la rev 22 in /fo22/. SOLO DATI INVENTATI.
const H = require('./fo-a00-comune.cjs');
const { c } = H;
(async () => {
  const browser = await H.chromium.launch();
  const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
  const prova = async (url) => {
    const t = await H.apri(browser, H.seme('r23' + Math.random(), [ADM], {}), url ? { url } : {});
    await t.page.waitForTimeout(1500);
    const r = await t.page.evaluate(() => ({ h25: isHoliday(2025, 10, 4), h26: isHoliday(2026, 10, 4), h27: isHoliday(2027, 10, 4), r25: isRed(2025, 10, 4),
      altre: [isHoliday(2025, 12, 7), isHoliday(2025, 11, 1), isHoliday(2026, 4, 6), isHoliday(2025, 10, 5)], rev: FO_REV }));
    r.err = t.errori ? t.errori.length : 0; await t.ctx.close(); return r;
  };
  const a = await prova(H.URL.replace('/fo/', '/fo22/'));
  c('Z00', 'rev 22 (confronto): 4/10/2025 festivo', 'true', a.h25, a.h25 === true);
  const b = await prova(null);
  c('Z01', 'Targhetta', H.REV + ' (letta dal file)', b.rev, b.rev === H.REV);   /* era scritta a mano «rev 23»: ora si legge da FO_REV */
  c('Z02', '4/10/2025 giorno normale (non festivo, non rosso: è sabato)', 'false · false', b.h25 + ' · ' + b.r25, b.h25 === false && b.r25 === false);
  c('Z03', '4/10/2026 e 4/10/2027 festivi', 'true · true', b.h26 + ' · ' + b.h27, b.h26 === true && b.h27 === true);
  c('Z04', 'Altre festività invariate (7/12, 1/11, Lunedì dell\'Angelo 2026, 5/10 no)', JSON.stringify(a.altre), JSON.stringify(b.altre), JSON.stringify(a.altre) === JSON.stringify(b.altre) && JSON.stringify(b.altre) === '[true,true,true,false]');
  c('Z05', 'Errori di pagina', '0', b.err, b.err === 0);
  await browser.close(); H.riepilogo('fo-rev23');
})();
