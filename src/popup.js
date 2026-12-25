"use strict";

/* global browser, RewuuForms */

var input = document.getElementById("formUrl");
var statusEl = document.getElementById("status");
var saveBtn = document.getElementById("save");
var openBtn = document.getElementById("open");
var insertBtn = document.getElementById("insert");

function setStatus(text, kind) {
  statusEl.textContent = text || "";
  statusEl.className = "status" + (kind ? " " + kind : "");
}

async function loadStored() {
  var stored = await browser.storage.local.get("formUrl");
  if (stored.formUrl) input.value = stored.formUrl;
}

async function save() {
  var check = RewuuForms.normalizeFormUrl(input.value);
  if (!check.ok) {
    setStatus(check.error, "err");
    return null;
  }
  await browser.storage.local.set({ formUrl: check.url });
  input.value = check.url;
  setStatus("Saved.", "ok");
  return check.url;
}

saveBtn.addEventListener("click", function () {
  save();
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

insertBtn.addEventListener("click", async function () {
  var check = RewuuForms.normalizeFormUrl(input.value);
  if (!check.ok) {
    setStatus(check.error, "err");
    return;
  }
  await browser.storage.local.set({ formUrl: check.url });
  var result = await browser.runtime.sendMessage({ type: "insert-form-link" });
  if (result && result.ok) {
    setStatus("Inserted into the email you are writing.", "ok");
  } else {
    setStatus((result && result.error) || "Could not insert the link.", "err");
  }
});

input.addEventListener("keydown", function (event) {
  if (event.key === "Enter") save();
});

loadStored();
