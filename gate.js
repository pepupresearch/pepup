/* Site-wide research-use-only (RUO) + 21+ acknowledgment gate.
   Included on every page. Shows a blocking overlay on first visit and
   remembers the acknowledgment in localStorage so it appears only once. */
(function () {
  var KEY = 'pepup_ruo_ack_v1';
  try {
    if (localStorage.getItem(KEY) === '1') return; // already acknowledged
  } catch (e) { /* localStorage unavailable — show gate anyway */ }

  // Lock scrolling immediately to avoid content flashing behind the gate.
  var rootEl = document.documentElement;
  rootEl.style.overflow = 'hidden';

  var css = '' +
    '#pepupGate{position:fixed;inset:0;z-index:99999;background:rgba(11,37,69,0.72);' +
    'display:flex;align-items:center;justify-content:center;padding:20px;' +
    "font-family:'Inter',system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}" +
    '#pepupGate .gcard{background:#fff;color:#0B2545;max-width:480px;width:100%;' +
    'border-radius:16px;padding:22px 20px;box-shadow:0 20px 60px rgba(0,0,0,.35);' +
    'max-height:90vh;overflow:auto}' +
    "#pepupGate h2{font-family:'Poppins','Inter',sans-serif;font-size:16px;margin:0 0 12px;color:#0B2545}" +
    '#pepupGate p{font-size:12.5px;color:#5B6B82;line-height:1.55;margin:0 0 12px}' +
    '#pepupGate .note{background:#F6F9FD;border:1px solid #E7ECF3;border-radius:10px;padding:10px 12px}' +
    '#pepupGate .gchk{display:flex;align-items:flex-start;gap:9px;margin:14px 0 4px}' +
    '#pepupGate .gchk input{margin-top:2px;width:16px;height:16px;flex:0 0 auto}' +
    '#pepupGate .gchk label{font-size:12.5px;color:#0B2545;font-weight:600;line-height:1.4}' +
    '#pepupGate .gact{display:flex;gap:10px;margin-top:16px}' +
    '#pepupGate .gact button{flex:1;border:none;border-radius:10px;padding:13px 8px;font-weight:700;font-size:13px;cursor:pointer}' +
    '#pepupGate .gleave{background:#EEF2F8;color:#5B6B82}' +
    '#pepupGate .gack{background:#003D98;color:#fff}' +
    '#pepupGate .gack:disabled{background:#B9C4D4;color:#fff;cursor:not-allowed}';

  var style = document.createElement('style');
  style.textContent = css;

  var overlay = document.createElement('div');
  overlay.id = 'pepupGate';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.innerHTML =
    '<div class="gcard">' +
      '<h2>Important</h2>' +
      '<p>The products on this site are for legitimate research use only. They are not intended for human consumption, and are not intended to diagnose, treat, cure, or prevent any disease.</p>' +
      '<p>By proceeding, you confirm that you are 21 years of age or older, understand these terms, and have a bona fide research purpose for purchasing these products.</p>' +
      '<p class="note">Note: Compounds are sold individually and do not include supplies (e.g., bacteriostatic water or syringes). Most are sold in powder form and require reconstitution with a suitable diluent prior to research.</p>' +
      '<div class="gchk">' +
        '<input type="checkbox" id="pepupGateCheck">' +
        '<label for="pepupGateCheck">I confirm I am 21+ and acknowledge the research-only terms.</label>' +
      '</div>' +
      '<div class="gact">' +
        '<button type="button" class="gleave" id="pepupGateLeave">Leave Site</button>' +
        '<button type="button" class="gack" id="pepupGateAck" disabled>I Acknowledge</button>' +
      '</div>' +
    '</div>';

  function mount() {
    (document.head || rootEl).appendChild(style);
    (document.body || rootEl).appendChild(overlay);

    var check = overlay.querySelector('#pepupGateCheck');
    var ack = overlay.querySelector('#pepupGateAck');
    var leave = overlay.querySelector('#pepupGateLeave');

    check.addEventListener('change', function () { ack.disabled = !check.checked; });
    leave.addEventListener('click', function () { window.location.href = 'https://www.google.com/'; });
    ack.addEventListener('click', function () {
      if (ack.disabled) return;
      try { localStorage.setItem(KEY, '1'); } catch (e) { /* ignore */ }
      overlay.remove();
      rootEl.style.overflow = '';
      if (document.body) document.body.style.overflow = '';
    });
  }

  if (document.body) {
    mount();
  } else {
    document.addEventListener('DOMContentLoaded', mount);
  }
})();
