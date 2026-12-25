(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.RewuuForms = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var ALLOWED_HOSTS = ["rewuu.com", "www.rewuu.com"];
  var FORM_LINK_MESSAGE = "Only https://rewuu.com/f/... links are allowed.";

  function normalizeFormUrl(input) {
    var raw = String(input == null ? "" : input).trim();
    if (!raw) {
      return { ok: false, error: "Enter your Rewuu feedback form link." };
    }
    if (/^(javascript|data|vbscript|file):/i.test(raw)) {
      return { ok: false, error: FORM_LINK_MESSAGE };
    }
    var parsed;
    try {
      parsed = new URL(raw);
    } catch (e) {
      return { ok: false, error: "That does not look like a valid link." };
    }
    if (parsed.protocol !== "https:") {
      return { ok: false, error: FORM_LINK_MESSAGE };
    }
    if (parsed.username || parsed.password || parsed.port) {
      return { ok: false, error: FORM_LINK_MESSAGE };
    }
    if (ALLOWED_HOSTS.indexOf(parsed.hostname.toLowerCase()) === -1) {
      return { ok: false, error: FORM_LINK_MESSAGE };
    }
    var segments = parsed.pathname.split("/").filter(Boolean);
    if (segments.length < 2 || segments[0] !== "f") {
      return { ok: false, error: "The link must point to a form, for example https://rewuu.com/f/your-form" };
    }
    return { ok: true, url: parsed.href };
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildSnippet(url) {
    var link = String(url);
    return {
      plainText: "Share your feedback: " + link,
      html: '<p>Share your feedback: <a href="' + escapeHtml(link) + '">' + escapeHtml(link) + "</a></p>"
    };
  }

  function appendSnippet(details, url) {
    var snippet = buildSnippet(url);
    if (details && details.isPlainText) {
      var existing = String((details && details.plainText) || "").replace(/\s+$/, "");
      return { plainText: existing ? existing + "\n\n" + snippet.plainText : snippet.plainText };
    }
    var existingHtml = String((details && details.body) || "");
    return { body: existingHtml + snippet.html };
  }

  return {
    ALLOWED_HOSTS: ALLOWED_HOSTS,
    normalizeFormUrl: normalizeFormUrl,
    escapeHtml: escapeHtml,
    buildSnippet: buildSnippet,
    appendSnippet: appendSnippet
  };
});
