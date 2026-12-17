/* Jester PDF website: the page after paying. Copyright (c) 2026 NeuEnterprises, Inc.
 * Dodo Payments sends the buyer here with ?payment_id=…&status=…&email=…&license_key=… (several keys comma-separated).
 * This script removes all of it from the address bar at once, shows the key with Copy and "Open in Jester"
 * (jester://activate?key=…, which Jester asks about before using), and sends nothing anywhere. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  var status = (q.get('status') || '').toLowerCase();
  var keys = (q.get('license_key') || '').split(',').map(function (s) { return s.trim(); })
    .filter(function (s) { return /^[A-Za-z0-9][A-Za-z0-9._-]{7,199}$/.test(s); }).slice(0, 10);
  if (location.search || location.hash) history.replaceState(null, '', location.pathname);
  var box = document.getElementById('result');
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text) n.textContent = text;
    return n;
  }
  if (/^(failed|cancelled|canceled|expired|declined|rejected)$/.test(status)) {
    box.replaceChildren(el('p', { class: 'warn' }, 'The payment didn’t go through (' + status + '). If money was taken anyway, write to us from the Support page and we’ll sort it out.'));
    return;
  }
  if (!keys.length) {
    if (status && status !== 'succeeded') box.replaceChildren(el('p', {}, 'Your payment is being processed. Your licence key will come by e-mail as soon as it is done.'));
    return;
  }
  box.replaceChildren(el('p', {}, keys.length > 1 ? 'Your licence keys (also sent to you by e-mail):' : 'Your licence key (also sent to you by e-mail):'));
  keys.forEach(function (key) {
    var row = el('div', { class: 'keybox' });
    row.append(el('span', { class: 'key' }, key));
    var copy = el('button', { class: 'btn ghost', type: 'button' }, 'Copy');
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(key).then(function () { copy.textContent = 'Copied'; }, function () { copy.textContent = 'Select the key and copy it'; });
    });
    var open = el('a', { class: 'btn', href: 'jester://activate?key=' + encodeURIComponent(key) }, 'Open in Jester');
    row.append(copy, open);
    box.append(row);
  });
})();
