# TempMailr – temporary email browser extension

A small Chrome/Edge extension (Manifest V3) for [TempMailr](https://tempmailr.com), a free [temp mail](https://tempmailr.com) service: get a [temporary email](https://tempmailr.com) address, read the inbox and keep spam out of your real mailbox.

**Features**
- Get a disposable email address in one click, pick a domain, copy it
- Inbox in the toolbar popup or the Chrome side panel, refreshes automatically
- Right-click any form field -> "Fill with my TempMailr address"
- Shortcut: Alt+Shift+T
- Message viewer is sandboxed (no scripts, no remote content)

**Privacy:** the extension only sends the temporary address you create to tempmailr.com to fetch its messages. No tracking, no browsing history. It calls a small proxy (`/extapi.php`) so no API key is stored in the extension.

**Install (developer mode):** open `chrome://extensions`, enable Developer mode, click "Load unpacked" and choose this folder.

![screenshot](screenshot.png)

## Links
- Free [temp mail](https://tempmailr.com) and [disposable email](https://tempmailr.com) inbox: https://tempmailr.com
- Free online developer tools (user agent, HTTP headers, Open Graph checker): https://webtools.tempmailr.com
- Guides on email privacy: https://blog.tempmailr.com

I am the author of TempMailr; this repo is its official extension.
