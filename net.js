/* Shared connection layer: primary = app custom domain, fallback = base44.app. */
(function () {
  var ERP = 'https://erp.pensionmale.co.il/functions/';
  var B44 = 'https://pension-flow-79c43c9f.base44.app/api/apps/684b22e06236d9fe79c43c9f/functions/';
  var MSG = "לא הצלחנו להתחבר לשרת. ייתכן שהרשת שממנה אתם גולשים חוסמת את החיבור (למשל רשת של משרד או סינון תוכן). הפרטים שמילאתם לא נמחקו. נסו שוב, או פתחו את הקישור מרשת אחרת, למשל בגלישה סלולרית. אם הבעיה נמשכת, פנו אלינו ונשמח לעזור.";
  if (!window.fetch || window.PFNet) return;
  var nativeFetch = window.fetch.bind(window);
  function fnPath(url) {
    if (url.indexOf(ERP) === 0) return url.slice(ERP.length);
    if (url.indexOf(B44) === 0) return url.slice(B44.length);
    return null;
  }
  function isNetworkError(err) {
    return !!err && err.name !== 'AbortError' && (err.name === 'TypeError' || /fetch|network|load failed/i.test(err.message || ''));
  }
  function blocked() { var e = new Error(MSG); e.name = 'NetworkBlockedError'; e.isNetworkBlocked = true; return e; }
  window.fetch = function (input, init) {
    if (typeof input !== 'string') return nativeFetch(input, init);
    var path = fnPath(input);
    if (path === null || input.indexOf('probe=') !== -1) return nativeFetch(input, init);
    return nativeFetch(ERP + path, init).catch(function (err) {
      if (!isNetworkError(err)) throw err;
      return nativeFetch(B44 + path, init).catch(function (err2) {
        if (!isNetworkError(err2)) throw err2;
        throw blocked();
      });
    });
  };
  window.PFNet = {
    message: MSG,
    msg: function (err, fallback) { return err && err.isNetworkBlocked ? MSG : fallback; }
  };
})();
