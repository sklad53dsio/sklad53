// Связь страниц на GitHub Pages с сервером Google Apps Script.
// Подменяет google.script.run: те же вызовы уходят на сервер запросом POST.
(function () {
  var URL_ = window.API_URL;
  function call(name, args, ok, fail) {
    fetch(URL_, { method: 'POST', body: JSON.stringify({ api: name, args: args }), redirect: 'follow' })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        var o;
        try { o = JSON.parse(t); } catch (e) { throw new Error('Сервер ответил не так, как ожидалось. Проверьте адрес в config.js'); }
        if (o.ok) { if (ok) ok(o.result); }
        else if (fail) fail(new Error(o.error || 'Ошибка сервера'));
      })
      .catch(function (e) {
        if (!fail) return;
        var msg = e && e.message ? e.message : String(e);
        if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) msg = 'Нет связи с сервером. Проверьте интернет.';
        fail(new Error(msg));
      });
  }
  function runner(ok, fail) {
    return new Proxy({}, {
      get: function (t, name) {
        if (name === 'withSuccessHandler') return function (f) { return runner(f, fail); };
        if (name === 'withFailureHandler') return function (f) { return runner(ok, f); };
        return function () { call(name, Array.prototype.slice.call(arguments), ok, fail); };
      }
    });
  }
  window.google = { script: { run: runner(null, null) } };
})();
