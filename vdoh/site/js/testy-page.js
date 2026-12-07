(() => {
  // app/core/dom.js
  var $ = (s, r = document) => r.querySelector(s);
  var $$ = (s, r = document) => [...r.querySelectorAll(s)];
  var root = document.documentElement;
  var OBSOLETE_KEYS = ["vdoh-movement-sessions", "vdoh-movement-debug"];
  try {
    OBSOLETE_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch (e) {
  }

  // app/core/format.js
  var fmtDate = (t) => new Date(t).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });

  // data/test-leads.js
  var TEST_LEADS = {
    now: "Быстрые чекапы о том, что происходит сейчас: без баллов и оценок, только чтобы разобраться.",
    weeks: "Короткие тесты о последних неделях — в формате переписки. В конце результат и практики под твои ответы."
  };

  // pages/testy-page.js
  var lastResult = (key) => {
    try {
      const all = JSON.parse(localStorage.getItem("vdoh-results") || "{}"), list = all && all[key];
      if (!Array.isArray(list)) return null;
      const ok = list.filter((x) => x && typeof x === "object").map((x) => ({ t: +x.t || 0, v: +x.v })).filter((x) => Number.isFinite(x.v));
      return ok.length ? ok[ok.length - 1] : null;
    } catch (err) {
      return null;
    }
  };
  var tabs = $("[data-ttabs]");
  var tab = "all";
  function renderMarks() {
    $$("[data-result]").forEach((card) => {
      $$(".tag.last", card).forEach((el) => el.remove());
      const last = lastResult(card.dataset.result);
      if (!last) return;
      const tag = document.createElement("span");
      tag.className = "tag last";
      tag.textContent = `было ${last.v}${card.dataset.of ? ` из ${card.dataset.of}` : ""}, ${fmtDate(last.t)}`;
      card.appendChild(tag);
    });
  }
  function renderTab() {
    $$("[data-ttab]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ttab === tab)));
    $$("[data-kind]").forEach((li) => {
      li.hidden = tab !== "all" && li.dataset.kind !== tab;
    });
    $("#testsLead").textContent = tab === "now" ? TEST_LEADS.now : tab === "weeks" ? TEST_LEADS.weeks : TEST_LEADS.now + " " + TEST_LEADS.weeks;
  }
  if (tabs) {
    tabs.hidden = false;
    tabs.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ttab]");
      if (!b) return;
      tab = b.dataset.ttab;
      renderTab();
    });
    renderTab();
  }
  renderMarks();
  addEventListener("pageshow", (e) => {
    if (e.persisted) renderMarks();
  });
})();
