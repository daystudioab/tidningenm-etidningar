/* Tidningen M – fyller i Nummer och År direkt medan rubriken skrivs.
   Samma regler som met_parse_title() i m-etidningar.php. */
(function () {
	var YEAR = '((?:19|20)\\d{2})';
	var RE_NR = new RegExp('(?:(?:^|[^a-zåäö])n(?:umme)?r\\.?|#)\\s*(\\d{1,2})\\D+' + YEAR, 'i');
	var RE_PAIR = new RegExp('(?:^|\\D)(\\d{1,2})\\s*[/\\-–—\\s]\\s*' + YEAR + '(?!\\d)');
	var RE_YEAR = new RegExp('(?:^|\\D)' + YEAR + '(?!\\d)');

	function parse(title) {
		title = String(title || '');
		var m = RE_NR.exec(title);
		if (m) return { nummer: +m[1], ar: +m[2] };
		m = RE_PAIR.exec(title);
		if (m && +m[1] >= 1 && +m[1] <= 12) return { nummer: +m[1], ar: +m[2] };
		m = RE_YEAR.exec(title);
		if (m) return { nummer: 0, ar: +m[1] };
		return { nummer: 0, ar: 0 };
	}

	if (typeof module !== 'undefined' && module.exports) { // För test i Node.
		module.exports = parse;
		return;
	}

	function field(key) {
		return document.querySelector('.acf-field[data-key="' + key + '"] input[type="number"]');
	}

	function init() {
		var title = document.getElementById('title');
		var fields = { nummer: field('field_met_nummer'), ar: field('field_met_ar') };
		if (!title || (!fields.nummer && !fields.ar)) return;

		// Ett fält följer rubriken så länge det är tomt eller senast fylldes i härifrån.
		Object.keys(fields).forEach(function (k) {
			var el = fields[k];
			if (!el) return;
			el.dataset.metAuto = el.value === '' ? '1' : '';
			el.addEventListener('input', function () { el.dataset.metAuto = el.value === '' ? '1' : ''; });
		});

		function sync() {
			var p = parse(title.value);
			Object.keys(fields).forEach(function (k) {
				var el = fields[k];
				if (!el || el.dataset.metAuto !== '1') return;
				var v = p[k] ? String(p[k]) : '';
				if (el.value === v) return;
				el.value = v;
				el.dispatchEvent(new Event('change', { bubbles: true }));
			});
		}

		title.addEventListener('input', sync);
		title.addEventListener('change', sync);
		sync();
	}

	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
	else init();
})();
