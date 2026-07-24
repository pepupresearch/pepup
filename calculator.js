/* Peptide reconstitution calculator (homepage). Assumes U-100 insulin
   syringes: 100 units = 1 mL. Research/educational reference only. */
(function () {
  function num(id) { var el = document.getElementById(id); var v = parseFloat(el && el.value); return isNaN(v) ? 0 : v; }

  function render() {
    var cap = num('calc-syringe');          // syringe capacity in units (30/50/100)
    var mg = num('calc-mg');                 // peptide in vial (mg)
    var water = num('calc-water');           // BAC water added (mL)
    var doseInput = num('calc-dose');        // desired dose (in selected unit)
    var doseUnitEl = document.getElementById('calc-dose-unit');
    var doseUnit = doseUnitEl ? doseUnitEl.value : 'mcg';
    var dose = doseUnit === 'mg' ? doseInput * 1000 : doseInput; // normalize to mcg
    var out = document.getElementById('calc-result');
    if (!out) return;

    if (mg <= 0 || water <= 0 || dose <= 0) {
      out.className = 'calc-result';
      out.innerHTML = '<div class="draw">—</div><div class="warn-msg" style="color:#D7E3F7">Enter peptide amount, water volume, and dose to calculate.</div>';
      return;
    }

    var totalMcg = mg * 1000;                    // total peptide in mcg
    var concMcgPerMl = totalMcg / water;         // mcg per mL
    var mlToDraw = dose / concMcgPerMl;          // mL to draw
    var unitsToDraw = mlToDraw * 100;            // U-100: 100 units per mL
    var dosesPerVial = Math.floor(totalMcg / dose);

    var unitsStr = (Math.round(unitsToDraw * 10) / 10).toString();
    var mlStr = (Math.round(mlToDraw * 1000) / 1000).toString();
    var concStr = Math.round(concMcgPerMl).toLocaleString();

    var warn = unitsToDraw > cap;
    out.className = 'calc-result' + (warn ? ' warn' : '');
    var html = '<div class="draw">Pull to ' + unitsStr + ' <small>units</small></div>' +
      '<div class="rows">' +
      '<span><b>' + mlStr + ' mL</b>volume to draw</span>' +
      '<span><b>' + concStr + ' mcg/mL</b>concentration</span>' +
      '<span><b>' + dosesPerVial + '</b>doses per vial</span>' +
      '</div>';
    if (warn) {
      html += '<div class="warn-msg">That is ' + unitsStr + ' units, but the selected syringe holds only ' + cap +
        ' units. Use a larger syringe, add more bacteriostatic water, or split the dose.</div>';
    }
    out.innerHTML = html;
  }

  function init() {
    ['calc-syringe', 'calc-mg', 'calc-water', 'calc-dose', 'calc-dose-unit'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.addEventListener('input', render); el.addEventListener('change', render); }
    });
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
