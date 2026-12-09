// اختبار المسار الكامل: من لمس الكرة الأولى حتى الرسالة الختامية
// التشغيل: npm test   (يستخدم Google Chrome المثبّت على الجهاز)
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const { start } = require('./serve');

const SPEED = 6;
let failures = 0;
const check = (cond, msg) => {
  if (cond) console.log('  ✓ ' + msg);
  else { failures++; console.log('  ✗ ' + msg); }
};

let page;
(async () => {
  const server = await start(8092);
  const shots = path.join(__dirname, 'screens');
  fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  page = await browser.newPage({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://127.0.0.1:8092/?speed=${SPEED}&tts=0`);
  // مسجّل داخل الصفحة: يحفظ كل تغيّر في الحالة مع ما يظهر على الشاشة
  await page.evaluate(() => {
    window.__log = [];
    let last = '';
    const $ = (id) => document.getElementById(id);
    const tick = () => {
      const e = {
        phase: window.__game.phase, round: window.__game.round,
        sub: !$('subtitle').hidden, panel: !$('panel').hidden,
        colored: $('orb').classList.contains('colored'), caption: $('orbCaption').classList.contains('show'),
      };
      const k = JSON.stringify(e);
      if (k !== last) { window.__log.push(e); last = k; }
      requestAnimationFrame(tick);
    };
    tick();
  });
  const logFor = (r) => page.evaluate((r) => window.__log.filter((e) => e.round === r), r);

  const memories = await page.evaluate(() => window.MEMORIES.map((m) => ({
    name: m.name, options: m.options, color: m.color, body: !!m.body, regulate: !!m.regulate,
    duration: m.scene.duration,
  })));
  const phase = () => page.evaluate(() => window.__game.phase);
  const waitPhase = (p, timeout = 30000) => page.waitForFunction((p) => [].concat(p).includes(window.__game.phase), p, { timeout, polling: 50 });

  check((await page.textContent('#consoleText')).trim() === 'المس الكرة لتشاهد ذكرى', 'عبارة لوحة التحكّم ظاهرة');
  check(await page.evaluate(() => document.querySelectorAll('.slot').length) === 10, 'الرفّ فيه عشر فتحات فارغة');

  const correctPositions = [];
  for (let r = 0; r < memories.length; r++) {
    const m = memories[r];
    console.log(`\nالجولة ${r + 1}: ${m.name}`);
    // البدء: الكرة نفسها زر البدء (باللمس في الجولة الأولى، وبلوحة المفاتيح في الثانية، وبالفأرة في البقية)
    if (r === 0) await page.tap('#orb');
    else if (r === 1) { await page.focus('#orb'); await page.keyboard.press('Enter'); }
    else await page.click('#orb');
    const t0 = Date.now();
    await waitPhase('playing');
    // أثناء المشهد: لا خيارات، والكرة شفافة (غير ملوّنة)
    await page.waitForTimeout(400);
    check(await page.isHidden('#panel'), 'الخيارات مخفية أثناء عرض الذكرى');
    check(!(await page.evaluate(() => document.getElementById('orb').classList.contains('colored'))), 'الكرة بلا لون أثناء الذكرى');
    if (r === 0) await page.screenshot({ path: path.join(shots, 'e2e-playing.png') });
    await waitPhase('choosing');
    const playLog = (await logFor(r)).filter((e) => e.phase === 'playing');
    check(playLog.some((e) => e.sub), 'الترجمة ظاهرة أثناء الذكرى');
    check(playLog.every((e) => !e.panel && !e.colored), 'طوال الذكرى: لا خيارات ولا لون');
    const elapsed = ((Date.now() - t0) / 1000) * SPEED;
    check(elapsed >= m.duration - 0.5, `ظهرت الخيارات بعد انتهاء الذكرى (${elapsed.toFixed(1)} ث مقابل ${m.duration} ث)`);
    const labels = await page.$$eval('#options .opt', (bs) => bs.map((b) => b.textContent));
    check(labels.length === 3, 'ثلاثة أزرار مشاعر');
    check(await page.isVisible('#btnRewatch'), 'زر «شاهد الذكرى مرة أخرى» ظاهر');
    check((await page.textContent('#panelQ')) === 'بماذا شعرتُ في هذه الذكرى؟', 'السؤال بصيغة المتكلّم');
    correctPositions.push(labels.indexOf(m.name));
    if (r === 0) await page.screenshot({ path: path.join(shots, 'e2e-choices.png') });

    // إعادة المشاهدة في الجولة السابعة (الإحباط)
    if (r === 6) {
      await page.click('#btnRewatch');
      await waitPhase('playing');
      check(await page.isHidden('#panel'), 'إعادة المشاهدة تخفي الخيارات');
      await waitPhase('choosing');
      check(await page.isVisible('#panel'), 'الخيارات تعود بعد إعادة المشاهدة');
    }

    // إجابة أخرى أولًا ← تلميح وفرصة جديدة
    const wrong = labels.find((l) => l !== m.name);
    await page.click(`#options .opt[data-name="${wrong}"]`);
    await page.waitForSelector('#bubble:not([hidden])');
    const hint = await page.textContent('#bubbleText');
    check(hint.length > 20, `تلميح مرتبط بالمشهد: «${hint.slice(0, 50)}…»`);
    check(await phase() === 'choosing', 'بقيت الفرصة متاحة بعد الإجابة الأخرى');
    check(!(await page.evaluate(() => document.getElementById('orb').classList.contains('colored'))), 'لا لون قبل التعرّف على الشعور');
    if (r === 9) { await page.waitForTimeout(400); await page.screenshot({ path: path.join(shots, 'e2e-hint.png') }); }

    // الإجابة المقصودة
    await page.click(`#options .opt[data-name="${m.name}"]`);
    await waitPhase('explained');
    check((await page.textContent('#bubbleText')).length > 20, 'شرح الدليل بصوت بطل الذكرى');
    await page.click('#btnContinue');

    if (m.body) {
      await waitPhase('body');
      check((await page.textContent('#panelQ')) === 'ماذا لاحظتُ في جسمي؟', 'سؤال الجسد بعد ذكرى الخوف');
      const bl = await page.$$eval('#options .opt', (bs) => bs.map((b) => b.textContent));
      await page.click(`#options .opt[data-name="${bl.find((x) => !x.includes('صدري'))}"]`);
      await page.waitForSelector('#bubble:not([hidden])');
      await page.click(`#options .opt[data-name="${bl.find((x) => x.includes('صدري'))}"]`);
      await page.click('#btnContinue');
      await page.waitForTimeout(200);
      check(await phase() === 'bodyReplay', 'إعادة لحظة وضع اليد على الصدر');
      await page.waitForTimeout(1600 / SPEED * 3);
      await page.screenshot({ path: path.join(shots, 'e2e-body.png') });
    }

    await waitPhase(['coloring', 'regulate']);
    await page.waitForFunction(() => document.getElementById('orb').classList.contains('colored'), null, { timeout: 10000 });
    const c = await page.evaluate(() => getComputedStyle(document.getElementById('orb')).getPropertyValue('--c').trim());
    check(c.toLowerCase() === m.color.toLowerCase(), `الكرة تلوّنت بلون ${m.name} بعد الإجابة (${c})`);
    if (r === 0 || r === 3) await page.screenshot({ path: path.join(shots, `e2e-colored-${r}.png`) });

    if (m.regulate) {
      await waitPhase('regulate');
      await page.waitForSelector('#panel:not([hidden]) .opt[data-name="أدفعه لأستعيد مكاني"]');
      check((await page.textContent('#panelQ')).includes('ماذا أستطيع أن أفعل؟'), 'سؤال التصرّف بعد تلوّن كرة الغضب');
      await page.screenshot({ path: path.join(shots, 'e2e-regulate.png') });
      await page.click('#options .opt[data-name="أدفعه لأستعيد مكاني"]');
      await page.waitForSelector('#bubble:not([hidden])');
      check((await page.textContent('#bubbleText')).includes('الدفع يؤذي زميلي'), 'ردّ اختيار الدفع ومحاولة جديدة');
      check(await phase() === 'regulate', 'المحاولة متاحة من جديد');
      await page.click('#options .opt[data-name="أقول له بهدوء إنني أنتظر دوري"]');
      await waitPhase('resolve');
      await page.waitForFunction(() => document.getElementById('orb').classList.contains('full'), null, { timeout: 10000 });
      check(true, 'تشغيل مشهد فتح القبضة وطلب الدور بالكلام');
    }

    // الطيران إلى الرف والبقاء فيه
    await waitPhase(['idle', 'finale', 'final'], 40000);
    const rl = await logFor(r);
    check(rl.some((e) => e.caption), `اسم الشعور «${m.name}» ظهر تحت الكرة`);
    const firstColored = rl.findIndex((e) => e.colored);
    const lastChoosing = rl.map((e) => e.phase).lastIndexOf('choosing');
    check(firstColored > lastChoosing, 'اللون ظهر بعد التعرّف على الشعور فقط');
    const shelf = await page.evaluate(() => [...document.querySelectorAll('.shelf-orb')].map((o) => o.dataset.id));
    check(shelf.length === r + 1, `الكرات على الرف: ${shelf.length}`);
    if (r < memories.length - 1) {
      check(await page.evaluate(() => !document.getElementById('orb').classList.contains('colored')), 'كرة شفافة جديدة في المركز');
      if (r === 2) await page.screenshot({ path: path.join(shots, 'e2e-shelf3.png') });
    }
  }

  console.log('\nمواضع الإجابة الصحيحة:', correctPositions.join(', '));
  check(correctPositions.every((p, i) => i === 0 || p !== correctPositions[i - 1]), 'موضع الإجابة الصحيحة يتبدّل بين الجولات');
  check(new Set(correctPositions).size === 3, 'الإجابة الصحيحة تظهر في المواضع الثلاثة');

  console.log('\nالمشهد الختامي');
  await page.waitForTimeout(2500 / SPEED * 3);
  await page.screenshot({ path: path.join(shots, 'e2e-pan.png') });
  await waitPhase('final', 40000);
  await page.waitForTimeout(4500 / SPEED + 500);
  const msg = await page.$$eval('#finaleMsg span', (s) => s.map((x) => x.textContent));
  check(msg.length === 3 && msg[0] === 'هذه ذكرياتك الأساسية،' && msg[2] === 'وكلُّ شعورٍ فيها مقبول.', 'الرسالة الختامية على ثلاثة أسطر');
  check(await page.isVisible('#finaleMsg'), 'الرسالة الختامية ظاهرة');
  check(await page.evaluate(() => document.querySelectorAll('.gorb').length) === 10, 'الكرات العشر مجتمعة أمام الطفل');
  check(await page.isVisible('#btnExplore') && await page.isVisible('#btnReplay'), 'زرّا «استكشف ذكرياتي» و«العب من جديد»');
  await page.screenshot({ path: path.join(shots, 'e2e-finale.png') });

  await page.click('#btnExplore');
  await page.click('.gorb[data-id="fear"]');
  await waitPhase('exploreWatch');
  await page.waitForSelector('#exploreBar:not([hidden])', { timeout: 30000 });
  check(true, 'إعادة مشاهدة ذكرى من الكرات الملوّنة');
  await page.click('#btnExploreBack');
  await waitPhase('explore');
  check(await page.isVisible('.gorb[data-id="fear"]'), 'العودة إلى الكرات بعد المشاهدة');
  await page.screenshot({ path: path.join(shots, 'e2e-explore.png') });

  await page.click('#btnReplay');
  await waitPhase('idle');
  check(await page.evaluate(() => window.__game.shelfCount) === 0 && await page.evaluate(() => window.__game.round) === 0, '«العب من جديد» يعيد التجربة من البداية');

  check(errors.length === 0, 'لا أخطاء في الصفحة' + (errors.length ? ':\n' + errors.join('\n') : ''));
  await browser.close();
  server.close();
  console.log(failures ? `\n${failures} فحص فشل` : '\nكل الفحوص نجحت');
  process.exit(failures ? 1 : 0);
})().catch(async (e) => {
  console.error(e);
  if (page) console.error(JSON.stringify(await page.evaluate(() => window.__log.slice(-12)), null, 0));
  process.exit(1);
});
