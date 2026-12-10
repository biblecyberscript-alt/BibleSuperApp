// Портреты из конструктора персонажей BSA (векторные слои) для тех, у кого нет портрета в экспорте.
// node work/ctor_portraits.cjs → work/ctor_svg/<exportId>.svg ; растр — work/ctor_raster.py
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ctor = path.resolve(__dirname, '../../Персонажи карточек BSA/constructor');
const sb = {window: {}}; for (const f of ['data/assets_lp.js', 'avatar.js']) vm.runInNewContext(fs.readFileSync(path.join(ctor, f), 'utf8'), sb);
const R = sb.window.BSA_AVATAR;
const MAP = {'wedding-master': 'cana-steward', 'cana-bridegroom': 'cana-groom', 'royal-official-capernaum': 'royal-official', 'official-son': 'official-son',
  'woman-adultery': 'adultery-woman', 'temple-officer-jesus': 'temple-officer', 'soldier-pierced-side': 'roman-soldier'};
for (const [seed, id] of Object.entries(MAP)) {
  const p = JSON.parse(fs.readFileSync(path.join(ctor, 'work/seed', seed + '.json'), 'utf8'));
  fs.writeFileSync(path.join(__dirname, 'ctor_svg', id + '.svg'), R.render(R.resolveLook(p, p.ages && p.ages[0])));
}
console.log(Object.keys(MAP).length);
