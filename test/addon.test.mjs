import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const lib = require("../src/lib.js");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(path.join(root, "manifest.json"), "utf8"));

test("manifest declares a Thunderbird MailExtension for 115+", () => {
  assert.equal(manifest.manifest_version, 2);
  assert.equal(manifest.name, "Rewuu Feedback Forms");
  assert.equal(manifest.version, "1.0.0");
  assert.equal(manifest.homepage_url, "https://rewuu.com");
  assert.equal(manifest.browser_specific_settings.gecko.id, "feedback@rewuu.com");
  assert.equal(manifest.browser_specific_settings.gecko.strict_min_version, "115.0");
});

test("manifest exposes toolbar and compose buttons plus options page", () => {
  assert.equal(manifest.browser_action.default_popup, "src/popup.html");
  assert.equal(manifest.compose_action.default_title, "Insert Rewuu feedback link");
  assert.equal(manifest.options_ui.page, "src/options.html");
  assert.deepEqual(manifest.permissions.sort(), ["compose", "storage"]);
  assert.equal(manifest.host_permissions, undefined);
});

test("manifest references existing icon and page files", () => {
  for (const size of ["48", "96", "128"]) {
    const iconPath = manifest.icons[size];
    assert.ok(existsSync(path.join(root, iconPath)), iconPath);
    assert.ok(readFileSync(path.join(root, iconPath)).length > 100);
  }
  assert.ok(existsSync(path.join(root, manifest.browser_action.default_popup)));
  assert.ok(existsSync(path.join(root, manifest.options_ui.page)));
  for (const script of manifest.background.scripts) {
    assert.ok(existsSync(path.join(root, script)), script);
  }
});

test("extension code makes no network calls", () => {
  for (const file of ["src/lib.js", "src/background.js", "src/popup.js", "src/options.js"]) {
    const source = readFileSync(path.join(root, file), "utf8");
    assert.doesNotMatch(source, /\bfetch\s*\(/, file);
    assert.doesNotMatch(source, /XMLHttpRequest|WebSocket|EventSource|navigator\.sendBeacon/, file);
    assert.doesNotMatch(source, /https?:\/\/(?!rewuu\.com)/, file);
  }
});

test("accepts published Rewuu form links", () => {
  for (const input of [
    "https://rewuu.com/f/abc123",
    "https://www.rewuu.com/f/abc123",
    "  https://rewuu.com/f/abc123?ref=email#top  ",
    "https://rewuu.com/f/abc-123_xyz"
  ]) {
    const result = lib.normalizeFormUrl(input);
    assert.equal(result.ok, true, input);
    assert.match(result.url, /^https:\/\/(www\.)?rewuu\.com\/f\//);
  }
  assert.equal(lib.normalizeFormUrl(" https://rewuu.com/f/abc123 ").url, "https://rewuu.com/f/abc123");
});

test("rejects non-Rewuu hosts, wrong paths and unsafe schemes", () => {
  for (const input of [
    "",
    "   ",
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "http://rewuu.com/f/abc123",
    "https://evil.com/f/abc123",
    "https://rewuu.com.evil.com/f/abc123",
    "https://notrewuu.com/f/abc123",
    "https://rewuu.com/f/",
    "https://rewuu.com/",
    "https://rewuu.com/pricing",
    "https://rewuu.com/f",
    "https://user:pass@rewuu.com/f/abc123",
    "https://rewuu.com:8443/f/abc123",
    "not a link",
    null,
    undefined
  ]) {
    assert.equal(lib.normalizeFormUrl(input).ok, false, String(input));
  }
});

test("escapes HTML in generated markup", () => {
  assert.equal(
    lib.escapeHtml(`<img src=x onerror="alert('x')">&`),
    "&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;&amp;"
  );
  const url = "https://rewuu.com/f/a&b<script>";
  const snippet = lib.buildSnippet(url);
  assert.doesNotMatch(snippet.html, /<script>/);
  assert.match(snippet.html, /&amp;b&lt;script&gt;/);
  assert.equal(snippet.plainText, "Share your feedback: " + url);
});

test("inserts into plain text and HTML compose bodies", () => {
  const url = "https://rewuu.com/f/abc";
  const plain = lib.appendSnippet({ isPlainText: true, plainText: "Hello team,\n" }, url);
  assert.equal(plain.plainText, "Hello team,\n\nShare your feedback: " + url);
  const emptyPlain = lib.appendSnippet({ isPlainText: true, plainText: "" }, url);
  assert.equal(emptyPlain.plainText, "Share your feedback: " + url);
  const html = lib.appendSnippet({ isPlainText: false, body: "<p>Hello</p>" }, url);
  assert.match(html.body, /^<p>Hello<\/p><p>Share your feedback: <a href="https:\/\/rewuu\.com\/f\/abc">/);
  assert.equal(html.plainText, undefined);
});
