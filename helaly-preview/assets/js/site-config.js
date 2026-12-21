/* ============================================================
   ملف الإعداد الوحيد — عدّل الأرقام هنا مرة واحدة تظهر في كل الموقع
   ============================================================ */
window.HELALY_CONFIG = {
  brandAr: 'HELALY STAYS',
  legalNameAr: 'شركة الهلالي للتسويق العقاري',
  legalNameEn: 'Helaly Real Estate Marketing',
  cr: '—',
  taxCard: '—',
  brokerReg: '—',
  holidayLicence: '—',
  buildingPermit: '—',
  phone: '—',
  phoneDisplay: '—',
  email: 'elhelaly.realestate@gmail.com',
  addressAr: 'جامعة الدول العربية — المهندسين، الجيزة',
  vatRate: 14,
  cashLimit: 10000,
  corpDiscount: 5,
  bankName: '—',
  iban: '—',
  instapay: '—',
  wallet: '—',
  approvalDate: '—',
  approvalRef: '—',
  currency: 'ج.م',
  receiptMode: 'operator'   /* operator = إقامة فقط · broker = إقامة + عمولة وساطة */
};
(function () {
  var c = window.HELALY_CONFIG;
  if (!c) return;
  var map = {
    legalName: c.legalNameAr, legalNameEn: c.legalNameEn,
    cr: c.cr, taxCard: c.taxCard, brokerReg: c.brokerReg,
    holidayLicence: c.holidayLicence, buildingPermit: c.buildingPermit,
    phone: c.phoneDisplay, email: c.email, address: c.addressAr,
    vat: c.vatRate + '%', cashLimit: c.cashLimit.toLocaleString('en-US'),
    corpDiscount: c.corpDiscount + '%', bank: c.bankName, iban: c.iban,
    instapay: c.instapay, wallet: c.wallet,
    approvalDate: c.approvalDate, approvalRef: c.approvalRef
  };
  var ltr = { phone: 1, email: 1, iban: 1, instapay: 1, wallet: 1 };
  document.querySelectorAll('[data-cfg]').forEach(function (el) {
    var k = el.getAttribute('data-cfg');
    if (map[k] === undefined) return;
    el.textContent = map[k];
    if (ltr[k]) { el.setAttribute('dir', 'ltr'); el.style.unicodeBidi = 'isolate'; }
  });
})();
