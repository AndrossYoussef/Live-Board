# Sales Admins — Live Board (reliability fix)

Drop-in replacement for the files in `AndrossYoussef/Live-Board` (GitHub Pages).
**The shared database ID and API key are unchanged**, so all 12 existing updates and 8 links stay exactly where they are.

## What was fixed

| Problem before | Now |
|---|---|
| A failed `api.jsonbin.io` fetch showed an empty board with a 2.8-second toast that vanished | A **persistent banner** stays visible with the exact error, last successful sync time, and whether the device is showing a saved copy |
| No automatic retry — people stayed on the empty screen until they manually refreshed | **Automatic retries with exponential backoff** (10 s → 60 s), plus a 30 s background poll and a refresh-on-tab-focus, so new posts appear without manual Refresh |
| The **Refresh** button always said "Refreshed", even when the load failed | It now reports the real result (success or the actual error) |
| Blocked/failed saves looked like normal posts to the author, but nobody else saw them | Failed saves trigger a persistent **"Saved on this device — could not sync with the team"** banner and keep retrying every 30 s |
| Requests could hang forever with no timeout | 12 s timeout on reads, 20 s timeout on writes |
| Old `sw.js` cache (`live-board-shell-v2`) and old cached `index.html` could keep people on a stale page | Bumped to `live-board-shell-v3`; on load the page detects `BOARD_VERSION`, unregisters old service workers and deletes old shell caches automatically |
| `/Liveboard.html` still pointed to a different, obsolete database with 2 test updates | Replaced with a redirect to `/Live-Board/` so anyone using the old link/bookmark lands on the live board |
| No way to tell what went wrong on a colleague's device | **"Copy diagnostics"** button in the banner copies URL, version, bin ID, online status, last sync, exact error, local cache age and unsynced changes |

## How to deploy (GitHub web UI)

1. Go to https://github.com/AndrossYoussef/Live-Board
2. Replace `index.html` with the `index.html` from this folder.
3. Replace `sw.js` with the `sw.js` from this folder.
4. Replace `Liveboard.html` with the `Liveboard.html` redirect stub from this folder (or delete it).
5. Commit to `main`. GitHub Pages publishes in ~1 minute.
6. Ask colleagues to open **https://androssyoussef.github.io/Live-Board/** and click **Refresh** once (or hard reload Ctrl+Shift+R). The new version auto-clears the old service-worker cache.

## How to use the banner when someone still can't see updates

1. Click **Test connection** in the banner → opens `https://api.jsonbin.io/v3/b/6ac50213ffd5d1605352f484/latest`.
   - If JSON with 12 updates loads → the API is reachable; click **Retry now** (the stale cache was cleared).
   - If it is blocked/fails → their network, VPN, DNS or browser extension is blocking `api.jsonbin.io`. Try mobile hotspot / home network, or allow that domain.
2. Click **Copy diagnostics** and paste the result to the admin if it still fails.

## Important remaining limitation (security)

This fix resolves the **visibility/reliability** problem, but the shared database is still a public JSONBin bin and the full-privilege JSONBin master key is embedded in the public HTML. That means anyone with the link or the page source can read, overwrite or delete the board, and the free JSONBin tier has a finite request allowance (10,000 requests) and a 100 KB bin size limit.

The proper next step is to move the shared storage behind a real backend with access control (e.g. Supabase/Firebase with rules, or a small server holding the API key). Until then, make a periodic backup with the **Export → Export as DOCX** button.
