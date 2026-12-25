# Rewuu Feedback Forms — Thunderbird add-on

Rewuu Feedback Forms is a small Thunderbird MailExtension from Rewuu (AI customer feedback software). It saves the feedback form link you published on Rewuu and inserts it into the email you are writing, so customers can reach your form in one click.

## What it does

- Adds a toolbar button with a popup to save, open, or insert your `https://rewuu.com/f/...` form link.
- Adds a button to the message compose toolbar that inserts the saved link into the current message.
- Adds an options page that validates the link: only `https://rewuu.com/f/...` and `https://www.rewuu.com/f/...` are accepted.
- Works with both plain-text and HTML messages. In HTML messages the link is inserted as a normal anchor with properly escaped text.

## What it does not do

- No network requests, no remote code, no tracking, no analytics.
- No data collection. The form link is stored only in Thunderbird's local extension storage on your machine.
- No account or sign-in is required inside the add-on.

## Install (development)

1. Open Thunderbird and go to **Tools → Developer Tools → Debug Add-ons**.
2. Click **Load Temporary Add-on…** and choose this folder's `manifest.json`.
3. Click the Rewuu Feedback Forms toolbar button, paste your form link, and press **Save link**.
4. Open a compose window, click **Insert Rewuu feedback link** in the compose toolbar, and the line `Share your feedback: https://rewuu.com/f/...` is added to your message.

The add-on targets Thunderbird 115 and newer (`manifest_version` 2, `strict_min_version` `115.0`, add-on ID `feedback@rewuu.com`).

## Development

```sh
npm test              # manifest, URL validation, escaping and compose insertion tests
npm run scan:wording  # public wording check
npm run build         # builds dist/rewuu-feedback-forms-1.0.0.xpi
npm run lint:webext   # optional: web-ext lint against the staged package
```

The packaged XPI is produced at `dist/rewuu-feedback-forms-1.0.0.xpi`.

## Project layout

```
manifest.json          Thunderbird MailExtension manifest (MV2)
icons/                 48, 96 and 128 px app icons
src/lib.js             URL validation, HTML escaping, snippet builders
src/background.js      compose_action handler and message bridge
src/popup.html/.js/.css
src/options.html/.js/.css
test/addon.test.mjs    node --test suite
scripts/wording-scan.mjs
scripts/build-xpi.sh
```

## License

MIT © 2026 Rewuu
