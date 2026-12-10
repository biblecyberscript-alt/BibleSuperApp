// «Путь» — сцена панорамы v2: полуреалистичные силуэты (атлас assets/sil-*.webp от GPT sol 6.2), локации по событиям,
// дорога по рельефу, небо и солнце по часам событий, буря, передний план вне фокуса. Арт-библия — ART.md.
(function () {
  'use strict';
  const SIL = window.PANO_SIL, IMG = []; let ready = 0; const waiters = [];
  for (let i = 0; i < SIL.atlas; i++) { const im = new Image(); im.onload = () => { if (++ready === SIL.atlas) waiters.forEach(f => f()); }; im.src = 'assets/sil-' + i + '.webp'; IMG.push(im); }

  /* ---------- утилиты ---------- */
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, sstep = t => t * t * (3 - 2 * t);
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const rgba = (c, a = 1) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function rnd(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const LAT = {};
  const lat = (i, s) => { const a = LAT[s] || (LAT[s] = new Float32Array(8192).fill(-1)), k = ((i % 8192) + 8192) % 8192; return a[k] >= 0 ? a[k] : (a[k] = (hash(s + ':' + i) % 10000) / 10000); };
  const noise = (x, s) => { const i = Math.floor(x), f = x - i; return lat(i, s) + (lat(i + 1, s) - lat(i, s)) * sstep(f); };
  const fbm = (x, s) => noise(x, s) * 0.6 + noise(x * 2.2, s + 'b') * 0.27 + noise(x * 5.3, s + 'c') * 0.13;

  /* ---------- небо по часам ---------- */
  const SKY = [   // час, небо [верх, середина, горизонт], дымка, «чернила» переднего плана, звёзды, сила огней
    [0, ['#0B1628', '#18294A', '#2E4468'], '#3A5276', '#03060A', 1, 1],
    [4.8, ['#0B1628', '#18294A', '#2E4468'], '#3A5276', '#03060A', 1, 1],
    [5.5, ['#14203A', '#33406A', '#9A7A92'], '#7A6E8E', '#05080D', 0.5, 0.85],
    [6.2, ['#24375A', '#7A7E9A', '#F0A77A'], '#E2A487', '#0A0E14', 0.1, 0.45],
    [7.6, ['#4F86B5', '#9FC2D8', '#F3DDB8'], '#E9DCC0', '#141D1C', 0, 0.1],
    [11, ['#3E7DB0', '#8DBBD8', '#E4E4D2'], '#DCE2D6', '#16201D', 0, 0],
    [15.5, ['#477FAF', '#9DBFD1', '#EBD9B0'], '#E6D5B0', '#161D1A', 0, 0.05],
    [17.6, ['#3D5F86', '#B39784', '#F4B26E'], '#E9AE78', '#110E0F', 0, 0.4],
    [18.4, ['#26344F', '#8C6060', '#E8804C'], '#C77D5E', '#0B090B', 0.15, 0.8],
    [19.2, ['#16233A', '#424767', '#A07070'], '#776274', '#06080C', 0.55, 1],
    [20.3, ['#0B1628', '#18294A', '#2E4468'], '#3A5276', '#03060A', 1, 1],
    [24, ['#0B1628', '#18294A', '#2E4468'], '#3A5276', '#03060A', 1, 1]
  ].map(r => ({h: r[0], sky: r[1].map(hex), haze: hex(r[2]), ink: hex(r[3]), stars: r[4], glow: r[5]}));
  const DARK = {sky: ['#140D0B', '#2E1C16', '#5A3020'].map(hex), haze: hex('#4A2A20'), ink: hex('#060403'), stars: 0, glow: 0.6};
  const STORM = ['#161C22', '#2A333B', '#46525C'].map(hex);
  const TODH = {night: 22.5, dawn: 5.9, morning: 8.6, noon: 12.3, dusk: 18.5, dark: 15};
  function skyAt(h) {
    h = ((h % 24) + 24) % 24; let k = 1; while (SKY[k].h < h) k++;
    const a = SKY[k - 1], b = SKY[k], t = sstep((h - a.h) / (b.h - a.h || 1));
    return {sky: a.sky.map((c, i) => mixc(c, b.sky[i], t)), haze: mixc(a.haze, b.haze, t), ink: mixc(a.ink, b.ink, t), stars: a.stars + (b.stars - a.stars) * t, glow: a.glow + (b.glow - a.glow) * t};
  }

  /* ---------- сцены ---------- */
  // Слои: 1 дальние горы (0,12) · 2 холмы (0,3) · 3 средний (0,55) · 4 ближний (0,8) · 5 дорога (1) · 6 передний вне фокуса (1,45)
  const F = [0, 0.12, 0.3, 0.55, 0.8, 1, 1.45];
  // biome: заполнение между событиями; el — высота дороги (минус — вверх), far/hill/mid/near — амплитуды гребней, water: 0 / 'lake' / 'river'
  const BI = {
    galilee: {fill: [[3, 'olive_young', 46], [3, 'olive_pair', 52], [3, 'cypress1', 62], [4, 'bush_round', 22], [4, 'vine', 30], [5, 'grass1', 22], [5, 'grass2', 26], [5, 'bush_flower', 24], [5, 'lilies', 16], [6, 'grass3', 120]]},
    judea: {fill: [[3, 'terrace', 34], [3, 'olive_old', 50], [4, 'boulder_m', 18], [4, 'thorn', 18], [5, 'stones', 12], [5, 'broom', 26], [5, 'thorn', 20], [6, 'thorn', 110]]},
    desert: {fill: [[3, 'boulder_l', 22], [4, 'thorn', 14], [5, 'stones', 10], [5, 'boulder_s', 14], [5, 'branch', 10]]},
    lake: {fill: [[4, 'reeds', 26], [5, 'reeds', 34], [5, 'papyrus', 36], [5, 'grass1', 22], [6, 'reeds', 170]]},
    city: {fill: [[5, 'stones', 10]]},
    mountain: {fill: [[4, 'outcrop', 30], [4, 'cypress2', 40], [5, 'boulder_m', 22], [5, 'stones', 12], [6, 'boulder_l', 120]]},
    oasis: {fill: [[3, 'palm_mid', 64], [4, 'palm_pair', 60], [5, 'bush_tall', 28], [6, 'palm_mid', 260]]}
  };
  const I = (L, key, dx, h, o) => Object.assign({L, key, dx, h}, o || {});
  const SC = {
    river: {bi: 'galilee', el: 24, water: 'river', far: 0.8, hill: 0.7, items: [
      I(3, 'tamarisk', -150, 58), I(3, 'palm_mid', 120, 70), I(4, 'reeds', -60, 30, {water: 1}), I(4, 'papyrus', 70, 34, {water: 1}),
      I(4, 'baptism', 30, 44, {water: 1}), I(5, 'man_speak', -150, 58), I(5, 'group_stand', 170, 58), I(5, 'reeds', 260, 40), I(6, 'reeds', 110, 190)]},
    desert: {bi: 'desert', el: 0, dune: 1, far: 0.5, hill: 0.55, items: [
      I(2, 'hilltop', 40, 46), I(2, 'pray_arms', 40, 16, {top: 46}), I(3, 'acacia', -160, 48), I(4, 'boulder_m', 130, 20), I(5, 'acacia_dune', 220, 70), I(5, 'boulder_s', -110, 16)]},
    village: {bi: 'galilee', el: -18, far: 1, hill: 1, items: [
      I(2, 'house_small', -40, 14, {lit: 1}), I(2, 'house_parapet', -20, 16, {lit: 1}), I(2, 'house_small', 6, 12, {lit: 1}), I(3, 'cypress2', -190, 64),
      I(4, 'vine', -150, 30), I(4, 'vine', -110, 30), I(4, 'vine', -70, 30), I(4, 'olive_young', 160, 46),
      I(5, 'court_wall', -150, 40), I(5, 'house_stair', 130, 92, {lit: 1}), I(5, 'house_pergola', 245, 84, {lit: 1}), I(5, 'woman_jar1', 70, 50), I(5, 'oven', 330, 26),
      I(6, 'bush_round', 160, 150)]},
    well: {bi: 'judea', el: -6, far: 0.8, hill: 1.3, items: [
      I(2, 'hilltop', 60, 70), I(3, 'olive_old', -160, 54), I(3, 'terrace', 120, 30), I(5, 'woman_well', 90, 62), I(5, 'olive_old', 240, 120), I(5, 'grass2', -80, 26), I(6, 'grass3', 150, 140)]},
    lake_town: {bi: 'lake', el: 14, water: 'lake', far: 0.9, hill: 0.6, items: [
      I(3, 'house_small', -120, 16, {lit: 1}), I(3, 'house_small', -100, 13, {lit: 1}), I(4, 'boat_sail', 60, 58, {water: 1}), I(4, 'rowboat', -140, 16, {water: 1}),
      I(5, 'house_parapet', -170, 84, {lit: 1}), I(5, 'house_small', -80, 58, {lit: 1}), I(5, 'pier', 150, 40), I(5, 'fisher_net', 230, 58), I(6, 'papyrus', 120, 210)]},
    lake: {bi: 'lake', el: 18, water: 'lake', far: 0.9, hill: 0.6, items: [
      I(4, 'boat_rowers', 40, 34, {water: 1}), I(4, 'boat_sail', -160, 44, {water: 1}), I(3, 'bird2', 100, 10, {sky: 0.4}), I(5, 'rowboat', 160, 22), I(5, 'reeds', -90, 36)]},
    lake_morning: {bi: 'lake', el: 16, water: 'lake', far: 0.9, hill: 0.6, items: [
      I(4, 'boat_sail', -40, 56, {water: 1}), I(5, 'fire_fish', 90, 32, {fire: 1}), I(5, 'net_fish', 150, 34), I(5, 'reeds', -120, 36), I(6, 'reeds', 180, 180)]},
    storm: {bi: 'lake', el: 18, water: 'lake', storm: 1, far: 0.9, hill: 0.6, items: [
      I(4, 'waves', -120, 40, {water: 1}), I(4, 'boat_storm', 40, 64, {water: 1, rot: -0.16}), I(4, 'wave_big', 150, 70, {water: 1}), I(5, 'boulder_m', -150, 24), I(6, 'wave_big', 120, 230)]},
    sermon: {bi: 'galilee', el: -50, far: 1, hill: 1.3, mid: 1.6, items: [
      I(3, 'group_sit', -160, 34), I(3, 'group_sit', -40, 36), I(3, 'teacher_seated', 110, 46), I(3, 'olive_young', 200, 44),
      I(4, 'lilies', -40, 18), I(4, 'grass2', 80, 24), I(5, 'group_walk', 150, 58), I(5, 'lilies', -80, 18), I(6, 'grass3', 120, 150)]},
    feeding: {bi: 'galilee', el: -10, water: 'lake', far: 0.9, hill: 0.7, items: [
      I(5, 'group_sit', -170, 46), I(5, 'group_sit', 120, 48), I(5, 'man_bundle', 40, 52), I(5, 'grass1', 230, 24), I(6, 'grass3', -60, 140)]},
    summit: {bi: 'mountain', el: -110, snow: 1, far: 1.35, hill: 1.6, mid: 1.4, stairs: 1, glory: 1, items: [
      I(2, 'cliff', -40, 70), I(3, 'outcrop', 120, 44), I(4, 'cypress2', -120, 46), I(5, 'steps', -40, 40), I(5, 'boulder_l', 160, 40), I(6, 'boulder_l', 90, 160)]},
    mountain: {bi: 'mountain', el: -80, snow: 0.6, far: 1.3, hill: 1.3, items: [
      I(3, 'cliff', 100, 60), I(4, 'cypress1', -120, 52), I(5, 'outcrop', 160, 60), I(5, 'shepherd', -90, 56), I(5, 'goats', -170, 30)]},
    grotto: {bi: 'mountain', el: -40, far: 1.5, hill: 1.2, items: [
      I(3, 'cypress1', -150, 60), I(5, 'grotto_spring', 150, 120), I(5, 'papyrus', 60, 34), I(5, 'group_stand', -130, 56), I(6, 'bush_wide', 90, 140)]},
    temple: {bi: 'city', el: -46, stairs: 1, far: 0.9, hill: 0.8, mid: 0.6, items: [
      I(2, 'jerusalem_far', -30, 70, {lit: 1}), I(3, 'antonia', -220, 84, {lit: 1}), I(3, 'temple', 60, 130, {lit: 1}), I(4, 'stoa', -40, 78, {lit: 1}),
      I(5, 'temple_steps', 150, 100), I(5, 'group_stand', -150, 58), I(5, 'merchant', -40, 54, {only: ['31', '129']}), I(5, 'money_changer', -260, 50, {only: ['31', '129']}),
      I(5, 'dove_seller', 300, 54, {only: ['31', '129']}), I(5, 'group_walk', 280, 56, {not: ['31', '129']}),
      I(6, 'column', 120, 520), I(6, 'column', -280, 520)]},
    gate_palms: {bi: 'city', el: -36, stairs: 1, far: 0.9, hill: 0.8, items: [
      I(2, 'jerusalem_far', 40, 76, {lit: 1}), I(3, 'citywall1', -160, 70, {lit: 1}), I(3, 'gate', 60, 96, {lit: 1}), I(3, 'citywall2', 230, 70),
      I(5, 'palms_group1', -110, 62), I(5, 'donkey_man', 40, 60), I(5, 'palms_group2', 170, 60), I(5, 'palm_tall', 290, 150), I(6, 'palms_group1', 140, 240)]},
    city: {bi: 'city', el: -40, stairs: 1, far: 0.9, hill: 0.8, items: [
      I(2, 'jerusalem_far', 0, 66, {lit: 1}), I(3, 'city_slope', -60, 90, {lit: 1}), I(3, 'tower', 160, 70, {lit: 1}), I(4, 'citywall3', 40, 54, {lit: 1}),
      I(5, 'city_row', 30, 128, {lit: 1}), I(5, 'market', 290, 84, {lit: 1}), I(5, 'woman_jar2', -120, 50), I(5, 'group_walk', 190, 56), I(6, 'awning', -60, 240)]},
    pool: {bi: 'city', el: -44, stairs: 1, far: 0.9, hill: 0.8, items: [
      I(2, 'jerusalem_far', 20, 60, {lit: 1}), I(3, 'city_slope', -150, 80, {lit: 1}), I(5, 'bethesda', 80, 120, {lit: 1}), I(5, 'sick_mat', -70, 26), I(5, 'sick_mat', 220, 24, {flip: 1}),
      I(5, 'group_stand', -190, 56), I(6, 'column', 260, 520)]},
    gethsemane: {bi: 'judea', el: -24, far: 0.9, hill: 0.8, items: [
      I(2, 'jerusalem_far', 60, 54, {lit: 1}), I(3, 'olive_grove', -80, 70), I(4, 'olive_old', 120, 60), I(5, 'olive_gnarled', 150, 150), I(5, 'pray_kneel', 60, 38, {only: ['152']}),
      I(5, 'torch_crowd', -140, 62, {fire: 1, only: ['153']}), I(5, 'olive_pair', -230, 110), I(6, 'branch', 60, 180)]},
    courtyard: {bi: 'city', el: -44, stairs: 1, far: 0.9, hill: 0.8, items: [
      I(3, 'antonia', 60, 90, {lit: 1}), I(5, 'court_wall', -150, 60, {lit: 1}), I(5, 'fire_people', 80, 56, {fire: 1}), I(5, 'soldier1', 220, 58), I(5, 'house_2st', 330, 110, {lit: 1})]},
    praetorium: {bi: 'city', el: -46, stairs: 1, far: 0.9, hill: 0.8, items: [
      I(2, 'jerusalem_far', -60, 60, {lit: 1}), I(3, 'antonia', 80, 120, {lit: 1}), I(5, 'citywall2', -60, 90, {lit: 1}), I(5, 'soldier1', -130, 60), I(5, 'soldier2', 120, 60),
      I(5, 'group_stand', 230, 58), I(6, 'column', -240, 520), I(6, 'soldier2', 150, 260)]},
    golgotha: {bi: 'judea', el: -40, far: 0.9, hill: 1, items: [
      I(2, 'jerusalem_far', -80, 70, {lit: 1}), I(3, 'crosses', 90, 96), I(4, 'thorn', -60, 20), I(5, 'woman_weep', -70, 40), I(5, 'soldier2', 160, 58), I(5, 'boulder_m', 260, 24), I(6, 'thorn', 120, 140)]},
    tomb: {bi: 'judea', el: -34, far: 0.9, hill: 0.9, items: [
      I(3, 'cypress1', -150, 64), I(3, 'olive_grove', 120, 60), I(4, 'lilies', 40, 18), I(5, 'garden_gate', -120, 52), I(5, 'tomb', 140, 104), I(5, 'lilies', 40, 18), I(6, 'bush_flower', -60, 150)]},
    emmaus: {bi: 'judea', el: -14, far: 1, hill: 1, items: [
      I(2, 'house_small', 30, 12, {lit: 1}), I(2, 'house_small', 46, 10, {lit: 1}), I(3, 'terrace', -120, 30), I(3, 'olive_pair', 100, 50), I(5, 'two_travelers', 110, 58), I(5, 'milestone', -70, 24), I(6, 'broom', 160, 130)]},
    bethany: {bi: 'judea', el: -30, far: 1, hill: 1, items: [
      I(2, 'jerusalem_far', 120, 46, {lit: 1}), I(3, 'house_parapet', -90, 40, {lit: 1}), I(3, 'house_small', -50, 30, {lit: 1}), I(3, 'fig', 60, 50),
      I(5, 'rock_tombs', 170, 100, {only: ['118']}), I(5, 'woman_weep', 70, 40, {only: ['118']}), I(5, 'house_2st', 170, 108, {lit: 1, not: ['118']}), I(5, 'house_stair', -150, 88, {lit: 1}), I(6, 'olive_young', -40, 160)]},
    jericho: {bi: 'oasis', el: 30, far: 1.2, hill: 0.7, items: [
      I(3, 'palm_tall', -150, 80), I(3, 'palm_pair', 60, 70), I(3, 'camels', 190, 40), I(4, 'palm_mid', -40, 66), I(5, 'sycamore', 130, 150), I(5, 'house_small', -130, 60, {lit: 1}), I(5, 'group_stand', 280, 56), I(6, 'palm_tall', -60, 300)]},
    coast: {bi: 'judea', el: 10, water: 'lake', far: 1.1, hill: 0.9, items: [
      I(3, 'citywall3', -40, 50, {lit: 1}), I(3, 'tower', 40, 60, {lit: 1}), I(4, 'boat_sail', 140, 46, {water: 1}), I(5, 'cliff', -170, 80), I(5, 'mother_child', 120, 52), I(6, 'grass3', 60, 140)]},
    gerasa: {bi: 'judea', el: 0, water: 'lake', far: 1, hill: 1.2, items: [
      I(3, 'rock_tombs', -60, 70), I(4, 'pigs', 100, 28), I(5, 'cliff', 180, 110), I(5, 'thorn', -80, 22), I(6, 'thorn', 60, 130)]},
    bethlehem: {bi: 'judea', el: -26, far: 1, hill: 1, star: 1, items: [
      I(2, 'house_small', -20, 12, {lit: 1}), I(2, 'house_parapet', 2, 14, {lit: 1}), I(3, 'magi', 160, 50, {only: ['14']}), I(3, 'olive_pair', -150, 50),
      I(5, 'nativity_cave', 130, 100, {fire: 1}), I(5, 'shepherd', -70, 58), I(5, 'sheep', -170, 28), I(6, 'broom', 40, 130)]},
    fields: {bi: 'galilee', el: -10, far: 1, hill: 1, items: [
      I(2, 'house_small', 20, 12, {lit: 1}), I(3, 'olive_pair', -140, 52), I(4, 'wheat', -40, 26), I(4, 'wheat', 0, 26), I(4, 'vine', 100, 28),
      I(5, 'shepherd', 120, 56), I(5, 'sheep', 190, 28), I(5, 'milestone', -100, 22), I(6, 'grass3', -60, 130)]},
    judea_hills: {bi: 'judea', el: -30, far: 1.1, hill: 1.2, items: [
      I(2, 'house_small', -10, 12, {lit: 1}), I(3, 'terrace', -100, 32), I(3, 'olive_old', 80, 52), I(4, 'boulder_m', 0, 18), I(5, 'donkey_man', 120, 56), I(5, 'wall_low', -120, 26), I(6, 'thorn', 140, 120)]},
    olives: {bi: 'judea', el: -50, far: 1, hill: 0.9, items: [
      I(2, 'jerusalem_far', -40, 92, {lit: 1}), I(3, 'olive_grove', 120, 62), I(5, 'olive_old', -140, 120), I(5, 'group_sit', 100, 44), I(6, 'olive_young', 200, 200)]}
  };
  const BY_N = {};   // сцена по номеру раздела Робертсона
  const put = (sc, list) => list.split(' ').forEach(n => { BY_N[n] = sc; });
  put('bethlehem', '10 11 12 14'); put('desert', '15 20 21 25'); put('temple', '4 13 18 31 96 97 98 99 111 129 132 133 134 135 136 137 138');
  put('village', '5 9 16 17 19 29 38 39 56 69'); put('judea_hills', '6 7 8 34 102 103 105 106 107 108 109 110 120 121'); put('river', '22 23 24 26 27 28 33 112');
  put('well', '35'); put('lake_town', '30 40 42 43 46 47 55 67 76 77 89 90 91 92'); put('lake', '41 52 64 75'); put('storm', '65 74');
  put('sermon', '53 54 181'); put('feeding', '72 73 79'); put('summit', '85 86'); put('grotto', '82 83 84'); put('gate_palms', '128b');
  put('pool', '49 100'); put('city', '32 101 119 142 143 144 145 146 147 148 149 150 151 154 155 157 158 160 174 175 177 178 179 183');
  put('gethsemane', '152 153'); put('courtyard', '156'); put('praetorium', '159 161 162'); put('golgotha', '163 164 165 166'); put('tomb', '167 168 169 170 171 172 173');
  put('emmaus', '176'); put('bethany', '104 118 128a 140 141'); put('jericho', '126 127'); put('coast', '78'); put('gerasa', '66'); put('lake_morning', '180');
  put('olives', '139 184'); put('fields', '36 37 44 45 48 50 51 57 58 59 60 61 62 63 68 70 80 88 93 94 95 113 114 115 116 117 122 123 124 125');
  const BY_PLACE = {lake: 'lake_town', river: 'river', desert: 'desert', city: 'city', garden: 'gethsemane', golgotha: 'golgotha', village: 'village', mountain: 'mountain', coast: 'coast', oasis: 'jericho'};
  const LANDK = {lake: 'galilee-sea capernaum capernaum-synagogue bethsaida gennesaret tiberias tiberias-outskirts magdala', river: 'jordan bethabara aenon salim', desert: 'judean-desert egypt',
    city: 'jerusalem jerusalem-temple temple-treasury solomons-portico bethesda sheep-gate siloam praetorium gabbatha high-priest-courtyard zion kidron', garden: 'kidron-garden mt-olives jesus-tomb lazarus-tomb',
    golgotha: 'golgotha', village: 'nazareth cana nain bethany bethlehem sychar jacobs-well emmaus ephraim samaria arimathea', mountain: 'mt-hermon caesarea-philippi philip', coast: 'phoenicia', oasis: 'jericho'};
  function sceneOf(n) {
    if (BY_N[n.n]) return BY_N[n.n];
    const k = String(n.place || '').split(':')[1] || '';
    for (const l in LANDK) if (LANDK[l].split(' ').includes(k)) return BY_PLACE[l];
    return /judea|perea/.test(k) ? 'judea_hills' : 'fields';
  }

  /* ---------- данные пути ---------- */
  let N = [], NS = [], HOURS = [], P = [];
  function init(nodes) {
    N = nodes;
    NS = N.map(n => Object.assign({id: sceneOf(n)}, SC[sceneOf(n)]));
    // часы: опоры там, где время названо в тексте; между ними сутки идут вперёд (~сутки на 14 событий)
    const R = 24 / 14, anchors = [];
    N.forEach((n, i) => { if (n.tod && TODH[n.tod] != null) anchors.push([i, TODH[n.tod]]); });
    if (!anchors.length) anchors.push([0, 12]);
    HOURS = new Array(N.length);
    let [pi, ph] = anchors[0];
    for (let i = pi; i >= 0; i--) HOURS[i] = ph - (pi - i) * R;
    for (let a = 1; a < anchors.length; a++) {
      const [ni, nh0] = anchors[a], g = ni - pi; let best = null;
      for (let d = 0; d < 6; d++) { const nh = nh0 + 24 * Math.ceil((ph - nh0) / 24) + 24 * d; if (nh < ph || (nh === ph && g > 0)) continue; const dev = Math.abs((nh - ph) / Math.max(1, g) - R); if (!best || dev < best[1]) best = [nh, dev]; }
      const nh = best ? best[0] : ph;
      for (let i = pi; i <= ni; i++) HOURS[i] = ph + (nh - ph) * (i - pi) / Math.max(1, g);
      pi = ni; ph = nh;
    }
    for (let i = pi; i < N.length; i++) HOURS[i] = ph + (i - pi) * R;
    // раскладка: предметы сцены + заполнение по местности
    P = N.map((n, i) => {
      const s = NS[i], R2 = rnd(hash(n.id + 'p')), out = [];
      for (const it of s.items) { if (it.only && !it.only.includes(String(n.n))) continue; if (it.not && it.not.includes(String(n.n))) continue; out.push(Object.assign({}, it, {main: 1})); }
      const fill = (BI[s.bi] || BI.galilee).fill;
      for (let k = 0; k < 7; k++) { const f = fill[(R2() * fill.length) | 0]; const dx = (R2() - 0.5) * 640; if (f[0] === 6 && R2() < 0.6) continue;
        out.push({L: f[0], key: f[1], dx: f[0] === 6 ? dx * 1.4 : dx, h: f[2] * (0.8 + R2() * 0.4), flip: R2() < 0.5}); }
      if (n.n === '24') out.push(I(3, 'dove1', 40, 18, {sky: 0.46}));
      out.forEach(o => { o.flip = o.flip ?? (R2() < 0.3 && !/house|wall|gate|temple|stoa|steps|antonia|bethesda|city|market|tomb|crosses|jerusalem/.test(o.key)); });
      return out.sort((a, b) => a.L - b.L);
    });
  }
  const hourAt = u => { const i = clamp(Math.floor(u), 0, N.length - 1), k = clamp(i + 1, 0, N.length - 1); return HOURS[i] + (HOURS[k] - HOURS[i]) * clamp(u - i, 0, 1); };
  function mixN(u, fn) { const i = clamp(Math.floor(u), 0, N.length - 1), k = clamp(i + 1, 0, N.length - 1), t = sstep(clamp(u - i, 0, 1)); return fn(NS[i]) * (1 - t) + fn(NS[k]) * t; }
  function atmos(u) {
    const i = clamp(Math.round(u), 0, N.length - 1);
    let a = skyAt(hourAt(u));
    if (N[i] && N[i].tod === 'dark') a = {sky: DARK.sky, haze: DARK.haze, ink: DARK.ink, stars: 0, glow: DARK.glow};
    const st = mixN(u, s => s.storm ? 1 : 0);
    if (st > 0.01) a = {sky: a.sky.map((c, k) => mixc(c, STORM[k], st * 0.85)), haze: mixc(a.haze, STORM[2], st * 0.8), ink: a.ink, stars: a.stars * (1 - st), glow: a.glow};
    a.storm = st; a.hour = hourAt(u); return a;
  }

  /* ---------- рисование ---------- */
  let G, W, HS, H, DPR, offY, cam, look, kY;
  const layers = [], lg = [];
  const RES = [1, 0.5, 0.6, 0.8, 1, 1, 0.22, 0.6];   // разрешение слоёв: дальние в дымке — мельче
  let bandY = 0;
  function layerCanvas(i, scale = 1) {
    let c = layers[i]; const w = Math.ceil(W * DPR * scale), h = Math.ceil(H * DPR * scale);
    if (!c) { c = layers[i] = document.createElement('canvas'); lg[i] = c.getContext('2d'); }
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const g = lg[i]; g.setTransform(DPR * scale, 0, 0, DPR * scale, 0, offY * DPR * scale); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.clearRect(-10, bandY - 2, W + 20, H - offY - bandY + 20); return g;
  }
  const sx = (u, f) => (u - cam) * SPv * f + W * WALK;
  const uOf = (x, f) => cam + (x - W * WALK) / (SPv * f);
  let SPv = 420, WALK = 0.42;
  const BASE = [0, 0.47, 0.55, 0.62, 0.69, 0.785];
  const SCALE = [0, 1, 1.25, 1.55, 1.6, 1.6, 1.15];   // крупность предметов по планам
  function elev(u) { return mixN(u, s => s.el) + (fbm(u * 2.1, 'road') - 0.5) * 10; }
  function ridge(L, x) {
    const u = uOf(x, F[L]), k = kY, wx = u * SPv * F[L];
    if (L === 5) { let y = BASE[5] * HS + elev(u) * k; const st = mixN(u, s => s.stairs ? 1 : 0); if (st > 0.5) y = Math.round(y / (6 * k)) * 6 * k; return y; }
    const amp = [0, 95, 46, 32, 20][L] * k * mixN(u, s => L === 1 ? (s.far || 1) : L === 2 ? (s.hill || 1) : L === 3 ? (s.mid || 1) : (s.near || 1));
    let h = fbm(wx / [0, 140, 110, 90, 70][L], 'r' + L);
    const sn = L === 1 ? mixN(u, s => s.snow || 0) : 0; if (sn > 0.01) h = h * (1 - sn) + Math.min(1.15, Math.pow(fbm(wx / 120, 'peak'), 1.6) * 1.35) * sn;
    const du = mixN(u, s => s.dune || 0); if (du > 0.01 && L > 1) h = h * (1 - du) + (0.5 + 0.5 * Math.sin(wx / 55 + L)) * 0.55 * du;
    const lift = [0, 0.1, 0.3, 0.55, 0.8][L] * elev(u) * k;   // планы поднимаются вместе с дорогой
    const wat = L === 4 ? mixN(u, s => s.water === 'lake' ? 1 : s.water === 'river' ? 0.55 : 0) : 0;
    return BASE[L] * HS + lift - h * amp + wat * 70 * k;
  }
  function fillRidge(g, L) { g.beginPath(); g.moveTo(-6, HS + 300); for (let x = -6; x <= W + 10; x += 5) g.lineTo(x, ridge(L, x)); g.lineTo(W + 10, HS + 300); g.closePath(); g.fillStyle = '#fff'; g.fill(); }
  function spr(g, key, x, yb, h, flip, rot, alpha) {   // силуэт по низу yb
    const s = SIL.s[key]; if (!s || ready < SIL.atlas) return;
    const [a, ax, ay, w0, h0] = s, w = w0 * h / h0;
    const hd = Math.max(2, Math.round(h * DPR * curRes / 3) * 3), id = key + '|' + hd;   // силуэт, заранее уменьшенный до размера на экране
    let c = SPR.get(id);
    if (!c) { c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * hd / h0)); c.height = hd; const cg = c.getContext('2d'); cg.imageSmoothingQuality = 'high'; cg.drawImage(IMG[a], ax, ay, w0, h0, 0, 0, c.width, c.height); SPR.set(id, c); if (SPR.size > 400) SPR.delete(SPR.keys().next().value); }
    g.save(); g.globalAlpha = alpha; g.translate(x, yb); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1);
    g.drawImage(c, -w / 2, -h, w, h); g.restore();
    return w;
  }
  const lights = [], marks = [], SPR = new Map(); let curRes = 1;
  function drawLayer(L, A, col, now) {
    bandY = L === 6 ? -offY : Math.max(-offY, (L <= 4 ? BASE[L] : 0.62) * HS - 270 * kY);   // полоса слоя: выше неё только небо
    const g = layerCanvas(L, RES[L]), f = F[L]; curRes = RES[L];
    if (L >= 1 && L <= 5) fillRidge(g, L);
    if (L === 6) { /* передний план без гребня */ }
    const i0 = Math.max(0, Math.floor(uOf(-420, f)) - 1), i1 = Math.min(N.length - 1, Math.ceil(uOf(W + 420, f)) + 1);
    for (let i = i0; i <= i1; i++) {
      const lk = look(i), ghost = lk.ghost, items = P[i];
      for (const it of items) {
        if (it.L !== L) continue;
        const x = sx(i, f) + it.dx * kY * (L === 6 ? 1.2 : 0.55 + f * 0.35), h = it.h * kY * SCALE[L];   // сцена в пределах своего отрезка
        if (x < -h * 2.2 - 40 || x > W + h * 2.2 + 40) continue;
        let yb;
        if (it.sky) yb = HS * it.sky;
        else if (it.water) yb = waterY() + h * (it.key.startsWith('boat') || it.key === 'rowboat' ? 0.12 : 0.05);
        else if (it.top) yb = ridge(L, x) - it.top * kY * 0.92 + 2;
        else if (L === 6) yb = HS + offY * 0 + h * 0.18 + 10 * kY;
        else yb = ridge(L, x) + h * 0.04 + 1;
        let al = ghost && it.main ? 0.55 : 1;
        if (it.main && L <= 4) { const d = Math.abs(i - cam); al *= 1 - sstep(clamp((d - 0.6) / 0.45, 0, 1)); if (al < 0.02) continue; }   // главное своей сцены не заходит в соседнюю
        const w = spr(g, it.key, x, yb, h, it.flip, it.rot || 0, al);
        if (it.main && L >= 2 && L <= 5 && !ghost) {
          if (lk.lit > 0.02 && (it.lit || it.fire)) lights.push({x, y: yb - h * (it.fire ? 0.3 : 0.45), w: (w || h) * 0.62, h: Math.min(h, 70 * kY) * 0.5, fire: it.fire, a: lk.lit, L, small: /^house|court_wall|oven|market|city_/.test(it.key)});
          if (it.fire && lk.lit < 0.02) {}
        }
        if (ghost && it.main && L === 5 && !marks.some(m => m.i === i)) marks.push({i, x: x, y: yb - h - 16 * kY});
      }
    }
    // путник — на плане дороги, тем же цветом
    if (L === 5 && walkerX != null) {
      const fr = 'walk' + walkFrame, hW = 84 * kY; spr(g, fr, walkerX, ridge(5, walkerX) + 2 * kY, hW, false, 0, 1);
    }
    // перекраска слоя: вертикальная дымка внутри плана
    g.globalCompositeOperation = 'source-in';
    const top = (L <= 4 ? BASE[L] - 0.16 : 0.3) * HS, gr = g.createLinearGradient(0, top, 0, HS);
    gr.addColorStop(0, rgba(col[0])); gr.addColorStop(1, rgba(col[1]));
    g.fillStyle = gr; g.fillRect(-10, bandY - 2, W + 20, H - offY - bandY + 20);
    // окна и костры: тёплый свет за силуэтом виден в его просветах
    G.save(); G.setTransform(1, 0, 0, 1, 0, 0);
    for (const l of lights) if (l.L === L) {
      const gl = A.glow * l.a, X = l.x * DPR, Y = (l.y + offY) * DPR;
      if (gl < 0.02) continue;
      const r = (l.fire ? 3.2 : 1.8) * l.h * DPR, rg = G.createRadialGradient(X, Y, 0, X, Y, r);
      rg.addColorStop(0, 'rgba(242,190,110,' + (l.fire ? 0.55 : 0.32) * gl + ')'); rg.addColorStop(1, 'rgba(242,190,110,0)'); G.fillStyle = rg; G.fillRect(X - r, Y - r, r * 2, r * 2);
      if (l.small) { G.fillStyle = 'rgba(250,206,128,' + 0.55 * gl + ')'; G.fillRect(X - l.w * DPR * 0.22, Y, l.w * DPR * 0.44, l.h * DPR * 0.42); }
    }
    const sc = RES[L], y0 = Math.max(0, (bandY + offY) * DPR);
    G.drawImage(layers[L], 0, y0 * sc, layers[L].width, layers[L].height - y0 * sc, 0, y0, W * DPR, H * DPR - y0);
    G.restore();
  }
  let waterYv = 0; const waterY = () => waterYv;
  function drawWater(A, col) {
    const y = waterYv, h = (BASE[5] - 0.735) * HS + 90 * kY;
    const m = G.createLinearGradient(0, 0, W, 0); let any = false;
    for (let x = 0; x <= W; x += 12) { const w = mixN(uOf(x, F[4]), s => s.water === 'lake' ? 1 : s.water === 'river' ? 0.85 : 0); any = any || w > 0.02; m.addColorStop(x / W, 'rgba(0,0,0,' + w + ')'); }
    if (!any) return;
    bandY = y - 4; const c = layerCanvas(7, RES[7]), gr = c.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, rgba(mixc(A.sky[2], A.haze, 0.35), 0.95)); gr.addColorStop(1, rgba(mixc(col, A.sky[1], 0.25), 1));
    c.fillStyle = gr; c.fillRect(-10, y, W + 20, h);
    const t = performance.now() / 1000, sw = A.storm;
    c.fillStyle = rgba(A.sky[2], 0.28 + 0.2 * (1 - sw));
    for (let r = 3; r < h; r += 4 + r * 0.08) { const o = Math.sin(t * (0.6 + sw * 2) + r) * 20; c.fillRect(((r * 53) % 90) - 60 + o, y + r, W + 120, 0.6 + r * 0.01); }
    if (sw > 0.05) { c.fillStyle = rgba([220, 228, 235], 0.25 * sw); for (let k = 0; k < 30; k++) { const xx = ((k * 97 + t * 160) % (W + 40)) - 20; c.fillRect(xx, y + 2 + (k * 13 % h), 14, 1.2); } }
    c.globalCompositeOperation = 'destination-in'; c.fillStyle = m; c.fillRect(-10, y - 2, W + 20, h + 4);
    const y0 = Math.max(0, (bandY + offY) * DPR), sc = RES[7]; G.save(); G.setTransform(1, 0, 0, 1, 0, 0); G.drawImage(layers[7], 0, y0 * sc, layers[7].width, layers[7].height - y0 * sc, 0, y0, W * DPR, H * DPR - y0); G.restore();
  }
  function haze(y, h, c, a) { const g = G.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, rgba(c, 0)); g.addColorStop(1, rgba(c, a)); G.fillStyle = g; G.fillRect(0, y, W, h); }
  const STARS = Array.from({length: 90}, (_, k) => { const R = rnd(k * 977 + 13); return [R(), R() * 0.6, R() * 0.9 + 0.35, R()]; });
  let walkerX = null, walkFrame = 0;
  function draw(ctx, o) {
    G = ctx; W = o.W; HS = o.HS; H = o.H; DPR = o.DPR; offY = o.offY; cam = o.cam; look = o.look; kY = HS / 610;
    walkerX = o.walker; walkFrame = o.frame || 0;
    lights.length = 0; marks.length = 0;
    const A = atmos(cam), now = o.now;
    G.setTransform(DPR, 0, 0, DPR, 0, 0); G.clearRect(0, 0, W, H); G.setTransform(DPR, 0, 0, DPR, 0, offY * DPR);
    // небо
    const sk = G.createLinearGradient(0, 0, 0, BASE[3] * HS);
    sk.addColorStop(0, rgba(A.sky[0])); sk.addColorStop(0.55, rgba(A.sky[1])); sk.addColorStop(1, rgba(A.sky[2]));
    G.fillStyle = sk; G.fillRect(0, -offY, W, HS + 60 + offY);
    if (A.stars > 0.02) { G.fillStyle = '#F2F6F8'; for (const [x, y, r, ph] of STARS) { G.globalAlpha = A.stars * (0.35 + 0.35 * Math.sin(now / 900 + ph * 9)); G.beginPath(); G.arc(((x * W * 1.5 - cam * 3) % (W * 1.5) + W * 1.5) % (W * 1.5) - W * 0.25, y * HS, r * 0.7, 0, 7); G.fill(); } G.globalAlpha = 1; }
    const hh = ((A.hour % 24) + 24) % 24, hor = BASE[1] * HS;
    // звезда над Вифлеемом
    if (mixN(cam, s => s.star ? 1 : 0) > 0.3) { const x = W * 0.66, y = HS * 0.16; const rg = G.createRadialGradient(x, y, 0, x, y, 40 * kY); rg.addColorStop(0, 'rgba(255,248,225,.9)'); rg.addColorStop(1, 'rgba(255,248,225,0)'); G.fillStyle = rg; G.fillRect(x - 40 * kY, y - 40 * kY, 80 * kY, 80 * kY); }
    // солнце: встаёт слева, садится справа; луна ночью
    if (hh > 5.6 && hh < 18.9 && N[Math.round(cam)] && N[Math.round(cam)].tod !== 'dark') {
      const t = (hh - 5.8) / 12.8, x = W * (0.06 + 0.88 * t), y = hor - Math.sin(Math.PI * clamp(t, 0, 1)) * HS * 0.46 + 6 * kY;
      const r = 150 * kY, rg = G.createRadialGradient(x, y, 0, x, y, r); const warm = 1 - Math.sin(Math.PI * clamp(t, 0, 1));
      rg.addColorStop(0, 'rgba(255,' + (226 - 40 * warm | 0) + ',' + (170 - 70 * warm | 0) + ',' + (0.55 * (1 - A.storm)) + ')'); rg.addColorStop(1, 'rgba(255,210,150,0)'); G.fillStyle = rg; G.fillRect(x - r, y - r, r * 2, r * 2);
      G.fillStyle = 'rgba(255,' + (240 - 50 * warm | 0) + ',' + (205 - 90 * warm | 0) + ',' + (0.95 * (1 - A.storm * 0.8)) + ')'; G.beginPath(); G.arc(x, y, (7 + 3 * warm) * kY, 0, 7); G.fill();
    } else {
      const mh = hh >= 18.9 ? hh - 18.9 : hh + 5.1, t = mh / 10.7, x = W * (0.1 + 0.8 * t), y = hor - Math.sin(Math.PI * clamp(t, 0, 1)) * HS * 0.42;
      G.fillStyle = 'rgba(233,226,207,0.9)'; G.beginPath(); G.arc(x, y, 8 * kY, 0, 7); G.fill(); G.fillStyle = rgba(A.sky[0]); G.beginPath(); G.arc(x + 4.5 * kY, y - 3 * kY, 7 * kY, 0, 7); G.fill();
    }
    // облака (в бурю — тучи)
    const cl = 0.25 + A.storm * 0.75;
    for (let k = 0; k < 7; k++) { const R = rnd(k * 31 + 7); const x = ((R() * W * 2 - cam * SPv * 0.04 * (0.6 + R())) % (W * 2) + W * 2) % (W * 2) - W * 0.5, y = HS * (0.12 + R() * 0.25), r = (60 + R() * 90) * kY;
      const rg = G.createRadialGradient(x, y, 0, x, y, r); const cc = mixc(A.sky[1], A.storm > 0.3 ? [20, 26, 30] : A.sky[2], 0.5); rg.addColorStop(0, rgba(cc, 0.22 * cl)); rg.addColorStop(1, rgba(cc, 0)); G.fillStyle = rg; G.beginPath(); G.ellipse(x, y, r * 1.8, r * 0.5, 0, 0, 7); G.fill(); }
    // свет Преображения на вершине
    const gl = mixN(cam, s => s.glory ? 1 : 0); if (gl > 0.05) { const x = sx(Math.round(cam), F[2]) - 40 * kY, y = BASE[2] * HS - 80 * kY, r = 220 * kY; const rg = G.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(255,252,236,' + 0.75 * gl + ')'); rg.addColorStop(1, 'rgba(255,252,236,0)'); G.fillStyle = rg; G.fillRect(x - r, y - r, r * 2, r * 2); }
    // цвета планов: от дымки горизонта к «чернилам»
    const base = mixc(A.sky[1], A.sky[2], 0.35), ink = A.ink;
    const C = d => mixc(base, ink, Math.pow(d, 0.7));
    waterYv = BASE[4] * HS + 4 * kY + elev(cam) * 0.55 * kY;
    drawLayer(1, A, [C(0.18), C(0.26)], now); haze(BASE[1] * HS - 40 * kY, 110 * kY, A.haze, 0.35);
    drawLayer(2, A, [C(0.36), C(0.44)], now); haze(BASE[2] * HS - 20 * kY, 80 * kY, A.haze, 0.28);
    drawLayer(3, A, [C(0.56), C(0.64)], now); haze(BASE[3] * HS - 10 * kY, 60 * kY, A.haze, 0.2);
    drawWater(A, C(0.62));
    drawLayer(4, A, [C(0.74), C(0.8)], now);
    drawLayer(5, A, [C(0.97), mixc(ink, [0, 0, 0], 0.4)], now);
    // тропа: светлая кромка дороги под ногами
    G.beginPath(); for (let x = -4; x <= W + 6; x += 5) { const y = ridge(5, x) + 1.5 * kY; x < 0 ? G.moveTo(x, y) : G.lineTo(x, y); }
    G.strokeStyle = rgba(mixc(A.haze, A.sky[2], 0.5), 0.22 + 0.1 * (1 - A.glow)); G.lineWidth = 2.2 * kY; G.stroke();
    G.beginPath(); for (let x = -4; x <= W + 6; x += 5) { const y = ridge(5, x) + 7 * kY; x < 0 ? G.moveTo(x, y) : G.lineTo(x, y); }
    G.strokeStyle = rgba(mixc(A.haze, A.sky[2], 0.5), 0.08); G.lineWidth = 6 * kY; G.stroke();
    // дождь
    if (A.storm > 0.05) { G.strokeStyle = 'rgba(200,210,220,' + 0.28 * A.storm + ')'; G.lineWidth = 1; G.beginPath(); for (let k = 0; k < 90; k++) { const R = rnd(k * 13 + 1); const x = (R() * W + now * 0.35 * (1 + R())) % W, y = (R() * HS + now * 0.9) % HS; G.moveTo(x, y); G.lineTo(x - 6, y + 16); } G.stroke(); }
    // знак «пройдено, не открыто»
    for (const m of marks) { G.save(); G.globalAlpha = 0.7; G.lineWidth = 1; G.setLineDash([1.5, 1.5]); G.strokeStyle = 'rgba(242,246,248,0.6)'; G.beginPath(); G.arc(m.x, m.y, 8, 0, 7); G.stroke(); G.setLineDash([]); G.fillStyle = 'rgba(242,246,248,0.85)'; G.font = '700 10px Roboto,system-ui'; G.textAlign = 'center'; G.fillText('?', m.x, m.y + 3.5); G.restore(); }
    // передний план вне фокуса — поверх путника
    if (o.view !== 'cover') drawLayer(6, A, [mixc(ink, [0, 0, 0], 0.6), mixc(ink, [0, 0, 0], 0.7)], now);
  }
  window.PanoScene = {
    init, draw, onReady: f => ready === SIL.atlas ? f() : waiters.push(f),
    setSP: v => { SPv = v; }, setWalk: v => { WALK = v; },
    roadY: (x) => ridge(5, x), nearY: x => ridge(4, x),
    sky: i => { const a = atmos(i); return a; },
    colors: i => { const a = atmos(i), b = mixc(a.sky[2], a.sky[1], 0.45); return [rgba(mixc(b, a.ink, 0.5)), rgba(mixc(b, a.ink, 0.9))]; },
    scene: i => NS[i] && NS[i].id
  };
})();
