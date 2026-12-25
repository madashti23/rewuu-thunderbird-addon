"use strict";

/* global browser, RewuuForms */

async function insertIntoCompose(tabId) {
  var check = RewuuForms.normalizeFormUrl(
    (await browser.storage.local.get("formUrl")).formUrl
  );
  if (!check.ok) {
    return {
      ok: false,
      error: "Save your https://rewuu.com/f/... link in the Rewuu Feedback Forms popup first."
    };
  }
  if (typeof tabId !== "number") {
    var tabs = await browser.tabs.query({ type: "messageCompose" });
    if (!tabs.length) {
      return { ok: false, error: "Open a message compose window first." };
    }
    tabId = tabs[0].id;
  }
  try {
    var details = await browser.compose.getComposeDetails(tabId);
    await browser.compose.setComposeDetails(tabId, RewuuForms.appendSnippet(details, check.url));
    return { ok: true };
  } catch (e) {
    return { ok: false, error: "Could not update this message. Open a compose window and try again." };
  }
}

browser.composeAction.onClicked.addListener(function (tab) {
  insertIntoCompose(tab && typeof tab.id === "number" ? tab.id : undefined);
});

browser.runtime.onMessage.addListener(function (message, sender, sendResponse) {
  if (!message || message.type !== "insert-form-link") return;
  insertIntoCompose(message.tabId).then(sendResponse);
  return true;
});
