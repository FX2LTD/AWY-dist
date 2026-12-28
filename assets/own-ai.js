// Makes the QR code for someone's own AI server, entirely in this page: the page's security policy
// (connect-src 'none') stops the browser from sending what is typed here anywhere.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var link = '';

  function problem(name) {
    document.querySelectorAll('[data-problem]').forEach(function (p) { p.hidden = p.getAttribute('data-problem') !== name; });
    if (name) $('result').hidden = true;
  }

  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var typed = $('url').value.trim();
    var url;
    try { url = new URL(typed.indexOf('://') < 0 ? 'https://' + typed : typed); } catch (_) { return problem('url'); }
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return problem('url');
    var model = $('model').value.trim();
    if (!model) return problem('model');
    var id = $('id').value.trim(), secret = $('secret').value.trim(), key = $('key').value.trim();
    if (!id !== !secret) return problem('access');
    if (/[^\x20-\x7e]/.test(id + secret + key)) return problem('characters');
    var parts = { url: url.href.replace(/\/+$/, ''), model: model, key: key, id: id, secret: secret };
    link = 'awy://ai?' + Object.keys(parts).filter(function (k) { return parts[k]; })
      .map(function (k) { return k + '=' + encodeURIComponent(parts[k]); }).join('&');
    window.QRCode.toCanvas($('qr'), link, { width: 300, margin: 3 }, function (error) {
      problem(error ? 'long' : null);
      if (error) return;
      $('result').hidden = false;
      $('copied').hidden = true;
      $('result').scrollIntoView({ block: 'nearest' });
    });
  });

  $('copy').addEventListener('click', function () {
    navigator.clipboard.writeText(link).then(function () { $('copied').hidden = false; });
  });
  $('clear').addEventListener('click', function () {
    $('form').reset(); link = ''; $('result').hidden = true; problem(null);
    $('qr').getContext('2d').clearRect(0, 0, $('qr').width, $('qr').height);
  });
})();
