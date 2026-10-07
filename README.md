# Live Board — Offline-ready files

Upload both `index.html` and `sw.js` to the **root of the GitHub Pages repository** (beside each other), then commit the changes.

## First-time setup

1. Open the GitHub Pages link while online on each device/browser you want to use offline.
2. Let the page finish loading once, then refresh it once so the service worker can take control.
3. After that, the page shell and the last loaded board are cached on that device.

## Offline behavior

- The board opens from its cached app shell and shows that device's last saved copy.
- Text changes are saved locally and queued; they sync to the shared board when internet returns. Changes are merged with newer shared updates where possible.
- Screenshots added offline are stored locally and uploaded when the device reconnects.
- The DOCX export and print-to-PDF flow work offline.

The shared board still needs internet for the very first load on a device and to synchronize between teammates. Offline changes are browser/device-specific until they sync. The service worker works on the HTTPS GitHub Pages site; it cannot be installed from a `file://` URL.
