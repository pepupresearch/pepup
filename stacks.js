/* Stack Catalog. Renders curated peptide stacks whose products, mg options,
   and prices are drawn from the real Product Library catalog, and adds the
   selected variants to the shared cart (pepup_cart_v1). */
(function () {
  var CART_KEY = 'pepup_cart_v1';
  var DISCOUNT = 0.10; // 10% bundle discount when adding an entire stack
  function round2(n) { return Math.round(n * 100) / 100; }

  // Products available in the catalog, grouped by name -> mg options.
  var PRODUCTS = {
    'BPC-157': [{ code: 'BC10', strength: '10mg', price: 35 }, { code: 'BC20', strength: '20mg', price: 65 }],
    'TB500': [{ code: 'TB10', strength: '10mg', price: 44 }, { code: 'TB20', strength: '20mg', price: 80 }],
    'GHK-Cu': [{ code: 'GKc50', strength: '50mg', price: 28 }, { code: 'GKc100', strength: '100mg', price: 50 }],
    'MOTS-C': [{ code: 'MC10', strength: '10mg', price: 35 }, { code: 'MC20', strength: '20mg', price: 70 }],
    'SS-31': [{ code: '3110', strength: '10mg', price: 60 }],
    'AOD-9604': [{ code: 'AD5', strength: '5mg', price: 48 }],
    'Tesamorelin': [{ code: 'TA10', strength: '10mg', price: 44 }, { code: 'TA20', strength: '20mg', price: 75 }],
    'IPA/CJC-1295 No DAC': [{ code: 'CJP10', strength: '5mg/5mg', price: 44 }, { code: 'CJP20', strength: '10mg/10mg', price: 80 }],
    'Semax': [{ code: 'SMX10', strength: '10mg', price: 35 }],
    'Selank': [{ code: 'SLK5', strength: '5mg', price: 35 }],
    'Epitalon': [{ code: 'EPT10', strength: '10mg', price: 35 }]
  };

  // Stack definitions. `items` are catalog product names; `out` are named but
  // not currently stocked (shown for context, excluded from "add all").
  var STACKS = [
    {
      id: 'alpha-reset', icon: '🔥', title: 'The Alpha Reset', sub: 'Metabolic Flex + Fat Loss',
      items: ['MOTS-C', 'AOD-9604', 'SS-31'], out: ['Retatrutide (GLP-3)'],
      why: 'RETA resets hunger signaling and partitions nutrients; MOTS-C flips AMPK and insulin sensitivity; SS-31 stabilizes mitochondria under load; AOD targets fat cells directly.',
      result: 'Less food noise, better energy, visible midsection changes without crashing performance.'
    },
    {
      id: 'ironclad-recovery', icon: '🛡️', title: 'Ironclad Recovery', sub: 'Pain-Proof + Rebuild',
      items: ['BPC-157', 'TB500', 'GHK-Cu'],
      why: 'BPC repairs tendon/gut/nerve; TB-500 mobilizes actin for faster tissue migration; GHK-Cu remodels collagen.',
      result: 'Pain down, training up. Guys stop “protecting” the bad shoulder/knee and start progressing again.'
    },
    {
      id: 'hard-to-kill-recomp', icon: '📈', title: 'Hard-to-Kill Recomp', sub: 'Lean Mass + Cut Fat',
      items: ['Tesamorelin', 'IPA/CJC-1295 No DAC'],
      why: 'Tesa delivers a strong GH spike; Ipa extends and complements the pulse; CJC raises baseline GH tone.',
      result: 'Sleep deeper, wake tighter. Less visceral fat with muscle hardness preserved.'
    },
    {
      id: 'deep-work-neuro', icon: '🧠', title: 'Deep Work Neuro', sub: 'Focus + Calm + Output',
      items: ['Semax', 'Selank', 'Epitalon'],
      why: 'Semax turns up BDNF/dopamine (focus), Selank stabilizes GABA/glutamate (calm), Epitalon improves sleep rhythm (recovery).',
      result: 'You stop fighting your mind and your day starts aligning with your calendar again.'
    }
  ];

  function money(n) { return '$' + n.toFixed(2); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function getCart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } }
  function saveCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} }
  function keyOf(it) { return (it.code && it.code !== '-') ? it.code + '|' + (it.strength || '') : (it.name || '') + '|' + (it.strength || ''); }

  function selectedOption(stackId, name) {
    var opts = PRODUCTS[name];
    if (opts.length === 1) return opts[0];
    var sel = document.getElementById('opt-' + stackId + '-' + slug(name));
    var i = sel ? parseInt(sel.value, 10) : 0;
    return opts[i] || opts[0];
  }
  function slug(s) { return s.replace(/[^A-Za-z0-9]+/g, '-'); }

  function stackTotal(stack) {
    return stack.items.reduce(function (sum, name) { return sum + selectedOption(stack.id, name).price; }, 0);
  }
  function stackBundle(stack) { return round2(stackTotal(stack) * (1 - DISCOUNT)); }

  function updateTotal(stack) {
    var el = document.getElementById('total-' + stack.id);
    if (el) el.innerHTML = totalHtml(stack);
  }
  function totalHtml(stack) {
    var sub = stackTotal(stack);
    return '<span class="st-was">' + money(sub) + '</span> <span class="st-now">' + money(stackBundle(stack)) + '</span>';
  }

  function addStack(stack) {
    var cart = getCart();
    var added = 0;
    stack.items.forEach(function (name) {
      var opt = selectedOption(stack.id, name);
      var item = { code: opt.code, name: name, strength: opt.strength, price: round2(opt.price * (1 - DISCOUNT)), qty: 1 };
      var k = keyOf(item);
      var found = cart.filter(function (x) { return keyOf(x) === k; })[0];
      if (found) { found.qty += 1; found.price = item.price; } else cart.push(item);
      added++;
    });
    saveCart(cart);
    updateCartCount();
    var note = document.getElementById('added-' + stack.id);
    if (note) {
      note.style.display = 'block';
      note.innerHTML = 'Added ' + added + ' item' + (added === 1 ? '' : 's') + ' at 10% bundle pricing. ' +
        '<a href="pricing.html#cart">Review cart &amp; checkout &rarr;</a>';
    }
  }

  function cartCount() { return getCart().reduce(function (s, i) { return s + (i.qty || 0); }, 0); }
  function updateCartCount() {
    var el = document.getElementById('fab-cart-count');
    if (el) el.textContent = cartCount();
  }

  function rowHtml(stackId, name) {
    var opts = PRODUCTS[name];
    var right;
    if (opts.length === 1) {
      right = '<span class="sr-fixed">' + esc(opts[0].strength) + ' · ' + money(opts[0].price) + '</span>';
    } else {
      right = '<select id="opt-' + stackId + '-' + slug(name) + '" data-stack="' + stackId + '">' +
        opts.map(function (o, i) { return '<option value="' + i + '">' + esc(o.strength) + ' — ' + money(o.price) + '</option>'; }).join('') +
        '</select>';
    }
    var code = opts.length === 1 ? '<span class="sr-code">' + esc(opts[0].code) + '</span>' : '';
    return '<div class="stack-row"><span class="sr-name">' + esc(name) + code + '</span>' + right + '</div>';
  }

  function outRowHtml(name) {
    return '<div class="stack-row sr-out"><span class="sr-name">' + esc(name) + '</span>' +
      '<span class="sr-note">Pricing on request</span></div>';
  }

  function render() {
    var root = document.getElementById('stacks-root');
    if (!root) return;
    root.innerHTML = STACKS.map(function (s) {
      var rows = s.items.map(function (n) { return rowHtml(s.id, n); }).join('');
      var outRows = (s.out || []).map(outRowHtml).join('');
      return '<div class="stack-card" id="' + s.id + '">' +
        '<div class="stack-title"><span>' + s.icon + '</span><span>' + esc(s.title) + '</span></div>' +
        (s.sub ? '<div class="stack-sub">' + esc(s.sub) + '</div>' : '') +
        rows + outRows +
        (s.why ? '<div class="stack-info"><span class="lbl">Why it works</span>' + esc(s.why) + '</div>' : '') +
        (s.result ? '<div class="stack-info"><span class="lbl">Result</span>' + esc(s.result) + '</div>' : '') +
        '<div class="stack-total"><span>Stack total <span class="st-badge">10% bundle</span></span><span id="total-' + s.id + '">' + totalHtml(s) + '</span></div>' +
        '<button type="button" class="btn btn-primary stack-add" data-add="' + s.id + '">Add entire stack (10% off)</button>' +
        '<div class="stack-added" id="added-' + s.id + '"></div>' +
        (s.out ? '<p class="stack-note">' + esc(s.out.join(', ')) + ' pricing is being finalized and is added after review.</p>' : '') +
        '</div>';
    }).join('');

    // wire selects (recompute totals) and add buttons
    root.addEventListener('change', function (e) {
      var sid = e.target.getAttribute && e.target.getAttribute('data-stack');
      if (sid) { var st = STACKS.filter(function (x) { return x.id === sid; })[0]; if (st) updateTotal(st); }
    });
    root.addEventListener('click', function (e) {
      var sid = e.target.getAttribute && e.target.getAttribute('data-add');
      if (sid) { var st = STACKS.filter(function (x) { return x.id === sid; })[0]; if (st) addStack(st); }
    });
  }

  function init() { render(); updateCartCount(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
