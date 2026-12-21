(function () {
  'use strict';

  var isEN = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var L = isEN ? {
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    week: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    night: 'night', nights: 'nights',
    areaNote: function (label, n) { return 'Area: ' + label + ' — ' + n + ' unit(s) shown.'; },
    pickDates: 'Choose your arrival and departure dates first.',
    acceptTerms: 'Please accept the terms before sending.',
    waOpened: 'WhatsApp opened with your booking details ready to send. The number in this prototype is temporary.',
    contactDemo: 'Prototype form: nothing is sent or stored. Once connected, this reaches the company inbox.',
    waHeader: 'Booking request — HELALY STAYS',
    unit: 'Unit', checkin: 'Arrival', checkout: 'Departure', nightsLabel: 'Nights', guestsLabel: 'Guests',
    rate: 'Nightly rate', total: 'Estimated total', name: 'Name', phone: 'Mobile', email: 'Email', notes: 'Notes',
    areas: { 'mohandessin': 'Mohandessin', 'arab-league': 'Arab League St', 'minya': 'Minya — Nile Corniche' }
  } : {
    months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    week: ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'],
    night: 'ليلة', nights: 'ليالي',
    areaNote: function (label, n) { return 'المنطقة: ' + label + ' — ' + n + ' وحدة معروضة.'; },
    pickDates: 'اختار تاريخ الوصول والمغادرة الأول.',
    acceptTerms: 'محتاج توافق على الشروط الأول قبل ما نبعت الطلب.',
    waOpened: 'فتحنا واتساب برسالة جاهزة فيها تفاصيل الحجز. ابعت الرسالة وهنرد عليك بالتأكيد. الرقم في النسخة دي تجريبي.',
    contactDemo: 'نموذج تجريبي: الرسالة مش بتتبعت ولا بتتحفظ. بعد ربط الموقع، الرسالة هتوصل لبريد الشركة.',
    waHeader: 'طلب حجز — HELALY STAYS',
    unit: 'الوحدة', checkin: 'الوصول', checkout: 'المغادرة', nightsLabel: 'عدد الليالي', guestsLabel: 'عدد الأفراد',
    rate: 'سعر الليلة', total: 'الإجمالي التقديري', name: 'الاسم', phone: 'الموبايل', email: 'الإيميل', notes: 'ملاحظات',
    areas: { 'mohandessin': 'المهندسين', 'arab-league': 'جامعة الدول العربية', 'minya': 'المنيا — كورنيش النيل' }
  };
  var WA_NUMBER = '201000000000'; // placeholder — replaced by the real booking number

  /* ---------- mobile nav ---------- */
  var burger = document.querySelector('[data-burger]');
  var nav = document.querySelector('[data-nav]');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---------- units filter ---------- */
  var chips = document.querySelectorAll('[data-filter]');
  var cards = document.querySelectorAll('[data-units] .unit-card');
  var note = document.getElementById('filter-note');

  function applyFilter(value) {
    var shown = 0;
    cards.forEach(function (card) {
      var match = value === 'all' || card.getAttribute('data-area') === value;
      card.style.display = match ? '' : 'none';
      if (match) shown++;
    });
    chips.forEach(function (chip) {
      chip.setAttribute('aria-pressed', chip.getAttribute('data-filter') === value ? 'true' : 'false');
    });
    if (note) {
      if (value === 'all') { note.hidden = true; note.textContent = ''; }
      else { note.hidden = false; note.textContent = L.areaNote(L.areas[value] || '', shown); }
    }
  }

  if (chips.length) {
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () { applyFilter(chip.getAttribute('data-filter')); });
    });
    var params = new URLSearchParams(window.location.search);
    var area = params.get('area');
    if (area && L.areas[area]) applyFilter(area);
  }

  /* ---------- gallery ---------- */
  var gallery = document.querySelector('[data-gallery]');
  if (gallery) {
    var mainLabel = gallery.querySelector('[data-gallery-main]');
    var thumbs = gallery.querySelectorAll('.thumbs button');
    thumbs.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        thumbs.forEach(function (b) { b.setAttribute('aria-current', 'false'); });
        btn.setAttribute('aria-current', 'true');
        if (mainLabel) mainLabel.textContent = isEN ? ('Unit photo ' + (i + 1)) : ('صورة الوحدة ' + ['١', '٢', '٣', '٤'][i]);
      });
    });
  }

  /* ---------- availability calendar ---------- */
  var cal = document.querySelector('[data-cal]');
  if (cal) {
    var grid = cal.querySelector('[data-cal-grid]');
    var title = cal.querySelector('[data-cal-title]');
    var offset = 0;
    var today = new Date();
    var todayKey = today.getFullYear() * 100 + today.getMonth();

    var render = function () {
      var base = new Date(today.getFullYear(), today.getMonth() + offset, 1);
      var y = base.getFullYear(), m = base.getMonth();
      title.textContent = L.months[m] + ' ' + y;
      var html = L.week.map(function (w) { return '<div class="wd">' + w + '</div>'; }).join('');
      var first = new Date(y, m, 1).getDay();
      for (var b = 0; b < first; b++) html += '<div></div>';
      var days = new Date(y, m + 1, 0).getDate();
      var bookedSet = [2, 3, 7, 11, 12, 16, 20, 21, 25, 28];
      for (var d = 1; d <= days; d++) {
        var isBooked = bookedSet.indexOf((d + offset * 3) % 29) > -1;
        var isPast = (y * 100 + m) === todayKey && d < today.getDate();
        var cls = isPast ? 'past' : (isBooked ? 'booked' : 'free');
        html += '<div class="day ' + cls + '">' + d + '</div>';
      }
      grid.innerHTML = html;
    };
    cal.querySelector('[data-cal-prev]').addEventListener('click', function () { offset = Math.max(0, offset - 1); render(); });
    cal.querySelector('[data-cal-next]').addEventListener('click', function () { offset = Math.min(5, offset + 1); render(); });
    render();
  }

  /* ---------- booking summary ---------- */
  var booking = document.querySelector('[data-booking-form]');
  if (booking) {
    var unitSel = booking.querySelector('[data-sum-unit]');
    var inEl = booking.querySelector('[data-sum-in]');
    var outEl = booking.querySelector('[data-sum-out]');
    var guestsEl = booking.querySelector('[data-sum-guests]');
    var out = {
      unit: booking.querySelector('[data-sum="unit"]'),
      in: booking.querySelector('[data-sum="in"]'),
      out: booking.querySelector('[data-sum="out"]'),
      nights: booking.querySelector('[data-sum="nights"]'),
      rate: booking.querySelector('[data-sum="rate"]'),
      clean: booking.querySelector('[data-sum="clean"]'),
      total: booking.querySelector('[data-sum="total"]')
    };
    var CLEAN = 250;
    var fmt = function (n) { return n.toLocaleString('en-US'); };
    var parse = function (el) { return el.value ? new Date(el.value + 'T12:00:00') : null; };
    var pretty = function (d) { return d ? d.getDate() + ' ' + L.months[d.getMonth()] + ' ' + d.getFullYear() : '—'; };

    var update = function () {
      var opt = unitSel.options[unitSel.selectedIndex];
      var rate = parseInt(opt.getAttribute('data-rate'), 10) || 0;
      out.unit.textContent = opt.textContent.split(' — ')[0];
      var ci = parse(inEl), co = parse(outEl);
      out.in.textContent = pretty(ci);
      out.out.textContent = pretty(co);
      var nights = (ci && co) ? Math.round((co - ci) / 86400000) : 0;
      if (nights > 0) {
        out.nights.textContent = nights + ' ' + (nights === 1 ? L.night : L.nights);
        out.total.textContent = (isEN ? 'Set on confirmation' : 'يُحدَّد عند التأكيد');
      } else {
        out.nights.textContent = '—';
        out.total.textContent = '—';
      }
      out.rate.textContent = (isEN ? 'Set on confirmation' : 'يُحدَّد عند التأكيد');
      out.clean.textContent = (isEN ? 'Set on confirmation' : 'يُحدَّد عند التأكيد');
    };

    var presetUnit = new URLSearchParams(window.location.search).get('unit');
    if (presetUnit && Array.prototype.some.call(unitSel.options, function (o) { return o.value === presetUnit; })) {
      unitSel.value = presetUnit;
    }

    [unitSel, inEl, outEl, guestsEl].forEach(function (el) { el.addEventListener('change', update); });
    inEl.addEventListener('change', function () {
      if (inEl.value) {
        var d = new Date(inEl.value + 'T12:00:00');
        d.setDate(d.getDate() + 1);
        outEl.min = d.toISOString().slice(0, 10);
        if (outEl.value && outEl.value <= inEl.value) outEl.value = outEl.min;
      }
      update();
    });
    update();

    booking.addEventListener('submit', function (e) {
      e.preventDefault();
      var notice = booking.querySelector('[data-notice]');
      var terms = booking.querySelector('input[name="terms"]');
      notice.classList.add('show');
      if (!inEl.value || !outEl.value) { notice.textContent = L.pickDates; return; }
      if (!terms.checked) { notice.textContent = L.acceptTerms; return; }
      var opt = unitSel.options[unitSel.selectedIndex];
      var rate = parseInt(opt.getAttribute('data-rate'), 10) || 0;
      var ci = parse(inEl), co = parse(outEl);
      var nights = Math.round((co - ci) / 86400000);
      var total = nights * rate + CLEAN;
      var val = function (sel) { var el = booking.querySelector(sel); return el ? el.value : ''; };
      var cur = isEN ? ' EGP' : ' ج.م';
      var lines = [
        L.waHeader,
        L.unit + ': ' + opt.textContent,
        L.checkin + ': ' + pretty(ci),
        L.checkout + ': ' + pretty(co),
        L.nightsLabel + ': ' + nights,
        L.guestsLabel + ': ' + guestsEl.value,
        L.rate + ': ' + (isEN ? 'Set on confirmation' : 'يُحدَّد عند التأكيد'),
        L.total + ': ' + (isEN ? 'Set on confirmation' : 'يُحدَّد عند التأكيد')
      ];
      if (val('#b-name')) lines.push(L.name + ': ' + val('#b-name'));
      if (val('#b-phone')) lines.push(L.phone + ': ' + val('#b-phone'));
      if (val('#b-email')) lines.push(L.email + ': ' + val('#b-email'));
      if (val('#b-notes')) lines.push(L.notes + ': ' + val('#b-notes'));
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      notice.textContent = L.waOpened;
    });
  }

  /* ---------- contact form ---------- */
  var contact = document.querySelector('[data-contact-form]');
  if (contact) {
    contact.addEventListener('submit', function (e) {
      e.preventDefault();
      var notice = contact.querySelector('[data-notice]');
      notice.classList.add('show');
      notice.textContent = L.contactDemo;
    });
  }

  /* ---------- home search dates ---------- */
  var homeIn = document.getElementById('q-in');
  var homeOut = document.getElementById('q-out');
  if (homeIn && homeOut) {
    homeIn.addEventListener('change', function () {
      if (homeIn.value) {
        var d = new Date(homeIn.value + 'T12:00:00');
        d.setDate(d.getDate() + 1);
        homeOut.min = d.toISOString().slice(0, 10);
        if (homeOut.value && homeOut.value <= homeIn.value) homeOut.value = homeOut.min;
      }
    });
  }
})();

