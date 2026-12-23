/* BSA · мини-шоу-рилы форматов для лендинга.
   Подключается в reel.html (копия app/index.html, её собирает build.py) и показывает настоящее приложение короткими клипами:
   персонаж → карта → путеводитель → иллюстрации → игра. Каждый клип 3–5 секунд и показывает только суть формата.
   Пальца и видимых нажатий нет: приложение «живёт само». Всё, что готовит клип (открыть главу, прокрутить к стиху,
   закрыть прошлую шторку), делается под короткой затемняющей шторкой между клипами.
   ?clip=map (person, map, guide, ill, game) — крутить только один клип, например для превью формата при наведении.
   ?clip=home / people / place — три экрана лендинга: каждый зациклен сам на себя, без затемнений между кругами.
   Хранилище в reel.html — в памяти, после полного круга страница перезагружается. */
(function () {
  'use strict';
  var U = window.BSA_UI; if (!U || !window.BSA) return;
  var SLOW = 1;  // общий темп: 1 — как задумано, больше — медленнее
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms * SLOW); }); }
  function $(s, root) { return (root || document).querySelector(s); }
  function until(fn, max) { var t = Date.now(); return new Promise(function (res) { (function tick() { var v = fn(); if (v || Date.now() - t > (max || 4000)) res(v); else setTimeout(tick, 50); })(); }); }
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  function tween(ms, fn, ef) { ms *= SLOW; return new Promise(function (res) { var t0 = performance.now(); (function f(now) { var k = Math.min(1, (now - t0) / ms); fn((ef || ease)(k)); if (k < 1) requestAnimationFrame(f); else res(); })(t0); }); }

  // синтетические pointer-события игры — не настоящий указатель: захват указателя для них молча пропускаем
  var spc = Element.prototype.setPointerCapture; Element.prototype.setPointerCapture = function (id) { try { return spc.call(this, id); } catch (e) {} };

  /* ---------- шторка между клипами ---------- */
  var css = document.createElement('style');
  css.textContent = 'html[class*=clip-] .gbub,html[class*=clip-] .shint,html[class*=clip-] .toast,html[class*=clip-] .gpq,html[class*=clip-] .gpill,html[class*=clip-] .gchip{display:none!important}' +
    '#reel-veil{position:fixed;inset:0;background:#0b1114;z-index:2147483001;pointer-events:none;transition:opacity .7s ease}';
  document.head.appendChild(css);
  var veil = document.createElement('div'); veil.id = 'reel-veil'; document.body.appendChild(veil); document.documentElement.classList.add('reel-on');
  async function veilOn() { veil.style.opacity = 1; await wait(720); }
  async function veilOff() { veil.style.opacity = 0; await wait(120); }

  // первый видимый элемент: в DOM бывают спрятанные копии кнопок (например, «закрыть» у закрытой шторки)
  function seen(e) { if (!e || !e.isConnected) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && getComputedStyle(e).visibility !== 'hidden'; }
  function el(q) { if (typeof q !== 'string') return seen(q) ? q : null; var a = document.querySelectorAll(q); for (var i = 0; i < a.length; i++) if (seen(a[i])) return a[i]; return null; }
  // действие приложения: настоящий click по кнопке, поэтому все анимации родные (но без пальца)
  async function act(q, max) { var e = await until(function () { return el(q); }, max || 2500); if (!e) { console.warn('reel: нет', q); return false; } e.click(); return true; }
  // закрыть всё, что открыл клип: облако путеводителя, картинку, страницу (карта/древо), шторку — по одному, с паузой на анимацию
  function opened() { return el('.gcl .gcx') || el('[data-act=vclose]') || el('[data-act=back]') || el('button[data-act=sclose]'); }
  async function closeAll() { for (var i = 0; i < 6; i++) { var b = opened() || await until(opened, 600); if (!b) break; if (window.REEL_LOG) console.warn("close", b.outerHTML.slice(0, 90)); b.click(); await until(function () { return opened() !== b; }, 900); await wait(250); } }

  function pick(sel) { var a = document.querySelectorAll(sel); for (var i = 0; i < a.length; i++) if (seen(a[i]) || a[i].isConnected) return a[i]; return null; }
  // карта грузится в своём iframe: прячем её, пока не нарисована, и проявляем мягко — без вспышки тёмного экрана и «подгрузки» тайлов
  async function softMap(f, first) {
    if (!f) return; f.style.opacity = 0; f.style.transition = 'opacity .6s ease';
    await new Promise(function (r) { var done = false; function ok() { if (!done) { done = true; r(); } } f.addEventListener('load', ok, { once: true }); setTimeout(ok, 2500); });
    await wait(400); if (first) first(); await wait(1300); f.style.opacity = 1; await wait(400);
  }
  function sc() { return document.getElementById('rscroll'); }
  // поставить стих на нужную высоту экрана — мгновенно, под шторкой
  function jumpVerse(vid, y) { var s = sc(), v = s && s.querySelector('.v[data-vid="' + vid + '"]'); if (!v) return; s.scrollTop += v.getBoundingClientRect().top - s.getBoundingClientRect().top - y; }
  async function toReader() { if (!sc() || !el('#rscroll')) { U.goRead(4); await until(function () { return el('#rscroll'); }, 2000); await wait(200); } }

  // свайп карточки игры: настоящие pointer-события, карточка уезжает сама
  async function swipe(dir) {
    var c = $('#spcard'); if (!c) return false;
    var r = c.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2 + 30, o = { bubbles: true, pointerId: 7, isPrimary: true, pointerType: 'touch' };
    c.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ clientX: x, clientY: y }, o)));
    var cx = x, cy = y;
    await tween(380, function (k) { cx = x + dir * 175 * k; cy = y + 12 * k; c.dispatchEvent(new PointerEvent('pointermove', Object.assign({ clientX: cx, clientY: cy }, o))); });
    c.dispatchEvent(new PointerEvent('pointerup', Object.assign({ clientX: cx, clientY: cy }, o)));
    return true;
  }
  function swipable() { var c = $('#spcard'); return c && !$('.sp-win.ord') && !$('.sp .ledger'); }

  // заранее: картинки сцен (декодированные) и файлы карты в кэше браузера — без видимых подгрузок
  function preload() {
    var list = window.REEL_PRELOAD || [];
    var imgs = list.map(function (u) { var i = new Image(); i.src = u; return (i.decode ? i.decode() : Promise.resolve()).catch(function () {}); });
    ['map/index.html', 'map/data/mapdata-v25.js', 'map/data/contours-cabdc49d.js'].forEach(function (u) { try { fetch(u).catch(function () {}); } catch (e) {} });
    return Promise.race([Promise.all(imgs).then(function () { return wait(600); }), wait(4000)]);
  }

  /* ---------- клипы: prep — под шторкой, play — на виду ---------- */
  var CLIPS = {
    // персонаж: превью Иисуса из текста → сразу родословное древо
    person: {
      prep: async function () { await toReader(); jumpVerse('JHN.4.6', 260); },
      play: async function () {
        await wait(350);
        await act('.v[data-vid="JHN.4.6"] [data-act=ent][data-id="person:jesus-christ"]'); await wait(1500);
        await act('[data-act=page][data-id=pfamily]'); await wait(1900);
      }
    },
    // карта: открыта у Сихаря, по очереди подсвечиваются области с пролётом
    map: {
      prep: async function () {
        await toReader(); jumpVerse('JHN.4.5', 260);
        await act('.v[data-vid="JHN.4.5"] [data-act=ent][data-id="place:sychar"]'); await wait(500);
        await act('[data-act=page][data-id=map]');
        await until(function () { return $(".app iframe"); }, 2500); await wait(1700);
      },
      play: async function () {
        var mf = $('.app iframe'), go = function (k) { if (mf && mf.contentWindow) mf.contentWindow.postMessage({ bsaMap: { place: k } }, '*'); };
        await wait(500);
        go('region:galilee'); await wait(1700);
        go('region:samaria'); await wait(1700);
        go('region:judea'); await wait(1800);
      }
    },
    // путеводитель: вопрос прямо из текста → парень-путеводитель отвечает
    guide: {
      prep: async function () { await toReader(); jumpVerse('JHN.4.9', 330); },
      play: async function () {
        await wait(350);
        await act('[data-act=g][data-id="q:4-9"]'); await wait(1500);
        await act('.gcl .gopt'); await wait(2100);
      }
    },
    // иллюстрации: картина на весь экран, стили сменяются родным эффектом приложения
    ill: {
      prep: async function () { await toReader(); sc().scrollTop = 0; await wait(150); await act('[data-act=viewer]'); await wait(700); },
      play: async function () {
        await wait(700);
        for (var j = 0; j < 3; j++) { await act('[data-act=vnext]'); await wait(1150); }
      }
    },
    // игра: новая партия, карточки уходят влево-вправо
    game: {
      prep: async function () {
        BSA.demo.readAll();
        await act('[data-act=tab][data-id=home]'); await wait(300);
        await act('[data-act=fmtlib][data-id="bsa.game"]'); await wait(400);
        await act('[data-act=fmtopen][data-id="bsa.game"]'); await wait(700);
        await act('[data-act=spmenu][data-id=new]'); await until(swipable, 2500); await wait(900);
      },
      play: async function () {
        await wait(500);
        var dirs = [1, -1];
        for (var n = 0; n < dirs.length; n++) { if (!swipable()) break; await swipe(dirs[n]); await wait(1100); }
      }
    }
  };
  var ORDER = ['person', 'map', 'guide', 'ill', 'game'];
  // плавная прокрутка читалки «сама собой» (без пальца)
  function glide(to, ms) { var s = sc(); if (!s) return Promise.resolve(); var from = s.scrollTop; to = Math.max(0, Math.min(to, s.scrollHeight - s.clientHeight)); return tween(ms || 1400, function (k) { s.scrollTop = from + (to - from) * k; }); }
  function verseTop(vid, y) { var s = sc(), v = s && s.querySelector('.v[data-vid="' + vid + '"]'); return v ? s.scrollTop + v.getBoundingClientRect().top - s.getBoundingClientRect().top - y : 0; }

  /* ---------- три экрана лендинга: каждый крутится сам по себе и возвращается в исходное состояние (loop) ---------- */
  // центр — главный экран: иллюстрация главы → вниз к отметке путеводителя (шторка снизу) → обратно, и обложка дважды меняет стиль
  // родной «плиточной» сменой приложения: Аниме → Кубический мир → Кибердревность
  CLIPS.home = { loop: true,
    prep: async function () { BSA.settings.set('bsa.illustrations', 'styleId', 'cyber'); await toReader(); sc().scrollTop = 0; await wait(300); },
    play: async function () {
      await wait(500);
      // одна отметка-факт путеводителя (одно окно, без смены содержимого)
      var marks = [].slice.call(document.querySelectorAll('.gm.g[data-id="mount-gerizim"]'));   // путеводитель — про гору Гаризим (Ин 4:20)
      if (!marks.length) marks = [].slice.call(document.querySelectorAll('.gm.g[data-g=f]')).slice(0, 4);
      if (!marks.length) marks = [].slice.call(document.querySelectorAll('.gm.g')).slice(0, 4);
      if (!marks.length) { await wait(1500); return; }
      var H = CLIPS.home, k = (H.n = (H.n || 0) + 1) - 1, q = marks[k % marks.length], vid = q.dataset.v, mid = q.dataset.id;
      var to = verseTop(vid, 250), dist = Math.abs(to - sc().scrollTop); H.back = Math.min(2600, 1300 + dist * .5);
      await glide(to, H.back); await wait(350);
      q = el('.gm.g[data-id="' + mid + '"]') || q; q.click(); await wait(3200);
      await act('.gcl:not(.gone) .gcx'); await wait(400);
      U.nextStyle(4, 'anime'); await wait(300);   // обложка сейчас за кадром — тихо возвращаем первый стиль
      await glide(0, H.back); await wait(1100);
      U.nextStyle(4, 'cube'); await wait(1900);
      U.nextStyle(4, 'cyber'); await wait(1600);
    }
  };
  // справа — персонажи: текст плавно едет, по очереди открываются Иоанн Креститель и Иисус (по ~2,8 с)
  CLIPS.people = { loop: true,
    // первый кадр — уже открытая шторка Иисуса Христа; текст между персонажами проезжает коротко
    prep: async function () { await toReader(); jumpVerse('JHN.4.6', 300); await wait(200); await act('.v[data-vid="JHN.4.6"] [data-act=ent][data-id="person:jesus-christ"]'); await wait(900); CLIPS.people.open = 1; },
    play: async function () {
      var who = [['JHN.4.6', 'person:jesus-christ', 300], ['JHN.4.1', 'person:john-baptist', 330]];
      for (var i = 0; i < who.length; i++) {
        var w = who[i];
        if (!CLIPS.people.open) { var to = verseTop(w[0], w[2]); await glide(to, Math.min(1000, 600 + Math.abs(to - sc().scrollTop) * .3)); await wait(150);
          await act('.v[data-vid="' + w[0] + '"] [data-act=ent][data-id="' + w[1] + '"]'); }
        CLIPS.people.open = 0; await wait(3000);
        await act('button[data-act=sclose]'); await wait(450);
      }
    }
  };
  // слева — только карта: пролёты по областям Палестины, каждая подсвечивается по очереди
  CLIPS.place = {
    prep: async function () {
      await toReader(); jumpVerse('JHN.4.5', 300);
      await act('.v[data-vid="JHN.4.5"] [data-act=ent][data-id="place:sychar"]'); await wait(500);
      await act('[data-act=page][data-id=map]');
      CLIPS.place.f = await until(function () { return $('.app iframe'); }, 2500);
      await softMap(CLIPS.place.f, function () { CLIPS.place.go({ place: 'region:galilee' }); });
    },
    go: function (m) { var f = CLIPS.place.f; if (f && f.contentWindow) f.contentWindow.postMessage({ bsaMap: m }, '*'); },
    // плавный пролёт камеры: расстояние меняется по логарифму, точка — по кривой ease-in-out
    fly: function (to, ms) {
      var M = CLIPS.place.f && CLIPS.place.f.contentWindow && CLIPS.place.f.contentWindow.BSAMap; if (!M) return wait(ms);
      var c = M.state().cam, x0 = c.x, z0 = c.z, d0 = c.dist, x1 = to.x == null ? x0 : to.x, z1 = to.z == null ? z0 : to.z, d1 = to.dist, t0 = performance.now();
      return new Promise(function (res) { (function f(now) { var k = Math.min(1, (now - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        M.view(x0 + (x1 - x0) * e, z0 + (z1 - z0) * e, d0 * Math.pow(d1 / d0, e)); if (k < 1) requestAnimationFrame(f); else res(); })(t0); });
    },
    cam: function () { var M = CLIPS.place.f && CLIPS.place.f.contentWindow && CLIPS.place.f.contentWindow.BSAMap; return M ? M.state().cam : { x: 0, z: 0, dist: 400 }; },
    play: async function () {
      // область → город → совсем близко → другая область → город → отлёт на верхний слой → Иерусалим → Иудея
      var P = CLIPS.place, go = P.go;
      await wait(2000);
      go({ place: 'place:capernaum' }); await wait(2600);
      var c = P.cam(); await P.fly({ dist: c.dist * .38 }, 2200); await wait(1300);
      go({ place: 'region:samaria' }); await wait(2600);
      go({ place: 'place:sychar' }); await wait(2600);
      await P.fly({ dist: 1770 }, 2600); await wait(1800);
      go({ place: 'place:jerusalem' }); await wait(3200);
      go({ place: 'region:judea' }); await wait(2400);
      go({ place: 'region:galilee' });
    }
  };

  /* ---------- мокап сцены «Миссия»: лендинг присылает шаг ({mission:'map'}), приложение готовит экран и отвечает {missionDone:'map'} ---------- */
  // reader — читалка Ин 4; map — карта с коротким пролётом; game — игровой режим; guide — шторка путеводителя снизу;
  // people — шторка Иисуса (семья, связи, хроника); ill — иллюстрация на весь экран, потом уезжает вверх к тексту
  var MS = CLIPS.mission = {
    f: null,
    go: function (m) { var f = MS.f; if (f && f.contentWindow) f.contentWindow.postMessage({ bsaMap: m }, '*'); },
    close: async function () { for (var i = 0; i < 6; i++) { var b = opened(); if (!b) { await wait(60); b = opened(); if (!b) break; } b.click(); await until(function () { return opened() !== b; }, 700); await wait(100); } },
    tidy: async function () { await MS.close(); await toReader(); },
    steps: {
      reader: async function () { await MS.tidy(); jumpVerse('JHN.4.9', 330); },
      map: async function () {
        await MS.tidy(); jumpVerse('JHN.4.5', 300);
        await act('.v[data-vid="JHN.4.5"] [data-act=ent][data-id="place:sychar"]', 1500); await wait(250);
        await act('[data-act=page][data-id=map]', 1500);
        MS.f = await until(function () { return $('.app iframe'); }, 2500); if (!MS.f) return;
        // карта грузится в своём iframe: ждём загрузку и первую область, остальное прикрывает глитч лендинга
        await new Promise(function (r) { var d = 0, ok = function () { if (!d) { d = 1; r(); } }; try { if (MS.f.contentWindow.BSAMap) ok(); } catch (e) {} MS.f.addEventListener('load', ok, { once: true }); setTimeout(ok, 2500); });
        await until(function () { try { return MS.f.contentWindow.BSAMap; } catch (e) { return 0; } }, 1500);
        MS.go({ place: 'region:galilee' }); await wait(700);
      },
      mapFly: async function () { MS.go({ place: 'region:samaria' }); await wait(1500); MS.go({ place: 'place:sychar' }); },
      game: async function () {
        await MS.close(); BSA.demo.readAll();
        await act('[data-act=tab][data-id=home]'); await wait(200);
        await act('[data-act=fmtlib][data-id="bsa.game"]'); await wait(250);
        await act('[data-act=fmtopen][data-id="bsa.game"]'); await wait(400);
        await act('[data-act=spmenu][data-id=new]'); await until(swipable, 2500); await wait(300);
      },
      gameSwipe: async function () { if (swipable()) await swipe(1); },
      guide: async function () {
        await MS.tidy();
        var q = el('.gm.g[data-id="mount-gerizim"]') || pick('.gm.g[data-id="mount-gerizim"]') || pick('.gm.g[data-g=f]') || pick('.gm.g');
        if (!q) return; sc().scrollTop = verseTop(q.dataset.v, 250); await wait(120);
        q = el('.gm.g[data-id="' + q.dataset.id + '"]') || q; q.click(); await until(function () { return el('.gcl:not(.gone)'); }, 1500); await wait(250);
      },
      people: async function () {
        await MS.tidy(); jumpVerse('JHN.4.6', 300); await wait(100);
        await act('.v[data-vid="JHN.4.6"] [data-act=ent][data-id="person:jesus-christ"]'); await wait(500);
      },
      ill: async function () {
        await MS.tidy(); sc().scrollTop = 0; await wait(120); await act('[data-act=viewer]'); await wait(500);
      },
      illUp: async function () {
        // картинка уезжает вверх, под ней — снова текст главы
        var v = document.querySelector('.viewer');
        if (v) { v.style.transition = 'transform .75s cubic-bezier(.65,0,.35,1)'; v.style.transform = 'translateY(-100%)'; await wait(780); }
        var x = v && v.querySelector('[data-act=vclose]'); if (x) x.click(); await wait(350); await MS.close(); jumpVerse('JHN.4.9', 330);
      }
    },
    busy: Promise.resolve(),
    run: function (k) {
      MS.busy = MS.busy.then(async function () {
        try { if (MS.steps[k]) await MS.steps[k](); } catch (e) { console.warn('mission', k, e); }
        try { parent.postMessage({ missionDone: k }, '*'); } catch (e) {}
      });
    }
  };
  addEventListener('message', function (e) { if (e.data && e.data.mission && document.documentElement.classList.contains('clip-mission')) MS.run(e.data.mission); });

  // лендинг держит над телефоном готовый первый кадр, пока клип не подготовится, — сообщаем, что можно убрать
  function ready(one) { document.documentElement.dataset.reelReady = one; try { parent.postMessage({ reelReady: one }, '*'); } catch (e) {} }
  async function reel() {
    // исходное состояние: онбординг пройден, форматы включены, главы 1–3 прочитаны (путеводитель ведёт по главе 4)
    U.ui.onboarded = true; BSA.demo.enableAll();
    ['JHN.1', 'JHN.2', 'JHN.3'].forEach(function (c) { BSA.progress.markRead(c); });
    U.gReset(); U.goRead(4);
    await preload();
    var one = (location.search.match(/[?&]clip=(\w+)/) || [])[1];
    var list = CLIPS[one] ? [one] : ORDER;
    if (one === 'idle') { await veilOff(); return; }  // ?clip=idle — приложение без сценария (для отладки)
    if (one) document.documentElement.classList.add('clip-' + one);
    if (one === 'mission') { await MS.steps.reader(); await veilOff(); ready(one); return; }
    if (one === 'place') { await CLIPS.place.prep(); await veilOff(); ready(one); for (;;) await CLIPS.place.play(); }
    if (CLIPS[one] && CLIPS[one].loop) {  // один экран лендинга: подготовка под шторкой один раз, дальше бесконечно без затемнений
      var c1 = CLIPS[one]; await c1.prep(); await veilOff(); ready(one);
      for (;;) { await c1.play(); }
    }
    for (var round = 0; ; round++) {
      for (var i = 0; i < list.length; i++) {
        var c = CLIPS[list[i]];
        if (window.REEL_LOG) console.warn('clip', list[i], Math.round(performance.now()));
        await c.prep(); await veilOff();
        await c.play();
        await veilOn(); await closeAll();
      }
      // после игры состояние проще начать с чистого листа
      if (list.indexOf('game') >= 0 || round > 6) { location.reload(); return; }
    }
  }
  (document.fonts && document.fonts.ready || Promise.resolve()).then(function () { setTimeout(function () { reel().catch(function (e) { console.error('reel', e); setTimeout(function () { location.reload(); }, 1500); }); }, 200); });
})();
