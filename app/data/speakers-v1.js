/* Кто говорит и кому — для «Действий со стихом». Пока размечена беседа у колодца (Ин 4:7–26).
   from/to — списки сущностей (может быть несколько людей или группа). */
window.BSA_SPEAKERS = (function () {
  var J = ['person:jesus-christ'], S = ['person:samaritan-woman'];
  var m = {};
  function set(vs, from, to) { vs.forEach(function (v) { m['JHN.4.' + v] = { from: from, to: to }; }); }
  set([7, 10, 13, 14, 16, 18, 21, 22, 23, 24, 26], J, S); // 4:17 смешанный: реплики обоих — не размечаем
  set([9, 11, 12, 15, 19, 20, 25], S, J);
  return m;
})();
