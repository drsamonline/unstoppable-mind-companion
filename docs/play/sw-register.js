/* sw-register — ask for the offline shell.
 * SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
 * (c) 2026 Dr Sohil Momin
 *
 * A worker is a file nobody runs unless it is registered. Kept in its own file because the
 * page's Content-Security-Policy allows 'self' scripts only, so an inline one would be blocked.
 */
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function () { /* no worker, no worse than before */ });
  });
}
