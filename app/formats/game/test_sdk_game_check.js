check('Заместитель Пилата: экран, действия и сохранение по главам', () => {
  const store = memory(), b = boot(store);
  assert.equal(b.command(game, 'act', {chapterId, action: {t: 'tap'}}), false);
  b.demo.readAll();
  let section = page(b, 'game', {chapterId}).sections[0];
  assert.deepEqual(section.scales.map(m => m.label), ['Начальство', 'Казна', 'Порядок', 'Общины']);
  assert.equal(section.screen.kind, 'doc');
  assert.equal(b.command(game, 'act', {chapterId, action: {t: 'ledger', checked: []}}), false);
  assert.equal(b.command(game, 'act', {chapterId, action: {t: 'tap'}}), true);
  section = page(b, 'game', {chapterId}).sections[0];
  assert.equal(section.screen.kind, 'card');
  assert.ok(section.screen.who.portrait);
  const restored = boot(store);
  assert.equal(page(restored, 'game', {chapterId: 'JHN.5'}).sections[0].screen.kind, 'doc');
  restored.setEnabled(dossier, false);
  assert.equal(page(restored, 'game', {chapterId}), undefined);
  restored.setEnabled(dossier, true);
  assert.equal(page(restored, 'game', {chapterId}).sections[0].screen.kind, 'card');
  for (let n = 0; !page(restored, 'game', {chapterId}).sections[0].finished; n++) {
    assert.ok(n < 400);
    assert.ok(restored.command(game, 'choose', {chapterId, choice: 'no'}));
  }
  assert.equal(page(restored, 'game', {chapterId}).sections[0].screen.kind, 'finale');
});
