/* PEP-UP cart + checkout. Adds products to a browser-stored cart and submits
   a research-materials request via Netlify Forms. Loaded on pricing.html. */
(function () {
  var CART_KEY = 'pepup_cart_v1';

  function getCart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } }
  function saveCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} }
  function priceNum(p) { var n = parseFloat(String(p == null ? '' : p).replace(/[^0-9.]/g, '')); return isNaN(n) ? 0 : n; }
  function money(n) { return '$' + n.toFixed(2); }
  function keyOf(it) { return (it.code && it.code !== '-') ? it.code + '|' + (it.strength || '') : (it.name || '') + '|' + (it.strength || ''); }

  function addToCart(item) {
    var c = getCart();
    var k = keyOf(item);
    var f = c.filter(function (x) { return keyOf(x) === k; })[0];
    if (f) { f.qty += 1; } else { c.push({ code: item.code || '', name: item.name || '', strength: item.strength || '', price: priceNum(item.price), qty: 1 }); }
    saveCart(c);
    updateCount();
    flashFab();
  }
  function setQty(k, delta) {
    var c = getCart();
    for (var i = 0; i < c.length; i++) {
      if (keyOf(c[i]) === k) { c[i].qty += delta; if (c[i].qty <= 0) c.splice(i, 1); break; }
    }
    saveCart(c); renderCart(); updateCount();
  }
  function removeItem(k) {
    saveCart(getCart().filter(function (x) { return keyOf(x) !== k; }));
    renderCart(); updateCount();
  }

  function cartCount() { return getCart().reduce(function (s, i) { return s + i.qty; }, 0); }
  function cartTotal() { return getCart().reduce(function (s, i) { return s + i.price * i.qty; }, 0); }

  function updateCount() {
    var el = document.getElementById('pc-cart-count');
    if (el) el.textContent = cartCount();
  }
  function flashFab() {
    var fab = document.getElementById('pcCartBtn');
    if (!fab) return;
    fab.classList.remove('pc-bump'); void fab.offsetWidth; fab.classList.add('pc-bump');
  }

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function renderCart() {
    var wrap = document.getElementById('pc-cart-items');
    var c = getCart();
    if (!wrap) return;
    if (!c.length) {
      wrap.innerHTML = '<p class="pc-empty">Your cart is empty. Tap “+ Add” on any product to start a request.</p>';
    } else {
      wrap.innerHTML = c.map(function (i) {
        var k = keyOf(i);
        var codeTag = (i.code && i.code !== '-') ? '<span class="pc-code">' + esc(i.code) + '</span>' : '';
        return '<div class="pc-item">' +
          '<div class="pc-item-main">' + codeTag + '<span class="pc-item-name">' + esc(i.name) + '</span>' +
          '<span class="pc-item-str">' + esc(i.strength) + '</span></div>' +
          '<div class="pc-item-right">' +
          '<div class="pc-qty"><button type="button" data-k="' + esc(k) + '" data-d="-1">−</button>' +
          '<span>' + i.qty + '</span>' +
          '<button type="button" data-k="' + esc(k) + '" data-d="1">+</button></div>' +
          '<span class="pc-item-price">' + money(i.price * i.qty) + '</span>' +
          '<button type="button" class="pc-item-x" data-k="' + esc(k) + '" data-remove="1" aria-label="Remove">&times;</button>' +
          '</div></div>';
      }).join('');
    }
    var sub = document.getElementById('pc-cart-subtotal');
    if (sub) sub.textContent = money(cartTotal());
    var btn = document.getElementById('pc-checkout-btn');
    if (btn) btn.disabled = !c.length;
  }

  // ---- modals ----
  function show(id) { var m = document.getElementById(id); if (m) m.style.display = 'flex'; }
  function hide(id) { var m = document.getElementById(id); if (m) m.style.display = 'none'; }

  window.pcOpenCart = function () { renderCart(); show('pcCartModal'); };
  window.pcCloseCart = function () { hide('pcCartModal'); };
  window.pcClearCart = function () { saveCart([]); renderCart(); updateCount(); };
  window.pcBackToCart = function () { hide('pcCheckoutModal'); pcOpenCart(); };
  window.pcCloseCheckout = function () { hide('pcCheckoutModal'); };

  window.pcOpenCheckout = function () {
    var c = getCart();
    if (!c.length) return;
    var lines = c.map(function (i) {
      return i.qty + '× ' + ((i.code && i.code !== '-') ? i.code + ' ' : '') + i.name + (i.strength && i.strength !== '—' ? ' ' + i.strength : '');
    }).join('\n');
    var rr = document.getElementById('pc-research-request');
    var ot = document.getElementById('pc-order-total');
    if (rr) rr.value = lines;
    if (ot) ot.value = money(cartTotal()) + ' (estimate, pending review)';
    // reset success/form visibility in case of re-open
    var form = document.getElementById('pcOrderForm');
    var success = document.getElementById('pc-checkout-success');
    if (form) form.style.display = '';
    if (success) success.style.display = 'none';
    hide('pcCartModal');
    show('pcCheckoutModal');
  };

  function wireForm() {
    var form = document.getElementById('pcOrderForm');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (typeof form.checkValidity === 'function' && !form.checkValidity()) { form.reportValidity(); return; }
      var btn = document.getElementById('pc-submit-btn');
      if (btn) { btn.disabled = true; btn.textContent = 'Submitting…'; }
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        form.style.display = 'none';
        var success = document.getElementById('pc-checkout-success');
        if (success) success.style.display = 'block';
        saveCart([]); updateCount();
      }).catch(function () {
        if (btn) { btn.disabled = false; btn.textContent = 'Submit research request'; }
        alert('Sorry, the request could not be submitted. Please check your connection and try again.');
      });
    });
  }

  // ---- delegated events ----
  function wireDelegation() {
    document.addEventListener('click', function (e) {
      var add = e.target.closest ? e.target.closest('.add-cart') : null;
      if (add) {
        addToCart({ code: add.getAttribute('data-code'), name: add.getAttribute('data-name'), strength: add.getAttribute('data-strength'), price: add.getAttribute('data-price') });
        return;
      }
      var t = e.target;
      if (t && t.hasAttribute && t.hasAttribute('data-k')) {
        var k = t.getAttribute('data-k');
        if (t.getAttribute('data-remove')) { removeItem(k); }
        else if (t.hasAttribute('data-d')) { setQty(k, parseInt(t.getAttribute('data-d'), 10)); }
      }
    });
    // close modal on overlay backdrop click
    ['pcCartModal', 'pcCheckoutModal'].forEach(function (id) {
      var m = document.getElementById(id);
      if (m) m.addEventListener('click', function (e) { if (e.target === m) m.style.display = 'none'; });
    });
  }

  function injectStyles() {
    var css =
      '#pcCartBtn.pc-fab{position:fixed;right:16px;bottom:16px;z-index:9000;background:#003D98;color:#fff;border:none;' +
      'border-radius:999px;padding:12px 18px;font-weight:700;font-size:15px;cursor:pointer;box-shadow:0 8px 24px rgba(0,61,152,.4);' +
      "font-family:'Poppins','Inter',sans-serif;display:flex;align-items:center;gap:8px}" +
      '#pcCartBtn #pc-cart-count{background:#4C8A12;border-radius:999px;min-width:20px;padding:0 6px;text-align:center;font-size:13px}' +
      '#pcCartBtn.pc-bump{animation:pcbump .3s ease}' +
      '@keyframes pcbump{0%{transform:scale(1)}50%{transform:scale(1.14)}100%{transform:scale(1)}}' +
      '.pc-overlay{position:fixed;inset:0;z-index:9500;background:rgba(11,37,69,.6);display:none;align-items:center;justify-content:center;padding:16px;' +
      "font-family:'Inter',system-ui,-apple-system,sans-serif}" +
      '.pc-modal{background:#fff;color:#0B2545;width:100%;max-width:440px;border-radius:16px;padding:18px 18px 16px;max-height:92vh;overflow:auto;box-shadow:0 24px 70px rgba(0,0,0,.4)}' +
      '.pc-modal-lg{max-width:560px}' +
      '.pc-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:10px}' +
      ".pc-modal-head h3{font-family:'Poppins','Inter',sans-serif;font-size:17px;margin:0;color:#0B2545}" +
      '.pc-sub{margin:2px 0 0;font-size:11.5px;color:#5B6B82;font-weight:600;letter-spacing:.02em}' +
      '.pc-x{background:none;border:none;font-size:26px;line-height:1;color:#5B6B82;cursor:pointer;padding:0 4px}' +
      '.pc-empty{color:#5B6B82;font-size:13px;text-align:center;padding:18px 0}' +
      '.pc-item{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #E7ECF3}' +
      '.pc-item-main{min-width:0}.pc-code{font-size:10.5px;font-weight:700;color:#5B6B82;background:#EEF2F8;border-radius:6px;padding:2px 6px;margin-right:6px}' +
      '.pc-item-name{font-weight:600;font-size:13.5px}.pc-item-str{display:block;font-size:11.5px;color:#5B6B82;margin-top:2px}' +
      '.pc-item-right{display:flex;align-items:center;gap:10px;white-space:nowrap}' +
      '.pc-qty{display:flex;align-items:center;gap:8px}' +
      '.pc-qty button{width:26px;height:26px;border-radius:8px;border:1px solid #D6DEEA;background:#F6F9FD;color:#0B2545;font-size:16px;font-weight:700;cursor:pointer;line-height:1}' +
      '.pc-item-price{font-weight:700;font-size:13.5px;min-width:56px;text-align:right}' +
      '.pc-item-x{background:none;border:none;color:#B23;font-size:20px;cursor:pointer;padding:0 2px}' +
      '.pc-cart-total{display:flex;justify-content:space-between;font-weight:800;font-size:15px;margin:12px 0 6px}' +
      '.pc-fineprint{font-size:11px;color:#5B6B82;line-height:1.5;margin:6px 0}' +
      '.pc-actions{display:flex;gap:10px;margin-top:12px}' +
      '.pc-btn{flex:1;border:none;border-radius:10px;padding:13px 10px;font-weight:700;font-size:13.5px;cursor:pointer}' +
      '.pc-primary{background:#4C8A12;color:#fff}.pc-primary:disabled{background:#AFC08E;cursor:not-allowed}' +
      '.pc-ghost{background:#EEF2F8;color:#0B2545}' +
      '.pc-clear{display:block;margin:10px auto 0;background:none;border:none;color:#B23;font-size:12px;cursor:pointer;text-decoration:underline}' +
      '.pc-sec{font-family:\'Poppins\',\'Inter\',sans-serif;font-weight:700;font-size:12.5px;color:#003D98;margin:16px 0 8px;padding-bottom:5px;border-bottom:1px solid #E7ECF3;text-transform:uppercase;letter-spacing:.04em}' +
      '.pc-field{margin-bottom:10px}.pc-field label{display:block;font-size:12px;font-weight:600;color:#0B2545;margin-bottom:4px}' +
      '.pc-field input,.pc-field select,.pc-field textarea{width:100%;box-sizing:border-box;border:1px solid #D6DEEA;border-radius:9px;padding:10px;font-size:13px;font-family:inherit;color:#0B2545;background:#fff}' +
      '.pc-field textarea[readonly],.pc-field input[readonly]{background:#F6F9FD;color:#3a4a63}' +
      '.pc-grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
      '.pc-check{display:flex;align-items:flex-start;gap:8px;font-size:12px;color:#0B2545;margin:8px 0;line-height:1.4}' +
      '.pc-check input{margin-top:2px;width:15px;height:15px;flex:0 0 auto}' +
      '.pc-hp{position:absolute;left:-9999px;height:0;overflow:hidden}' +
      '.pc-success{text-align:center;padding:10px 4px}.pc-success h3{color:#4C8A12;margin:6px 0 8px}' +
      ".pc-success p{font-size:13px;color:#0B2545;line-height:1.55;margin:0 0 16px}" +
      '@media(max-width:420px){.pc-grid2{grid-template-columns:1fr}}';
    var style = document.createElement('style');
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function init() {
    injectStyles();
    wireForm();
    wireDelegation();
    updateCount();
    // Allow other pages to deep-link into the cart (e.g. Stack Catalog -> pricing.html#cart)
    if (window.location.hash === '#cart' && getCart().length) { window.pcOpenCart(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
