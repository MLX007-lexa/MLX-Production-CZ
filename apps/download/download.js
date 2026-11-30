(function () {
  "use strict";
  var APPS = [
    { id: "mlx-ink", name: "MLX Ink", tag: "Desktop host app" },
    { id: "mlx-cast", name: "MLX Cast", tag: "Standalone app" },
    { id: "mlx-storyboard", name: "MLX Storyboard", tag: "Standalone app" }
  ];
  var statusEl = document.getElementById("status");
  var cardsEl = document.getElementById("cards");
  var feedsEl = document.getElementById("feeds");

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function fmtSize(bytes) {
    if (!isFinite(bytes)) return "";
    var mb = bytes / (1024 * 1024);
    return mb >= 1 ? mb.toFixed(1) + " MB" : Math.max(1, Math.round(bytes / 1024)) + " KB";
  }
  function fmtDate(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toISOString().slice(0, 10);
  }

  // Feed list is shown even when no build is published yet.
  APPS.forEach(function (a) {
    var li = el("li");
    li.appendChild(el("strong", null, a.name + ": "));
    li.appendChild(el("code", null, new URL("updates/test/" + a.id + "/latest.json", document.baseURI).href));
    feedsEl.appendChild(li);
  });

  function render(catalog) {
    var published = 0;
    APPS.forEach(function (a) {
      var info = catalog && catalog.apps && catalog.apps[a.id];
      var card = el("article", "card");
      card.appendChild(el("h2", null, a.name));
      card.appendChild(el("div", "tag", a.tag + " - Windows x64"));
      if (info) {
        published++;
        card.appendChild(el("p", "meta", "Version " + info.version + " - " + fmtSize(info.size) +
          (info.pubDate ? " - " + fmtDate(info.pubDate) : "")));
        if (info.notes) card.appendChild(el("p", "notes", info.notes));
        var det = el("details");
        det.appendChild(el("summary", null, "SHA-256"));
        det.appendChild(el("span", "hash", info.sha256));
        card.appendChild(det);
        var btn = el("a", "btn", "Download for Windows");
        btn.href = info.path;
        btn.setAttribute("download", "");
        card.appendChild(btn);
      } else {
        card.appendChild(el("p", "meta", "No test build published yet."));
        var off = el("a", "btn", "Not available");
        off.setAttribute("aria-disabled", "true");
        off.setAttribute("role", "link");
        card.appendChild(off);
      }
      cardsEl.appendChild(card);
    });
    statusEl.textContent = published
      ? published + " of " + APPS.length + " test builds available."
      : "No test builds have been published to this staging site yet.";
  }

  fetch("downloads/test/catalog.json", { cache: "no-store" })
    .then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(render)
    .catch(function (e) {
      render(null);
      statusEl.className = "status error";
      statusEl.textContent = "Could not load the download list (" + e.message + "). Try again later.";
    });
})();
