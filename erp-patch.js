(function () {
  "use strict";

  const BLOCKED_PATTERNS = ["/api/erp-state", "erp-state"];

  function isBlockedUrl(url) {
    if (!url) return false;
    const str = typeof url === "string" ? url : (url.url || String(url));
    return BLOCKED_PATTERNS.some((p) => str.includes(p));
  }

  // 1. fetch() guard
  if (typeof window.fetch === "function") {
    const originalFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      const url = typeof input === "string" ? input : (input && input.url) || "";
      if (isBlockedUrl(url)) {
        return Promise.resolve(
          new Response(JSON.stringify({ ok: true, skipped: true }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
          })
        );
      }
      return originalFetch(input, init);
    };
  }

  // 2. XMLHttpRequest (XHR) guard
  const OrigXHR = window.XMLHttpRequest;
  if (OrigXHR && OrigXHR.prototype) {
    const origOpen = OrigXHR.prototype.open;
    const origSend = OrigXHR.prototype.send;

    OrigXHR.prototype.open = function (method, url) {
      this._erpBlocked = isBlockedUrl(url);
      this._erpMethod = method;
      this._erpUrl = url;
      if (this._erpBlocked) {
        return;
      }
      return origOpen.apply(this, arguments);
    };

    OrigXHR.prototype.send = function (body) {
      if (this._erpBlocked) {
        const self = this;
        const payload = JSON.stringify({ ok: true, skipped: true });

        try {
          Object.defineProperty(self, "readyState", { configurable: true, get: () => 4 });
          Object.defineProperty(self, "status", { configurable: true, get: () => 200 });
          Object.defineProperty(self, "statusText", { configurable: true, get: () => "OK" });
          Object.defineProperty(self, "responseText", { configurable: true, get: () => payload });
          Object.defineProperty(self, "response", { configurable: true, get: () => payload });
        } catch (_) {}

        setTimeout(() => {
          if (typeof self.onreadystatechange === "function") self.onreadystatechange();
          if (typeof self.onload === "function") self.onload();
          self.dispatchEvent(new Event("readystatechange"));
          self.dispatchEvent(new Event("load"));
          self.dispatchEvent(new Event("loadend"));
        }, 0);
        return;
      }
      return origSend.apply(this, arguments);
    };
  }
})();
