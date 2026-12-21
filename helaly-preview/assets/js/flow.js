/* booking -> payment -> confirmation -> receipt (demo, client side only) */
(function () {
  var KEY = 'helaly_booking';
  var DEFAULTS = {
    unit: 'استوديو — جامعة الدول العربية (المهندسين)',
    checkin: '2026-12-20', checkout: '2026-12-25', guests: '3',
    arrival: 'مساءً (6 – 10 م)', name: 'محمد سعيد', phone: '+20 100 123 4567',
    total: '17,750', ref: 'HLY-482913', method: 'InstaPay'
  };
  function read() { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(o) { try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var data = read() || {};
  var d = {};
  Object.keys(DEFAULTS).forEach(function (k) { d[k] = data[k] || DEFAULTS[k]; });

  /* booking form -> payment */
  var form = document.querySelector('[data-booking-form]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var unit = form.querySelector('#b-unit');
      var guests = form.querySelector('#b-guests');
      var arrival = form.querySelector('#b-arrival');
      var out = {
        unit: unit ? unit.options[unit.selectedIndex].text : DEFAULTS.unit,
        checkin: (form.querySelector('#b-in') || {}).value || DEFAULTS.checkin,
        checkout: (form.querySelector('#b-out') || {}).value || DEFAULTS.checkout,
        guests: guests ? guests.value : DEFAULTS.guests,
        arrival: arrival ? arrival.value : DEFAULTS.arrival,
        name: (form.querySelector('#b-name') || {}).value || '',
        phone: (form.querySelector('#b-phone') || {}).value || '',
        email: (form.querySelector('#b-email') || {}).value || '',
        notes: (form.querySelector('#b-notes') || {}).value || '',
        total: '17,750',
        ref: 'HLY-' + Math.floor(100000 + Math.random() * 899999)
      };
      save(out);
      window.location.href = 'payment.html';
    });
  }

  /* fill every marked field, wherever it sits */
  document.querySelectorAll('[data-flow]').forEach(function (el) {
    var k = el.getAttribute('data-flow');
    if (d[k]) el.textContent = d[k];
  });
  document.querySelectorAll('[data-flow-ref]').forEach(function (el) { el.textContent = d.ref; });

  /* payment -> confirmation */
  var pay = document.querySelector('[data-pay-form]');
  if (pay) {
    pay.addEventListener('submit', function (e) {
      e.preventDefault();
      var chosen = pay.querySelector('input[name="method"]:checked');
      var next = Object.assign({}, d, { method: chosen ? chosen.getAttribute('data-label') : 'InstaPay' });
      save(next);
      window.location.href = 'booking-confirm.html';
    });
  }

  /* receipt: commission block only in broker mode */
  var rows = document.querySelector('[data-commission-rows]');
  if (rows) {
    var cfg = window.HELALY_CONFIG || {};
    var btns = document.querySelectorAll('[data-mode-btn]');
    function setMode(mode) {
      rows.hidden = mode !== 'broker';
      document.querySelectorAll('[data-mode-note]').forEach(function (n) { n.hidden = mode === 'broker'; });
      btns.forEach(function (b) {
        var on = b.getAttribute('data-mode-btn') === mode;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.classList.toggle('is-on', on);
      });
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.getAttribute('data-mode-btn')); });
    });
    setMode(data.mode || cfg.receiptMode || 'operator');
  }
})();
