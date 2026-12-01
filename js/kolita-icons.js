/* ==========================================================================
   Kolita · íconos de marca en lugar de emojis
   Cambia los emojis del texto (🐾 ⚠️ 🔒 🩺 …) por los íconos de trazo del
   sistema de diseño (img/ui/icons.svg, los mismos del archivo de Figma).
   Funciona también con el texto que cada página agrega con JavaScript, así que
   no hay que tocar la lógica de ninguna página. Se carga en el <head>.
   ========================================================================== */
(function () {
  var me = document.currentScript && document.currentScript.src;
  var SPRITE = me ? me.replace(/js\/kolita-icons\.js.*$/, 'img/ui/icons.svg') : '/img/ui/icons.svg';

  var MAPA = {
    '🐾': 'paw', '🐶': 'dog', '🐱': 'cat', '🐰': 'rabbit', '🐦': 'bird',
    '⚠': 'alert', '🚨': 'siren', '🔒': 'lock', '🔑': 'key',
    '💚': 'heart', '🧡': 'heart', '🙏': 'hand-heart',
    '✅': 'check-circle', '❌': 'x', '🚫': 'ban',
    '🩺': 'stethoscope', '⚕': 'stethoscope', '🏥': 'hospital',
    '💉': 'syringe', '🐛': 'bug', '🪱': 'bug', '🛁': 'bath', '🎂': 'cake', '⚖': 'scale',
    '🏷': 'tag', '🔎': 'search', '🔍': 'search', '👁': 'eye',
    '💬': 'message', '📞': 'phone', '📱': 'smartphone', '📲': 'smartphone',
    '📍': 'pin', '🌎': 'globe', '🏡': 'home',
    '📬': 'mail', '✉': 'mail', '📧': 'mail', '🔔': 'bell', '⏰': 'clock', '⏳': 'hourglass',
    '🎆': 'fireworks', '🎉': 'party', '📄': 'file', '📋': 'clipboard', '🔗': 'link',
    '✏': 'pencil', '📸': 'camera', '📷': 'camera', '🗑': 'trash', '👤': 'user',
    '🚚': 'truck', '🛡': 'shield', '😿': 'cat', '♂': 'male', '♀': 'female', '⬇': 'download'
  };
  // Médico/a (👩‍⚕️ 👨‍⚕️) y banderas se resuelven antes que el resto.
  var RE = /(?:\uD83D[\uDC68\uDC69]‍)?(?:⚕|⚠|✉|✏|⚖)️?|\uD83C[\uDDE6-\uDDFF]\uD83C[\uDDE6-\uDDFF]|[✅❌⏰⏳]|[♀♂⬇]️?|(?:\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDD00-\uDEFF])️?/g;
  var SALTAR = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, TITLE: 1, NOSCRIPT: 1, svg: 1 };

  var css = document.createElement('style');
  css.textContent = '.ki{display:inline-block;width:1.15em;height:1.15em;vertical-align:-.2em;flex:none;' +
    'stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}' +
    '.ki+.ki{margin-left:.15em}';
  (document.head || document.documentElement).appendChild(css);

  function idDe(e) {
    if (/⚕/.test(e)) return 'stethoscope';
    var base = e.replace(/️/g, '');
    return MAPA[base] || null;
  }

  function icono(id) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'ki'); s.setAttribute('aria-hidden', 'true');
    var u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', SPRITE + '#' + id);
    s.appendChild(u);
    return s;
  }

  function enOpcion(n) { var p = n.parentNode; return p && (p.nodeName === 'OPTION' || p.nodeName === 'OPTGROUP'); }

  function texto(n) {
    var t = n.nodeValue;
    RE.lastIndex = 0;
    if (!t || !RE.test(t)) return;
    var p = n.parentNode;
    if (!p || SALTAR[p.nodeName] || (p.closest && p.closest('svg,[data-emoji]'))) return;
    // Las listas desplegables no admiten íconos: ahí solo se quita el emoji.
    // Solo seguimos si hay algún emoji con ícono (o una bandera); así no se repite en bucle.
    var util = (t.match(RE) || []).some(function (e) { return idDe(e) || /^\uD83C[\uDDE6-\uDDFF]/.test(e); });
    if (!util) return;
    if (enOpcion(n)) { n.nodeValue = t.replace(RE, '').replace(/\s{2,}/g, ' ').trim(); return; }
    var frag = document.createDocumentFragment(), ultimo = 0, m;
    RE.lastIndex = 0;
    while ((m = RE.exec(t))) {
      var id = idDe(m[0]);
      if (m.index > ultimo) frag.appendChild(document.createTextNode(t.slice(ultimo, m.index)));
      ultimo = m.index + m[0].length;
      if (id) frag.appendChild(icono(id));
      else if (/^\uD83C[\uDDE6-\uDDFF]/.test(m[0])) {
        // bandera: se quita junto con el espacio que la precedía
        if (frag.lastChild && frag.lastChild.nodeType === 3) frag.lastChild.nodeValue = frag.lastChild.nodeValue.replace(/\s+$/, '');
      } else frag.appendChild(document.createTextNode(m[0]));   // emoji sin ícono: se deja igual
    }
    if (ultimo < t.length) frag.appendChild(document.createTextNode(t.slice(ultimo)));
    p.replaceChild(frag, n);
  }

  function recorrer(raiz) {
    if (raiz.nodeType === 3) { texto(raiz); return; }
    if (raiz.nodeType !== 1 || SALTAR[raiz.nodeName]) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null), lista = [], n;
    while ((n = w.nextNode())) lista.push(n);
    lista.forEach(texto);
  }

  new MutationObserver(function (cambios) {
    cambios.forEach(function (c) {
      if (c.type === 'characterData') texto(c.target);
      else c.addedNodes.forEach(recorrer);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });

  if (document.body) recorrer(document.body);
})();