/* ---------- craft layer: quiet reveal on scroll, header state ---------- */
(function(){
  var head = document.querySelector('.site-head');
  function onScroll(){ if(head) head.classList.toggle('scrolled', window.scrollY > 14); }
  onScroll(); window.addEventListener('scroll', onScroll, {passive:true});

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  var sel = '.section-head,.why-item,.landmark,.unit-card,.quote,.travel,.search-card,.page-head,.two-col>*,.strip .wrap>*,.block,.panel';
  var els = [].slice.call(document.querySelectorAll(sel));
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, {rootMargin:'0px 0px -6% 0px', threshold:0.06});

  els.forEach(function(el, i){
    if (el.closest('.hero')) return;
    el.classList.add('reveal');
    el.style.transitionDelay = (Math.min(i % 5, 4) * 70) + 'ms';
    io.observe(el);
  });
})();

/* ---------- optional add-ons on the booking form ---------- */
(function () {
  var form = document.querySelector('[data-booking-form]');
  if (!form) return;
  var out = form.querySelector('[data-sum="addons"]');
  var boxes = form.querySelectorAll('[data-addon]');
  if (!out || !boxes.length) return;
  var empty = out.textContent;
  function upd() {
    var names = [];
    boxes.forEach(function (b) { if (b.checked) names.push(b.getAttribute('data-addon-name')); });
    out.textContent = names.length ? names.join('، ') + ' — عند الطلب' : empty;
  }
  boxes.forEach(function (b) { b.addEventListener('change', upd); });
  upd();
})();

/* ---------- unit cinema block ---------- */
(function () {
  document.querySelectorAll('.cinema').forEach(function (box) {
    var vids = box.querySelectorAll('[data-cinema]');
    var btn = box.querySelector('[data-cinema-btn]');
    function playing(on) {
      box.classList.toggle('is-playing', on);
      if (btn) btn.setAttribute('aria-hidden', on ? 'true' : 'false');
    }
    vids.forEach(function (v) {
      v.addEventListener('play', function () {
        vids.forEach(function (o) { if (o !== v) o.pause(); });
        playing(true);
      });
      v.addEventListener('pause', function () { playing(false); });
      v.addEventListener('ended', function () { playing(false); });
      v.addEventListener('click', function () { if (!v.paused) v.pause(); });
    });
    if (btn) btn.addEventListener('click', function () {
      var v = Array.prototype.find.call(vids, function (o) { return o.offsetParent !== null; }) || vids[0];
      if (v) { v.play(); }
    });
  });
})();
