"use strict";

/* global browser, RewuuForms */

var input = document.getElementById("formUrl");
var statusEl = document.getElementById("status");
var saveBtn = document.getElementById("save");
var openBtn = document.getElementById("open");

function setStatus(text, kind) {
  statusEl.textContent = text || "";
  statusEl.className = "status" + (kind ? " " + kind : "");
}

async function loadStored() {
  var stored = await browser.storage.local.get("formUrl");
  if (stored.formUrl) input.value = stored.formUrl;
}

saveBtn.addEventListener("click", async function () {
  var check = RewuuForms.normalizeFormUrl(input.value);
  if (!check.ok) {
    setStatus(check.error, "err");
    return;
  }
  await browser.storage.local.set({ formUrl: check.url });
  input.value = check.url;
  setStatus("Saved.", "ok");
});

openBtn.addEventListener("click", async function () {
  var check = RewuuForms.normalizeFormUrl(input.value);
  if (!check.ok) {
    setStatus(check.error, "err");
    return;
  }
  await browser.tabs.create({ url: check.url });
  setStatus("Opened in a new tab.", "ok");
});

input.addEventListener("keydown", function (event) {
  if (event.key === "Enter") saveBtn.click();
});

loadStored();
