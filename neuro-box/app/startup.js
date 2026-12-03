// Carry over saved data (Pip, plant, scores, settings) when arriving from the old address.
(function () {
  if (new URLSearchParams(location.search).get("edition") == "demo") return;
  try {
    var m = location.hash.match(/import=([^&]+)/);
    if (!m) return;
    var o = JSON.parse(
      decodeURIComponent(escape(atob(decodeURIComponent(m[1])))),
    );
    if (
      !localStorage.getItem("breathe_games") &&
      !localStorage.getItem("breathe_comp") &&
      !localStorage.getItem("breathe_state")
    ) {
      for (var k in o) if (/^breathe_/.test(k)) localStorage.setItem(k, o[k]);
    }
    history.replaceState(null, "", location.pathname);
  } catch (e) {}
})();

var wl = null;
function keepAwake() {
  try {
    if (navigator.wakeLock && document.visibilityState === "visible")
      navigator.wakeLock
        .request("screen")
        .then(function (l) {
          wl = l;
        })
        .catch(function () {});
  } catch (e) {}
}
document.addEventListener("pointerdown", function f() {
  keepAwake();
  document.removeEventListener("pointerdown", f);
});
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible") keepAwake();
});
if ("serviceWorker" in navigator)
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  });
