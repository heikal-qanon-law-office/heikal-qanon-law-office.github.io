(function () {
  var root = document.querySelector('[data-listing]');
  if (!root) return;
  var note = document.querySelector('[data-count-note]');
  if (note) { note.setAttribute('aria-live', 'polite'); }
  var groups = {};
  Array.prototype.forEach.call(document.querySelectorAll('.filters [data-group]'), function (group) {
    var key = group.getAttribute('data-group');
    groups[key] = 'all';
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) return;
      groups[key] = btn.getAttribute('data-value');
      Array.prototype.forEach.call(group.querySelectorAll('.chip'), function (c) {
        c.setAttribute('aria-pressed', c === btn ? 'true' : 'false');
      });
      apply();
    });
    group.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var chips = Array.prototype.slice.call(group.querySelectorAll('.chip'));
      var i = chips.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      var next = chips[(i + (e.key === 'ArrowLeft' ? 1 : -1) + chips.length) % chips.length];
      next.focus();
    });
  });
  function apply() {
    var cards = Array.prototype.slice.call(root.querySelectorAll('.unit-card'));
    var shown = 0;
    root.setAttribute('data-loading', '');
    setTimeout(function () { root.removeAttribute('data-loading'); }, 180);
    cards.forEach(function (card) {
      var ok = true;
      Object.keys(groups).forEach(function (k) {
        if (groups[k] !== 'all' && card.getAttribute('data-f-' + k) !== groups[k]) ok = false;
      });
      card.hidden = !ok;
      if (ok) shown++;
    });
    var old = root.querySelector('.empty-note');
    if (old) old.parentNode.removeChild(old);
    if (!shown) {
      var d = document.createElement('div');
      d.className = 'empty-note';
      d.innerHTML = 'مفيش وحدات مطابقة للفلترة دي.<br><a class="btn btn-ghost" href="contact.html" style="margin-top:16px">كلّمنا وندور لك على البديل</a>';
      root.appendChild(d);
    }
    if (note) note.textContent = shown ? ('عدد النتائج: ' + shown + ' وحدة') : 'مفيش نتائج مطابقة';
    var barCount = document.querySelector('.listing-bar .count');
    if (barCount) barCount.textContent = shown ? (shown + ' وحدة معروضة') : 'مفيش نتائج';
  }
  /* mobile action bar */
  var bar = document.createElement('div');
  bar.className = 'listing-bar';
  bar.innerHTML = '<span class="count"></span><a class="btn btn-wa" href="https://wa.me/201000000000?text=' + encodeURIComponent('السلام عليكم، عايز أعرف الوحدات المتاحة') + '" target="_blank" rel="noopener">واتساب</a><a class="btn btn-gold" href="contact.html">اطلب معاينة</a>';
  document.body.appendChild(bar);
  document.body.classList.add('has-listing-bar');
  apply();
})();
