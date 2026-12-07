(() => {
  // app/core/dom.js
  var $ = (s, r = document) => r.querySelector(s);
  var $$ = (s, r = document) => [...r.querySelectorAll(s)];
  var root = document.documentElement;
  var tapFocus = (f) => {
    if (matchMedia("(pointer: fine)").matches) f.focus();
    else f.blur();
  };
  var store = {
    get(k) {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, v);
      } catch (e) {
      }
    },
    del(k) {
      try {
        localStorage.removeItem(k);
      } catch (e) {
      }
    }
  };
  var OBSOLETE_KEYS = ["vdoh-movement-sessions", "vdoh-movement-debug"];
  try {
    OBSOLETE_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch (e) {
  }

  // app/core/ui.js
  var toastEl = $("#toast");
  var toastTimer;
  function toast(msg, action) {
    toastEl.textContent = msg;
    toastEl.classList.toggle("has-action", !!action);
    if (action) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "toast-btn";
      b.textContent = action.label;
      b.addEventListener("click", () => {
        clearTimeout(toastTimer);
        toastEl.classList.remove("show");
        action.run();
      });
      toastEl.appendChild(b);
    }
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), action ? 6e3 : 4200);
  }

  // app/core/storage.js
  var isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  var BASIC_NEEDS = [
    { k: "water", n: "Вода", q: "Сколько воды сегодня?", a: ["Пью в течение дня", "Пара глотков", "Только кофе или энергетики"] },
    { k: "food", n: "Еда", q: "Когда была нормальная еда, не перекус?", a: ["Меньше 4 часов назад", "4–8 часов назад", "Больше 8 часов или не помню"] }
  ];
  var arrs = (o, ...ks) => {
    ks.forEach((k) => {
      o[k] = Array.isArray(o[k]) ? o[k].filter((x) => x !== null && x !== void 0) : [];
    });
    return o;
  };
  var SHAPE = {
    "vdoh-plan-hard": (o) => arrs(o, "signs", "self", "people", "pros", "safe"),
    "vdoh-support": (o) => arrs(o, "people", "places", "acts", "things"),
    "vdoh-timeout": (o) => arrs(o, "signs", "cool"),
    "vdoh-values": (l) => l.filter(isObj).map((x) => {
      ["r", "vals"].forEach((k) => {
        if (x[k] !== void 0 && !Array.isArray(x[k])) delete x[k];
      });
      return x;
    }),
    "vdoh-voice": (l) => l.filter((x) => typeof x === "string"),
    "vdoh-ifthen": (l) => l.filter((x) => typeof x === "string"),
    "vdoh-decisions": (l) => l.filter((x) => typeof x === "string"),
    "vdoh-fav": (l) => l.filter((x) => typeof x === "string"),
    "vdoh-hidden": (l) => l.filter((x) => typeof x === "string")
  };
  var jget = (k, d) => {
    let v;
    try {
      v = JSON.parse(store.get(k));
    } catch (e) {
      return d;
    }
    if (v === null || v === void 0) return d;
    if (Array.isArray(d)) v = Array.isArray(v) ? v.filter((x) => x !== null && x !== void 0) : null;
    else if (typeof d === "number") v = Number.isFinite(+v) && typeof v !== "object" ? +v : null;
    else if (d === null || typeof d === "object") v = isObj(v) ? v : null;
    else if (typeof v !== typeof d) v = null;
    if (v === null) return d;
    try {
      return SHAPE[k] ? SHAPE[k](v) : v;
    } catch (e) {
      return d;
    }
  };
  var jraw = (k, d) => {
    try {
      const value = JSON.parse(store.get(k));
      return value ?? d;
    } catch (error) {
      return d;
    }
  };
  var rawList = (k) => {
    const value = jraw(k, []);
    return Array.isArray(value) ? value : [];
  };
  var allowReplace = /* @__PURE__ */ new Set();
  var SAVE_LIMITS = { "vdoh-voice": 20, "vdoh-ifthen": 20, "vdoh-decisions": 20, "vdoh-letters": 30, "vdoh-grief": 30, "vdoh-bodymaps": 12, "vdoh-values": 12, "vdoh-dumps": 20, "vdoh-orders": 20, "vdoh-thoughts": 20 };
  var jset = (k, v) => {
    const limit = SAVE_LIMITS[k];
    if (limit && Array.isArray(v)) {
      const old = jget(k, []);
      if (old.length >= limit && v.length > old.length) {
        if (!allowReplace.has(k)) return false;
        const oldest = old.reduce((a, x, i) => isObj(x) && (+x.t || 0) < (+old[a]?.t || 0) ? i : a, isObj(old[0]) ? 0 : old.length - 1);
        const target = JSON.stringify(old[oldest]);
        const index = v.findIndex((x) => JSON.stringify(x) === target);
        if (index >= 0) v = v.filter((_, i) => i !== index);
      }
    }
    if (Array.isArray(v) && ["vdoh-future", "vdoh-dumps", "vdoh-orders", "vdoh-thoughts", "vdoh-letters", "vdoh-grief", "vdoh-bodymaps", "vdoh-values", "vdoh-deferred"].includes(k)) {
      const old = jget(k, []);
      const identity = (x) => JSON.stringify(isObj(x) ? Object.fromEntries(Object.entries(x).filter(([k2]) => k2 !== "seen")) : x);
      const identities = new Set(old.map(identity));
      v = v.map((x) => isObj(x) && !x.id && !identities.has(identity(x)) ? { ...x, id: `m${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, v: 1, source: k, updated: Date.now() } : x);
    }
    return mineSave(k, v);
  };
  function mineSave(k, v) {
    const raw = JSON.stringify(v);
    try {
      localStorage.setItem(k, raw);
      if (localStorage.getItem(k) !== raw) throw Error();
      return true;
    } catch (e) {
      toast("Не удалось сохранить. Текущий ввод оставлен — освободи место на устройстве и попробуй ещё раз.");
      return false;
    }
  }
  var MINE_BLOCKS = [
    { key: "plan_", pid: "plan", t: "Мой план на трудные дни", n: () => jget("vdoh-plan-hard", null) ? 1 : 0 },
    { key: "future_", pid: "future", t: "Письма в будущее", n: () => jget("vdoh-future", []).length },
    { key: "voice", pid: "voice", t: "Фразы поддержки", n: () => jget("vdoh-voice", []).length },
    { key: "ifthen_", pid: "ifthen", t: "Планы «если — то»", n: () => jget("vdoh-ifthen", []).length },
    { key: "decision_", pid: "problem", t: "Решения проблем", n: () => jget("vdoh-decisions", []).length },
    { key: "letter", pid: "letter", t: "Письма", n: () => jget("vdoh-letters", []).length },
    { key: "grief_", pid: "grief", t: "Письма о потере", n: () => jget("vdoh-grief", []).length },
    { key: "bodymap", pid: "scan", t: "Карты тела", n: () => jget("vdoh-bodymaps", []).length },
    { key: "values", pid: "values", t: "Компас ценностей", n: () => jget("vdoh-values", []).filter((x) => x.step).length },
    { key: "dump_", pid: "dump", t: "Выгрузки мыслей", n: () => jget("vdoh-dumps", []).length },
    { key: "order_", pid: "order", t: "Списки дел", n: () => jget("vdoh-orders", []).length },
    { key: "thoughts", pid: "thought", t: "Разборы мыслей", n: () => jget("vdoh-thoughts", []).length },
    { key: "support_", pid: "support", t: "Карта опоры", n: () => jget("vdoh-support", null) ? 1 : 0 },
    { key: "timeout_", pid: "timeout", t: "План тайм-аута", n: () => jget("vdoh-timeout", null) ? 1 : 0 },
    { key: "draw_", pid: "draw", t: "Рисунки", n: () => jget("vdoh-drawings", []).length },
    { key: "wave", pid: "wave", t: "Отложенные покупки и фонд", n: () => jget("vdoh-deferred", []).length + (jget("vdoh-fund", 0) ? 1 : 0) },
    { key: "evening_", pid: "evening", t: "Закрытые дни", n: () => jget("vdoh-evenings", []).length }
  ];
  var mineKey = { future_: "vdoh-future", plan_: "vdoh-plan-hard", dump_: "vdoh-dumps", order_: "vdoh-orders", draw_: "vdoh-drawings", thoughts: "vdoh-thoughts", support_: "vdoh-support", timeout_: "vdoh-timeout", voice: "vdoh-voice", ifthen_: "vdoh-ifthen", decision_: "vdoh-decisions", letter: "vdoh-letters", grief_: "vdoh-grief", bodymap: "vdoh-bodymaps", values: "vdoh-values", wave: "vdoh-deferred", evening_: "vdoh-evenings" };

  // app/core/format.js
  var clamp01 = (x) => Math.min(1, Math.max(0, x));
  var esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var plural = (n, f) => {
    const a = n % 10, b = n % 100;
    return f[b > 10 && b < 20 ? 2 : a === 1 ? 0 : a >= 2 && a <= 4 ? 1 : 2];
  };
  var minutesText = (n) => `${n} ${plural(n, ["минута", "минуты", "минут"])}`;
  var fmtDate = (t) => new Date(t).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });

  // data/catalog.js
  var GLYPH = {
    exhale: '<circle cx="28" cy="28" r="22"/><circle cx="28" cy="28" r="11"/><circle class="dot" cx="28" cy="17" r="2.6"/>',
    box: '<rect x="10" y="10" width="36" height="36" rx="9"/><circle class="dot" cx="28" cy="10" r="2.8"/>',
    relax: '<path d="M10 44L22 16L46 44Z"/><circle class="dot" cx="22" cy="16" r="2.8"/>',
    sigh: '<path d="M6 42c3-8 6-11 9-8 2-9 6-14 11-14 10 0 17 10 24 24"/><circle class="dot" cx="26" cy="20" r="2.6"/>',
    ground: '<circle cx="14" cy="15" r="8.5"/><circle cx="33" cy="15" r="6.5"/><circle cx="45" cy="29" r="5"/><circle cx="35" cy="42" r="3.6"/><circle class="dot" cx="21" cy="44" r="2.4"/>',
    pmr: '<ellipse cx="17" cy="28" rx="7" ry="16"/><circle cx="39" cy="28" r="13"/><circle class="dot" cx="39" cy="28" r="2.4"/>',
    scan: '<circle cx="28" cy="9" r="5"/><path d="M19 18h18l2 17H17zM22 35l-1 16M34 35l1 16M19 20l-6 14M37 20l6 14"/><circle class="dot" cx="28" cy="26" r="3"/>',
    dump: '<circle cx="17" cy="28" r="12"/><path d="M34 19h17M34 28h13M34 37h8"/><circle class="dot" cx="17" cy="28" r="2.4"/>',
    butterfly: '<circle cx="20" cy="28" r="13"/><circle cx="36" cy="28" r="13"/><circle class="dot" cx="9" cy="28" r="2.6"/>',
    shake: '<path d="M4 28l5-9 6 18 6-18 6 18 6-18 6 18 6-18 5 9"/><circle class="dot" cx="4" cy="28" r="2.4"/>',
    voice: '<path d="M9 12h24a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5H19l-8 7v-7H9a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5z"/><path d="M42 22h5a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-1v6l-7-6h-6"/><circle class="dot" cx="21" cy="21.5" r="2.4"/>',
    guilt: '<circle cx="28" cy="28" r="22"/><path d="M28 10.5l4.6 17.5-4.6 17.5-4.6-17.5z"/><circle class="dot" cx="28" cy="28" r="2.4"/>',
    letter: '<rect x="6" y="14" width="44" height="30" rx="5"/><path d="M8 17l20 15 20-15"/><circle class="dot" cx="28" cy="32" r="2.4"/>',
    wave: '<path d="M3 38c7 0 9-20 17-20s9 20 16 20 8-9 17-9"/><path d="M3 46h50" stroke-dasharray="2 5"/><circle class="dot" cx="20" cy="18" r="2.6"/>',
    ret: '<path d="M17 45c-4 0-6-6-5-12s4-10 8-10 5 5 4 11-3 11-7 11z"/><path d="M39 35c-4 0-6-6-5-12s4-10 8-10 5 5 4 11-3 11-7 11z"/><path d="M6 51h44" stroke-dasharray="2 4"/><circle class="dot" cx="28" cy="51" r="2.8"/>',
    wheel: '<circle cx="28" cy="28" r="21"/><circle cx="28" cy="28" r="9"/><path d="M28 7v12M28 37v12M7 28h12M37 28h12M13.2 13.2l8.5 8.5M34.3 34.3l8.5 8.5M42.8 13.2l-8.5 8.5M21.7 34.3l-8.5 8.5"/><circle class="dot" cx="36" cy="15" r="3"/>',
    values: '<circle cx="28" cy="28" r="23"/><path d="M28 5L28 8.5M49.9 20.9L46.5 22M41.5 46.6L39.5 43.8M14.5 46.6L16.5 43.8M6.1 20.9L9.5 22"/><path d="M28 11L29.4 21L28 30L26.6 21ZM39.4 24.3L33 27.4L26.1 28.6L32.4 25.6ZM33.3 35.3L29.6 31.4L26.8 26.4L30.8 30.6ZM17.4 42.6L22.5 33.2L29.2 26.4L24.8 34.9ZM15.6 24L23.2 25.4L29.9 28.6L22.6 27.3Z"/><circle class="dot" cx="18" cy="41.8" r="2.6"/>',
    needs: '<circle cx="28" cy="28" r="20" stroke-dasharray="8.4 2.1"/><circle cx="28" cy="28" r="8"/><circle class="dot" cx="28" cy="8" r="3"/>'
  };

  // data/wheel.js
  var WHEEL_EMOTIONS = [
    { id: "anticipation", n: "Ожидание", w: ["бдительность", "ожидание", "интерес"], body: "собранность, лёгкое напряжение, учащённое дыхание", need: "ясность: что будет дальше и к чему стоит подготовиться", good: true, note: "Внимание направлено на то, что впереди: хочется подготовиться или узнать, что будет дальше." },
    { id: "joy", n: "Радость", w: ["восторг", "радость", "покой"], body: "лёгкость, тепло, расслабленные плечи", need: "прожить это и, если хочется, поделиться с кем-то", good: true, note: "Радость показывает, что тебе хорошо, — это стоит заметить." },
    { id: "trust", n: "Доверие", w: ["восхищение", "доверие", "принятие"], body: "расслабленность, ровное дыхание, мягкость в груди", need: "близость, опора и взаимность", good: true, note: "Рядом безопасно, на кого-то или что-то можно опереться. Потребность в близости и сотрудничестве." },
    { id: "fear", n: "Страх", w: ["ужас", "страх", "опасение"], body: "сжатие в груди, холодные руки, быстрый пульс", need: "безопасность и ясность: что именно угрожает и что можно сделать", rec: ["sigh", "ground"], why: "когда страшно", note: "Страх предупреждает об опасности — настоящей или ожидаемой." },
    { id: "surprise", n: "Удивление", w: ["изумление", "удивление", "отвлечение"], body: "замирание, задержка дыхания, поднятые плечи", need: "время, чтобы сориентироваться", rec: ["ground"], why: "чтобы вернуться к настоящему", note: "Что-то оказалось неожиданным. Можно дать себе время сориентироваться и понять, что происходит." },
    { id: "sadness", n: "Грусть", w: ["горе", "грусть", "задумчивость"], body: "тяжесть в груди, ком в горле, слабость", need: "утешение, время и поддержка близких", rec: ["voice"], why: "когда грустно", note: "Грусть появляется, когда что-то потеряно или не случилось. Ей нужно время и забота." },
    { id: "disgust", n: "Отвращение", w: ["омерзение", "отвращение", "скука"], body: "тошнота, сжатые губы, желание отстраниться", need: "дистанция от неприятного и чёткие границы", rec: ["ground", "voice"], why: "чтобы позаботиться о себе", note: "Хочется отдалиться от того, что неприятно или неприемлемо. Можно заметить, что именно вызывает это чувство." },
    { id: "anger", n: "Злость", w: ["ярость", "злость", "раздражение"], body: "жар, напряжённые челюсть, плечи и кулаки", need: "граница, справедливость или возможность высказаться", rec: ["sigh", "wave"], why: "когда злишься", note: "Злость часто говорит, что нарушены твои границы или что-то несправедливо." }
  ];

  // data/practices.js
  var PRACTICES = [
    {
      id: "exhale",
      popular: 1,
      type: "breath",
      pattern: "long",
      title: "Длинный выдох",
      min: 2,
      quiet: true,
      desc: "Снижает напряжение · 4–6",
      feel: { anxiety: 3, tension: 2, anger: 2, sleep: 2 },
      want: ["calm", "relax"],
      kind: "breath",
      load: "min",
      why: "Медленное дыхание, около шести вдохов в минуту, помогает телу выйти из режима тревоги. Дыханием можно управлять напрямую, в отличие от мыслей, поэтому эффект можно заметить уже за пару минут.",
      how: ["Сядь удобно, одну ладонь положи на живот.", "Вдыхай носом на 4 счёта — живот мягко поднимается.", "Выдыхай ртом на 6 счётов, как будто остужаешь чай.", "Если закружится голова, подыши как обычно и продолжи позже."],
      outro: "Заметь, стало ли дыхание ровнее, а плечи ниже. Этот ритм всегда ждёт на первом экране."
    },
    {
      id: "box",
      type: "breath",
      pattern: "box",
      title: "Квадратное дыхание",
      min: 3,
      quiet: true,
      desc: "Возвращает фокус · 4–4–4–4",
      feel: { focus: 3, thoughts: 2, anxiety: 2 },
      want: ["focus", "calm"],
      kind: "breath",
      load: "min",
      why: "Ровный счёт занимает внимание, и на прокручивание мыслей его остаётся меньше. Паузы помогают держать ровный ритм.",
      how: ["Выпрями спину, плечи опусти.", "Вдох на 4 счёта, пауза на 4, выдох на 4 и снова пауза на 4.", "Паузы без напряжения: просто не дыши, пока идёт счёт.", "Можно мысленно рисовать квадрат, по стороне на каждую фазу.", "Если кружится голова или паузы даются тяжело, дыши без задержек. При болезнях сердца или лёгких и во время беременности лучше «Длинный выдох»."],
      outro: "Если внимание стало собраннее — хорошо. Квадрат удобно делать на ходу и даже на встрече: никто не заметит."
    },
    {
      id: "sigh",
      popular: 2,
      type: "breath",
      pattern: "sigh",
      title: "Двойной вдох",
      min: 1,
      quiet: true,
      desc: "Снижает тревожность · 2–1–7",
      feel: { anxiety: 3, anger: 3 },
      want: ["calm"],
      kind: "breath",
      load: "min",
      why: "Второй короткий вдох расправляет лёгкие полнее, а длинный выдох помогает снизить возбуждение. Тело само так вздыхает, когда успокаивается, — практика повторяет этот механизм нарочно.",
      how: ["Сделай вдох носом.", "Не выдыхая, добери ещё немного воздуха коротким вторым вдохом.", "Медленно выдохни ртом, до конца.", "Часто хватает нескольких повторов, чтобы стало немного спокойнее.", "Если закружится голова, подыши как обычно и продолжи позже. При болезнях сердца или лёгких и во время беременности лучше «Длинный выдох»."],
      outro: "Он короткий, поэтому его удобно держать под рукой, когда нужно сбавить обороты."
    },
    {
      id: "relax",
      type: "breath",
      pattern: "relax",
      title: "Дыхание 4–7–8",
      min: 1,
      noMore: true,
      quiet: true,
      ogImage: "og.png",
      desc: "Помогает уснуть",
      seoDesc: "Дыхание 4–7–8 с подсказками: вдох на 4 счёта, пауза на 7 и выдох на 8. Короткая практика перед сном, без регистрации.",
      feel: { sleep: 3, tension: 2, thoughts: 1 },
      want: ["sleep", "relax"],
      kind: "breath",
      load: "min",
      why: "Долгий выдох и пауза замедляют дыхание, а счёт занимает внимание, и для мыслей остаётся меньше места. Начинать лучше с четырёх кругов: длинные задержки с непривычки могут вызвать лёгкое головокружение.",
      how: ["Выпрями спину, плечи опусти.", "Вдох на 4 счёта, пауза на 7, выдох на 8.", "Паузы без напряжения: просто не дыши, пока идёт счёт.", "Если закружится голова, подыши как обычно и продолжи позже. При болезнях сердца или лёгких и во время беременности лучше «Длинный выдох» — в нём нет задержек."],
      outro: "Заметь, стало ли дыхание ровнее, а плечи ниже."
    },
    {
      id: "ground",
      type: "ground",
      title: "5-4-3-2-1",
      min: 3,
      quiet: true,
      desc: "Пять вещей, которые видишь, четыре звука, три касания. Возвращает в «здесь и сейчас», когда накрывает.",
      feel: { anxiety: 3, fog: 2, thoughts: 2 },
      want: ["calm", "confident"],
      kind: "senses",
      load: "min",
      why: "Задание занимает внимание целиком и переводит его с тревожных мыслей на то, что происходит вокруг прямо сейчас.",
      how: ["Оглядывайся и называй про себя то, что замечаешь.", "На каждом шаге отмечай найденное кнопкой.", "Особенное искать не нужно: подойдёт что угодно — стол, шум машин, ткань рукава."],
      outro: "Если снова накроет, можно пройти круг ещё раз. Иногда хватает и первых двух ступенек."
    },
    {
      id: "pmr",
      type: "pmr",
      title: "Напрячь и отпустить",
      min: 3,
      quiet: false,
      desc: "Семь групп мышц: напрячь на пять секунд и отпустить. Перед каждой — короткий отсчёт, чтобы успеть прочитать и приготовиться.",
      feel: { tension: 3, sleep: 2, anxiety: 1 },
      want: ["relax", "sleep"],
      kind: "body",
      load: "min",
      why: "После сильного напряжения мышца расслабляется глубже, чем была до него, и разница хорошо ощущается. Со временем становится проще замечать зажим раньше, чем он превратится в боль.",
      how: ["Сядь или ляг так, чтобы ничего не давило.", "Перед каждой группой — отсчёт 3-2-1: успей прочитать, что напрячь.", "Напрягай примерно вполсилы, без боли. Если телефон умеет вибрировать, он отсчитывает секунды — можно закрыть глаза.", "Главное — момент, когда отпускаешь: заметь, как меняется ощущение.", "Если есть травма, боль или мышцу сводит — пропусти эту группу кнопкой «дальше». При беременности живот не напрягай."],
      outro: "Запомни разницу между «напряжено» и «отпущено». Со временем отпускать получится и без предварительного напряжения."
    },
    {
      id: "scan",
      type: "bodymap",
      title: "Карта тела",
      min: 7,
      quiet: true,
      desc: "Отметить на силуэте, где что-то ощущается, и понять, о чём это может говорить. Или пройти по телу сверху вниз.",
      feel: { unclear: 3, tension: 2, fog: 1, sleep: 1 },
      want: ["understand", "relax"],
      kind: "body",
      load: "min",
      why: "Эмоции почти всегда отражаются в теле: тревога сжимает грудь, злость — челюсть. Когда видно, где что происходит, проще понять, что чувствуешь, и отпустить лишнее напряжение.",
      how: ["Коснись места на силуэте, где сейчас что-то ощущается, и выбери, что именно: сжато, тяжело, пусто…", "Или нажми «Пройти по порядку» — внимание пройдёт от макушки до стоп, спереди и сзади, по зоне за раз.", "Ничего не нужно менять специально — только замечать."],
      outro: "Не торопись вставать. Если практика была перед сном, можно просто остаться лежать."
    },
    {
      id: "dump",
      popular: 3,
      type: "dump",
      title: "Выгрузить мысли",
      min: 8,
      quiet: true,
      desc: "Выписать всё, что крутится в голове, и разобрать по срочности, важности и тому, что от тебя зависит.",
      feel: { thoughts: 3, overload: 3, sleep: 2, focus: 1 },
      want: ["clear", "todo"],
      kind: "write",
      load: "min",
      why: "Голова пытается удерживать все незаконченные дела и тревоги сразу, и это утомляет. На экране мысли становятся конечным списком. Когда видно, что срочно, что важно и что от тебя не зависит, проще выбрать с чего начать и разрешить себе отпустить остальное.",
      how: ["Выпиши всё, что крутится в голове, по одной мысли на строку (до 10).", "По каждой отметь: можно ли что-то сделать, насколько срочно и важно, и первый маленький шаг.", "Получится план: что делать сейчас, что запланировать и что отпустить. План сохранится в «Моё»."],
      outro: "Голове не обязательно держать всё сразу. Если мысли снова закрутятся, можно вернуться и выписать их ещё раз."
    },
    {
      id: "butterfly",
      type: "butterfly",
      title: "Объятие бабочки",
      min: 2,
      quiet: false,
      desc: "Руки крест-накрест на плечах и мягкие поочерёдные похлопывания. Успокаивает, когда эмоций слишком много.",
      feel: { anxiety: 3, sad: 2 },
      want: ["calm", "confident"],
      kind: "body",
      load: "min",
      why: "Ритмичные попеременные прикосновения успокаивают, примерно как укачивание. Само объятие даёт ощущение опоры и защищённости.",
      how: ["Скрести руки на груди так, чтобы ладони легли на плечи или ключицы.", "Похлопывай ладонями по очереди — левой, правой — в такт кругам на экране.", "Дыши как обычно. Глаза можно закрыть: со звуком хлопки слышны слева и справа, лучше в наушниках.", "Три подхода по полминуты с короткими паузами.", "Если больно поднимать руки, похлопывай ладонями по бёдрам."],
      outro: "Посиди ещё немного, не убирая рук, если так спокойнее."
    },
    {
      id: "shake",
      type: "steps",
      title: "Встряхнуться",
      quiet: false,
      desc: "Две минуты простого движения, чтобы стряхнуть вялость и вернуть ясность.",
      feel: { tired: 3, fog: 2, anger: 1 },
      want: ["energy", "calm"],
      kind: "body",
      load: "act",
      why: "Простое движение разгоняет кровь, разминает напряжённые мышцы и помогает телу переключиться из вялости в бодрость. А спокойный выдох в конце возвращает ясность.",
      how: ["Встань. Со стороны это похоже на обычную разминку.", "Следуй подсказкам: движения по 15–20 секунд, дыхание короче.", "Двигайся в удобной амплитуде, без рывков."],
      outro: "Заметь, где в теле стало теплее. Этого может хватить, чтобы вернуться к делам.",
      steps: [
        { t: "Встань", d: "Стопы на ширине плеч, колени чуть мягкие.", s: 8 },
        { t: "Встряхни кисти", d: "Как будто стряхиваешь с них воду. Быстро и свободно.", s: 20, k: "move" },
        { t: "Покрути плечами", d: "Большие круги назад. Пусть лопатки двигаются.", s: 20, k: "move" },
        { t: "Потянись вверх", d: "Руки к потолку, тянись макушкой. Можно зевнуть.", s: 15, k: "release" },
        { t: "Попружинь", d: "Мягко покачайся на носках, как будто под музыку. Если шатает, держись за стол или стену.", s: 20, k: "move" },
        { t: "Три бодрых вдоха", d: "Короткий вдох носом, спокойный выдох ртом. Три раза.", s: 15, br: { c: 3, i: 1.5, o: 3.5 } },
        { t: "Замри", d: "Постой спокойно. Заметь, как стучит сердце.", s: 12 },
        { t: "Медленный вдох", d: "Вдох носом на четыре счёта — плечи расправляются.", s: 5, k: "release", br: { c: 1, i: 4, o: 0 } },
        { t: "Длинный выдох", d: "Выдох ртом на шесть счётов. Тело успокаивается.", s: 7, br: { c: 1, i: 0, o: 6 } },
        { t: "Ещё раз", d: "Вдох на четыре — и медленный выдох на шесть.", s: 12, br: { c: 1, i: 4, o: 6 } },
        { t: "Заметь", d: "Где в теле стало теплее? Бодрость осталась, а суета ушла.", s: 10 }
      ]
    },
    {
      id: "voice",
      type: "voice",
      title: "Голос поддержки",
      min: 6,
      quiet: true,
      desc: "Ответить внутреннему критику так, как ответили бы близкому другу: сначала ладонь на сердце и три доброжелательные фразы, затем слова поддержки себе.",
      feel: { selfcrit: 3, guilt: 2, sad: 2 },
      want: ["confident", "calm"],
      kind: "self",
      load: "min",
      why: "С собой мы часто строже, чем с кем-либо. Самокритика включает в теле режим угрозы, доброе отношение — режим заботы. Когда смотришь глазами друга, видно: с тобой всё в порядке, просто сейчас трудно. Исследования самосострадания (К. Нефф) показывают, что оно не делает ленивее, а помогает быстрее восстанавливаться после ошибок.",
      how: ["Запиши, что говорит внутренний критик, — его словами, как есть.", "Положи ладонь на сердце и тихо проговори три фразы.", "Представь, что так о себе говорит близкий человек, и ответь ему.", "Прочитай свой ответ медленно — теперь себе."],
      outro: "Тёплый голос поначалу звучит непривычно — это нормально. Сохранённые фразы хранятся в «Моём»."
    },
    {
      id: "guilt",
      type: "compass",
      title: "Компас вины",
      min: 5,
      quiet: true,
      desc: "Несколько вопросов помогут понять, что это за вина: подсказка что-то исправить или груз, который можно отпустить.",
      feel: { guilt: 3, selfcrit: 2 },
      want: ["todo", "confident"],
      kind: "cbt",
      load: "min",
      why: "Вина полезна, когда подсказывает, что исправить. Но часто мы берём на себя чужую ответственность или стыдим себя за то, что изменить уже нельзя. Когда понятно, какая это вина, проще решить: действовать или отпустить.",
      how: ["Вспомни ситуацию, из-за которой виновато или стыдно.", "Ответь на четыре коротких вопроса — честно и без оценки.", "Компас покажет, какая это вина и что с ней можно сделать."],
      outro: "Вина, которая указала путь, свою работу сделала. Держать её дольше не обязательно."
    },
    {
      id: "letter",
      type: "letter",
      title: "Неотправленное письмо",
      min: 15,
      quiet: true,
      desc: "Написать всё, что не удалось сказать: человеку, себе в прошлом или тому, кого больше нет. Никто это не прочтёт, поэтому можно честно.",
      feel: { hurt: 3, sad: 2, anger: 2 },
      want: ["calm", "understand"],
      kind: "write",
      load: "min",
      why: "Высказанные чувства, пусть и на бумаге, легче отпустить: они перестают крутиться внутри. Письмо, которое не нужно отправлять, позволяет говорить честно, без оглядки на то, как его примут.",
      how: ["Выбери, кому письмо: человеку, себе в прошлом или тому, кого больше нет.", "Пиши как пишется. Если застрянешь, подсказки помогут продолжить.", "В конце реши: сохранить письмо, стереть или сжечь. Одну строку из него можно оставить себе.", "Если в письме всплывает что-то очень тяжёлое, например насилие или травма, можно остановиться в любой момент. С такими темами лучше работать вместе с психологом."],
      outro: "Заметь, что изменилось внутри. Если письмо сохранено, его можно перечитать в «Моём»."
    },
    {
      id: "wave",
      type: "wave",
      title: "Переждать волну",
      min: 10,
      quiet: true,
      desc: "Когда тянет сделать что-то прямо сейчас: купить, съесть, сорваться. Желание растёт, достигает пика и спадает.",
      feel: { impulse: 3, anger: 1 },
      want: ["calm", "todo"],
      kind: "dbt",
      load: "min",
      why: "Любой импульс похож на волну: он поднимается, достигает пика и спадает, обычно за 10–20 минут. Если не бороться и не поддаваться, а наблюдать, выдерживать с каждым разом легче. С покупками хорошо работает пауза в 48 часов: она отделяет нужное от минутного.",
      how: ["Отметь, что тянет сделать и насколько сильно.", "Десять минут просто наблюдай за волной и, когда захочется, отмечай на графике, как меняется желание.", "Решать, что делать, можно после — когда волна спадёт."],
      outro: "Волна прошла, а решение осталось за тобой. Каждый раз, когда получается переждать, следующий даётся легче."
    },
    {
      id: "ret",
      type: "ret",
      title: "Заземление",
      min: 2,
      quiet: true,
      desc: "Когда всё кажется далёким и ненастоящим — шесть шагов по телу и комнате: стопы, ладони, предмет в руке, опора, место, выдох. Шаги сменяются сами.",
      feel: { fog: 3, anxiety: 2, unclear: 1 },
      want: ["confident", "clear"],
      kind: "body",
      load: "min",
      why: "Когда кажется, что всё нереально, помогают простые ощущения: давление пола, тепло ладоней, собственный голос. Они возвращают внимание из головы в «здесь и сейчас». Небольшой предмет в руке — точка опоры, до которой всегда можно дотянуться: если носить его с собой, он сам начнёт напоминать: я здесь.",
      how: ["Шесть коротких шагов примерно на две минуты: стопы, ладони, предмет в руке, опора, место, выдох.", "Шаги сменяются сами, под текстом идёт отсчёт. Нужно больше времени — нажми «Пауза», меньше — «Дальше».", "Если отвлёкся — просто вернись к шагу, торопиться не нужно."],
      outro: "Если такое случается часто или подолгу не отпускает — стоит рассказать об этом психотерапевту."
    },
    {
      id: "wheel",
      type: "wheel",
      title: "Колесо эмоций",
      min: 3,
      quiet: true,
      desc: "От общего «плохо» к точному слову: тревога, обида, разочарование. Когда у чувства есть имя, с ним проще.",
      feel: { unclear: 3, sad: 1, overload: 1, anger: 1 },
      want: ["understand"],
      kind: "observe",
      load: "min",
      why: "Когда у чувства есть точное название, оно становится понятнее и меньше пугает. Многим помогает уже то, что чувство названо, хотя заметно это бывает не сразу.",
      how: ["Коснись сектора. Ближе к центру — сильнее, к краю — мягче. Можно выбрать несколько чувств: они часто приходят вместе.", "Если слово не находится, введи его в поле или открой подсказки: слова вроде «обида» или «пустота» и ощущения в теле.", "Подходящие слова можно выбрать и в режиме «Список».", "В конце отметь, стало ли яснее, что ты чувствуешь."],
      seoList: { h: "Восемь основных эмоций и их оттенки", items: WHEEL_EMOTIONS.map((f) => [f.n, f.w.join(", ") + ". " + f.note]) },
      outro: "Названное чувство проще заметить и понять. Если захочется, можно вернуться и посмотреть, изменилось ли что-то через час."
    },
    {
      id: "values",
      type: "values",
      title: "Компас ценностей",
      min: 5,
      quiet: true,
      desc: "Пять областей жизни: что для тебя в них важно и насколько получается этому следовать. Не «всё ли хорошо», а куда стоит направить внимание.",
      feel: { unclear: 1, tired: 1, sad: 1 },
      want: ["todo", "understand"],
      kind: "observe",
      load: "min",
      why: "Когда много сил уходит на «надо», легко потерять из виду то, что по-настоящему важно. Компас не оценивает, а показывает, где важное расходится с тем, что получается, и помогает выбрать, с чего начать.",
      how: ["В каждой области выбери до двух ориентиров — того, что для тебя важно. Область можно пропустить.", "Оцени, насколько удавалось жить так за последние 2 недели, от 0 до 10.", "В конце выбери один ориентир для внимания и маленький шаг."],
      outro: "Маленький шаг в сторону своих ценностей значит больше, чем большой план, который так и остался планом."
    },
    {
      id: "needs",
      type: "needs",
      title: "Чекап потребностей",
      min: 2,
      quiet: true,
      desc: "Иногда плохо не «вообще», а потому что давно не было воды, еды или тишины. Двенадцать коротких вопросов — и карта покажет, чего не хватает.",
      feel: { tired: 2, unclear: 2, overload: 1, sad: 1 },
      want: ["understand", "energy"],
      kind: "self",
      load: "min",
      why: "Настроение сильно зависит от простых вещей: сна, еды, воды, движения, общения. Когда чего-то давно не было, мир кажется тяжелее — и никакая техника не заменит стакан воды или прогулку.",
      how: ["Двенадцать вопросов по три на экране — отвечай первым, что подходит.", "Когда все три отмечены, экран перелистнётся сам.", "В конце — круговая карта и список того, с чего начать."],
      outro: "Базовое — не мелочь. Если сегодня удалось закрыть хотя бы одну потребность, это уже забота о себе."
    }
  ];
  PRACTICES.forEach((p) => {
    if (p.steps) p.min = Math.max(1, Math.round(p.steps.reduce((s, x) => s + x.s, 0) / 60));
  });
  var byId = Object.fromEntries(PRACTICES.map((p) => [p.id, p]));
  var SLUG = {
    exhale: "dlinnyj-vydoh",
    box: "kvadratnoe-dyhanie",
    sigh: "dvojnoj-vdoh",
    relax: "dyhanie-4-7-8",
    ground: "5-4-3-2-1",
    pmr: "napryach-i-otpustit",
    scan: "karta-tela",
    ret: "zazemlenie",
    wheel: "koleso-emocij",
    values: "kompas-cennostej",
    needs: "chekap-potrebnostej",
    dump: "vygruzit-mysli",
    butterfly: "obyatie-babochki",
    shake: "vstryahnutsya",
    voice: "golos-podderzhki",
    guilt: "kompas-viny",
    letter: "neotpravlennoe-pismo",
    wave: "perezhdat-volnu"
  };
  PRACTICES.forEach((p) => {
    p.slug = SLUG[p.id];
  });
  var bySlug = Object.fromEntries(PRACTICES.map((p) => [p.slug, p]));

  // data/shelves.js
  var SHUFFLE_THEMES = [["mix", "Вперемешку"], ["nature", "Природа"], ["home", "Дом и вещи"], ["food", "Еда"]];
  var PLACEMENT = {
    ask: ["rel"],
    box: ["breath"],
    butterfly: ["body", "dbt"],
    circle: ["cbt"],
    cocoon: ["senses", "sleep"],
    draw: ["write", "observe"],
    dump: ["write", "cbt", "sleep"],
    evening: ["write", "sleep"],
    exhale: ["breath", "sleep"],
    focus: ["steps"],
    future: ["write"],
    gps: ["observe", "cbt"],
    grief: ["self"],
    ground: ["senses", "dbt"],
    guilt: ["self", "cbt", "rel"],
    heavy: ["body", "sleep"],
    ifthen: ["steps"],
    jar: ["senses", "dbt"],
    leaves: ["observe"],
    letter: ["write", "dbt", "rel"],
    needs: ["self"],
    order: ["steps", "cbt"],
    plan: ["self"],
    pmr: ["body", "sleep"],
    problem: ["cbt", "steps"],
    relax: ["breath", "sleep"],
    ret: ["body", "senses", "dbt"],
    scan: ["body", "observe"],
    scen: ["cbt"],
    shake: ["body"],
    shuffle: ["sleep"],
    sigh: ["breath", "dbt"],
    start: ["steps"],
    stretch: ["body", "sleep"],
    charge: ["body"],
    support: ["self", "rel"],
    thought: ["cbt"],
    timeout: ["dbt", "rel"],
    values: ["observe"],
    voice: ["self", "dbt"],
    wave: ["dbt", "observe"],
    wheel: ["observe", "dbt"]
  };
  var BEDTIME = [];
  PRACTICES.forEach((p) => {
    const list = PLACEMENT[p.id] || [];
    p.shelves = list.filter((k) => k !== "sleep");
    if (list.includes("sleep")) BEDTIME.push(p.id);
  });
  var SHELF_GLYPH = {
    all: GLYPH.exhale,
    tests: GLYPH.needs,
    sleep: GLYPH.evening,
    start: '<circle cx="28" cy="28" r="20" stroke-dasharray="3 5"/><circle cx="28" cy="28" r="9"/><circle class="dot" cx="28" cy="28" r="3"/>',
    rel: '<circle cx="20" cy="28" r="13"/><circle cx="36" cy="28" r="13"/><circle class="dot" cx="28" cy="28" r="2.6"/>',
    fav: '<path d="M28 45s-15-9-15-20a8.5 8.5 0 0 1 15-5 8.5 8.5 0 0 1 15 5c0 11-15 20-15 20z"/><circle class="dot" cx="28" cy="27" r="2.6"/>',
    breath: '<circle cx="28" cy="28" r="21"/><circle cx="28" cy="28" r="12"/><circle class="dot" cx="28" cy="28" r="4"/>',
    body: '<circle cx="28" cy="11" r="6"/><path d="M28 18v17M16 25l12 4 12-4M20 50l8-15 8 15"/><circle class="dot" cx="28" cy="29" r="2.4"/>',
    senses: '<path d="M6 28c6-10 14-15 22-15s16 5 22 15c-6 10-14 15-22 15S12 38 6 28z"/><circle cx="28" cy="28" r="7"/><circle class="dot" cx="28" cy="28" r="2.6"/>',
    observe: '<path d="M5 40c8-4 14-4 22 0s14 4 24 0"/><ellipse cx="22" cy="24" rx="10" ry="6" transform="rotate(-20 22 24)"/><circle class="dot" cx="22" cy="24" r="2.4"/>',
    cbt: '<path d="M12 36a10 10 0 0 1 2-19 12 12 0 0 1 23-2 9 9 0 0 1 7 16"/><path d="M20 30c4-6 10 6 16-2" stroke-dasharray="2 3"/><circle class="dot" cx="16" cy="44" r="2.6"/><circle cx="10" cy="50" r="1.6"/>',
    dbt: '<path d="M3 38c7 0 9-20 17-20s9 20 16 20 8-9 17-9"/><circle class="dot" cx="20" cy="18" r="2.6"/>',
    self: '<path d="M10 40c4-10 10-14 18-14s14 4 18 14"/><path d="M28 30s-8-5-8-11a4.6 4.6 0 0 1 8-2.8 4.6 4.6 0 0 1 8 2.8c0 6-8 11-8 11z"/><circle class="dot" cx="28" cy="20" r="2"/>',
    steps: '<path d="M6 46h11v-9h11v-9h11v-9h11"/><circle class="dot" cx="11" cy="41" r="2.8"/>',
    write: '<path d="M14 44l3-11 21-21 8 8-21 21z"/><path d="M34 16l8 8"/><path d="M8 50c8-3 14 2 22-1"/><circle class="dot" cx="17" cy="33" r="2.2"/>'
  };

  // app/practice/config.js
  var INTRO_EXTRA = {};
  var savedIntro = (b, open) => ({ html: '<div class="saved"><h3 class="mini-h">' + esc(b.key === "letter" ? "Сохранённые письма" : b.t) + '</h3><button class="link-btn" type="button" data-view-saved>Открыть в «Моём»</button></div>', bind(s) {
    $("[data-view-saved]", s).addEventListener("click", () => open("/moe/saved/" + b.key + "/"));
  } });
  var SHUF_MIN = [5, 10, 20];
  var SHUF_PACE = [[15, "Спокойный"], [11, "Обычный"], [8, "Быстрый"]];
  var SHUF_SND = [["off", "Без звука"], ["rain", "Дождь"], ["relax", "Релакс"]];
  var shufCfg = () => {
    const o = jget("vdoh-shuf", {});
    return {
      min: SHUF_MIN.includes(o.min) ? o.min : 10,
      pace: SHUF_PACE.some((x) => x[0] === o.pace) ? o.pace : 11,
      theme: SHUFFLE_THEMES.some((x) => x[0] === o.theme) ? o.theme : "mix",
      snd: SHUF_SND.some((x) => x[0] === o.snd) ? o.snd : "off",
      vol: Number.isFinite(o.vol) && o.vol >= 0.05 && o.vol <= 1 ? Math.round(o.vol * 20) / 20 : 0.5
    };
  };
  var shufSet = (patch) => store.set("vdoh-shuf", JSON.stringify({ ...shufCfg(), ...patch }));
  var COCOON_NOISES = [["white", "Белый"], ["pink", "Розовый"], ["brown", "Коричневый"]];
  var COCOON_SOUNDS = [["rain", "Дождь"], ["storm", "Гроза"], ["sea", "Море"], ["river", "Река"], ["train", "Поезд"]];
  var COCOON_KINDS = [...COCOON_NOISES, ...COCOON_SOUNDS].map((x) => x[0]);
  INTRO_EXTRA.shuffle = () => ({
    html: "",
    bind(s) {
      const tag = $(".p-facts .tag", s);
      if (tag) tag.textContent = minutesText(shufCfg().min);
    }
  });
  var FOCUS_STALE = 3 * 3600 * 1e3;

  // app/practice/env.js
  var practiceEnv = {
    open() {
    },
    has: () => false,
    recs: () => "",
    bind() {
    },
    block(head, list) {
      const html = practiceEnv.recs(list);
      return { html: html ? `<h3 class="rec-h">${head}</h3>${html}` : "", bind: (s) => practiceEnv.bind(s) };
    },
    next: (list) => practiceEnv.block("Что может помочь дальше", list),
    help() {
    },
    mine() {
    },
    tel: () => []
  };

  // app/tests/chat.js
  function recItemsHTML(items) {
    return `<ul class="rec-list">${items.map((r) => {
      const inner = `
      <svg class="rec-glyph glyph" viewBox="0 0 56 56" aria-hidden="true">${r.glyph}</svg>
      <span><span class="rec-name">${esc(r.title)}</span><span class="rec-why">Помогает, ${esc(r.why)}</span></span>
      <span class="rec-time">${esc(r.time)}</span>`;
      return `<li>${r.href ? `<a class="rec" href="${esc(r.href)}" data-rec="${esc(r.id)}">${inner}</a>` : `<button class="rec" type="button" data-rec="${esc(r.id)}">${inner}</button>`}</li>`;
    }).join("")}</ul>`;
  }

  // app/shell/state.js
  var sheetViews = /* @__PURE__ */ new Map();
  var shell = { nav: null, back: null, stepBack: null, privacy: null, exit: null, scroller: null };
  var trail = { entry: 0, depth: 0, restoring: false, originY: 0 };

  // app/core/popup.js
  var pop = $("#pop");
  var popScrim = $("#popScrim");
  var popLayer = { push() {
  }, drop(then) {
    if (then) then();
  } };
  var popOnClose = null;
  var popHideTimer = null;
  function closePop(fromHistory, then) {
    if (pop.hidden) {
      if (then) then();
      return;
    }
    if (fromHistory !== true) popLayer.drop(then);
    pop.classList.remove("open");
    popScrim.classList.remove("open");
    if (!document.body.classList.contains("menu-open")) root.classList.remove("lock");
    const f = popOnClose;
    popOnClose = null;
    if (f) f();
    popHideTimer = setTimeout(() => {
      pop.hidden = true;
      popScrim.hidden = true;
      pop.innerHTML = "";
    }, 460);
    if (fromHistory === true && then) then();
  }
  popScrim.addEventListener("click", () => closePop());
  var confirmOpen = null;
  function askConfirm(text, ok, safe = false) {
    if (confirmOpen) return Promise.resolve(false);
    return new Promise((resolve) => {
      const focus = document.activeElement, box = document.createElement("div");
      box.className = "confirm";
      box.innerHTML = `<section role="alertdialog" aria-modal="true" aria-labelledby="confirmText"><p id="confirmText"${text.length > 60 ? ' class="long"' : ""}>${esc(text)}</p><button class="btn ${safe ? "btn-primary" : "btn-ink"} btn-wide" type="button" data-confirm-ok>${esc(ok)}</button><button class="btn btn-ghost btn-wide" type="button" data-confirm-no>Отмена</button></section>`;
      const surfaces = [...document.body.children].filter((x) => x.tagName !== "SCRIPT"), before = surfaces.map((x) => x.inert);
      document.body.appendChild(box);
      surfaces.forEach((x) => x.inert = true);
      const close = (yes) => {
        box.remove();
        surfaces.forEach((x, i) => x.inert = before[i]);
        confirmOpen = null;
        document.removeEventListener("keydown", key, true);
        removeEventListener("popstate", back);
        if (focus && focus.isConnected !== false) focus.focus?.({ preventScroll: true });
        resolve(yes);
      };
      const back = () => close(false);
      const key = (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopImmediatePropagation();
          close(false);
        } else if (e.key === "Tab") {
          const b = $$("button", box);
          e.preventDefault();
          (document.activeElement === b[0] ? b[1] : b[0]).focus();
        }
      };
      document.addEventListener("keydown", key, true);
      addEventListener("popstate", back);
      confirmOpen = box;
      $("[data-confirm-ok]", box).addEventListener("click", () => close(true));
      $("[data-confirm-no]", box).addEventListener("click", () => close(false));
      $("[data-confirm-no]", box).focus();
    });
  }
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !pop.hidden && pop.classList.contains("open")) {
      e.stopPropagation();
      closePop();
    }
  }, true);

  // app/core/limits.js
  var LIMIT_TEXT = "Достигнут лимит записей. Заменить старейшую запись новой? Отмена сохранит прежние записи и текущий ввод.";
  var atLimit = (k) => !!SAVE_LIMITS[k] && jget(k, []).length >= SAVE_LIMITS[k];
  function withReplace(keys, run) {
    keys.forEach((k) => allowReplace.add(k));
    try {
      return run();
    } finally {
      keys.forEach((k) => allowReplace.delete(k));
    }
  }
  function withLimit(k, run) {
    if (!atLimit(k)) return run();
    askConfirm(LIMIT_TEXT, "Заменить старейшую").then((yes) => {
      if (yes) withReplace([k], run);
    });
    return false;
  }

  // app/breath/views.js
  var Players = /* @__PURE__ */ new Set();
  var SPIRAL = (() => {
    const pts = [], len = [0];
    for (let i = 0; i <= 216; i++) {
      const th = 18.51 * i / 216, r = 2.4 + 6.89 * th, a = th - 1.236;
      pts.push([r * Math.cos(a), r * Math.sin(a)]);
      if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    return { pts, len, d: "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") };
  })();

  // data/breath.js
  var BREATH_VIEW_KEYS = ["circle", "dandelion", "spiral", "bubble", "rings", "water", "rosette", "particles", "wave", "lungs"];

  // audio.js
  var AudioKit = (() => {
    const AC = window.AudioContext || window.webkitAudioContext;
    let ctx = null, out = null, noiseBuf = null;
    function ensure() {
      if (!AC) return null;
      if (!ctx) {
        try {
          ctx = new AC();
        } catch (e) {
          return null;
        }
        out = ctx.createDynamicsCompressor();
        out.threshold.value = -20;
        out.knee.value = 18;
        out.ratio.value = 4;
        out.connect(ctx.destination);
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {
      });
      return ctx;
    }
    function noise() {
      if (noiseBuf) return noiseBuf;
      const len = ctx.sampleRate * 4;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        d[i] = last * 3.5;
      }
      return noiseBuf;
    }
    function panner(p) {
      if (ctx.createStereoPanner) {
        const n = ctx.createStereoPanner();
        n.pan.value = p;
        return n;
      }
      return ctx.createGain();
    }
    function envelope(g, t, peak, attack, dur) {
      g.gain.setValueAtTime(1e-4, t);
      g.gain.exponentialRampToValueAtTime(peak, t + attack);
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    }
    function fadeBus(bus, to, sec) {
      const t = ctx.currentTime;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(bus.gain.value, t);
      bus.gain.linearRampToValueAtTime(to, t + sec);
    }
    function chime(freq = 523.25, { gain = 0.12, dur = 2.2, pan = 0, delay = 0 } = {}) {
      if (!ensure()) return;
      const t = ctx.currentTime + 0.01 + delay;
      const g = ctx.createGain();
      envelope(g, t, gain, 0.012, dur);
      const p = panner(pan);
      g.connect(p);
      p.connect(out);
      [[1, 1], [2.01, 0.2], [3.98, 0.05]].forEach(([m, a]) => {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = "sine";
        o.frequency.value = freq * m;
        og.gain.value = a;
        o.connect(og);
        og.connect(g);
        o.start(t);
        o.stop(t + dur + 0.05);
      });
    }
    function tone(freq, { gain = 0.05, dur = 1.5 } = {}) {
      if (!ensure()) return;
      const t = ctx.currentTime + 0.01;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(1e-4, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.25);
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      o.connect(g);
      g.connect(out);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
    function tap(pan = 0) {
      if (!ensure()) return;
      const t = ctx.currentTime + 5e-3;
      const g = ctx.createGain(), p = panner(pan);
      envelope(g, t, 0.3, 6e-3, 0.26);
      g.connect(p);
      p.connect(out);
      [[330, 165, 1], [990, 700, 0.18]].forEach(([f1, f2, a]) => {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f1, t);
        o.frequency.exponentialRampToValueAtTime(f2, t + 0.16);
        og.gain.value = a;
        o.connect(og);
        og.connect(g);
        o.start(t);
        o.stop(t + 0.3);
      });
    }
    function relaxSynth(dest = out) {
      const bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(dest);
      fadeBus(bus, 0.8, 2);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 600;
      lp.Q.value = 0.4;
      lp.connect(bus);
      const sources = [];
      [110, 164.81, 220, 277.18, 329.63].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = i % 2 ? "sine" : "triangle";
        o.frequency.value = f;
        o.detune.value = (Math.random() - 0.5) * 10;
        g.gain.value = 0.06 / (1 + i * 0.4);
        o.connect(g);
        g.connect(lp);
        o.start();
        const lfo = ctx.createOscillator(), lg = ctx.createGain();
        lfo.frequency.value = 0.04 + Math.random() * 0.08;
        lg.gain.value = 0.022 / (1 + i * 0.4);
        lfo.connect(lg);
        lg.connect(g.gain);
        lfo.start();
        sources.push(o, lfo);
      });
      const n = ctx.createBufferSource();
      n.buffer = noise();
      n.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 500;
      bp.Q.value = 0.7;
      const ng = ctx.createGain();
      ng.gain.value = 0.04;
      n.connect(bp);
      bp.connect(ng);
      ng.connect(bus);
      n.start();
      sources.push(n);
      return {
        setBreath(l) {
          const t = ctx.currentTime;
          lp.frequency.setTargetAtTime(420 + l * 900, t, 0.25);
          bp.frequency.setTargetAtTime(340 + l * 520, t, 0.3);
          ng.gain.setTargetAtTime(0.04 + l * 0.16, t, 0.25);
        },
        stop() {
          fadeBus(bus, 0, 0.8);
          setTimeout(() => {
            sources.forEach((s) => {
              try {
                s.stop();
              } catch (e) {
              }
            });
            bus.disconnect();
          }, 950);
        }
      };
    }
    function birdsSynth(dest = out) {
      const bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(dest);
      fadeBus(bus, 0.8, 1.5);
      let alive = true, timer = null;
      function chirp() {
        if (!alive) return;
        const t = ctx.currentTime + 0.02;
        const base = 2500 + Math.random() * 2300;
        const notes = 2 + Math.floor(Math.random() * 4);
        const g0 = ctx.createGain(), p = panner((Math.random() * 2 - 1) * 0.8);
        g0.gain.value = 0.035 + Math.random() * 0.05;
        g0.connect(p);
        p.connect(bus);
        let st = t;
        for (let i = 0; i < notes; i++) {
          const d = 0.05 + Math.random() * 0.07;
          const f1 = base * (0.9 + Math.random() * 0.25), f2 = f1 * (Math.random() < 0.5 ? 1.35 : 0.72);
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = "sine";
          o.frequency.setValueAtTime(f1, st);
          o.frequency.exponentialRampToValueAtTime(f2, st + d);
          envelope(g, st, 1, 0.01, d);
          o.connect(g);
          g.connect(g0);
          o.start(st);
          o.stop(st + d + 0.02);
          st += d + 0.03 + Math.random() * 0.06;
        }
        timer = setTimeout(chirp, 700 + Math.random() * 2600);
      }
      timer = setTimeout(chirp, 500);
      return {
        setBreath(l) {
          bus.gain.setTargetAtTime(0.6 + l * 0.3, ctx.currentTime, 0.3);
        },
        stop() {
          alive = false;
          clearTimeout(timer);
          fadeBus(bus, 0, 0.7);
          setTimeout(() => {
            bus.disconnect();
          }, 850);
        }
      };
    }
    let whiteBuf = null;
    function white() {
      if (whiteBuf) return whiteBuf;
      const len = ctx.sampleRate * 3;
      whiteBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = whiteBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return whiteBuf;
    }
    function loopSrc(buf) {
      const n = ctx.createBufferSource();
      n.buffer = buf;
      n.loop = true;
      n.start();
      return n;
    }
    function filt(type, f, q) {
      const b = ctx.createBiquadFilter();
      b.type = type;
      b.frequency.value = f;
      if (q) b.Q.value = q;
      return b;
    }
    function chain(...nodes) {
      for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]);
      return nodes[nodes.length - 1];
    }
    function rainSynth(dest = out) {
      const bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(dest);
      fadeBus(bus, 0.9, 2);
      const n = loopSrc(white()), g = ctx.createGain();
      g.gain.value = 0.07;
      chain(n, filt("highpass", 900), filt("lowpass", 5200), g, bus);
      const drops = setInterval(() => {
        if (Math.random() < 0.35) return;
        const t = ctx.currentTime, s = ctx.createBufferSource();
        s.buffer = white();
        const bp = filt("bandpass", 1800 + Math.random() * 3500, 6), dg = ctx.createGain(), p = panner(Math.random() * 1.6 - 0.8);
        envelope(dg, t, 0.05 + Math.random() * 0.05, 3e-3, 0.05);
        chain(s, bp, dg, p, bus);
        s.start(t, Math.random() * 2, 0.08);
      }, 55);
      return {
        setBreath(l) {
          g.gain.setTargetAtTime(0.06 + l * 0.03, ctx.currentTime, 0.4);
        },
        stop() {
          clearInterval(drops);
          fadeBus(bus, 0, 0.8);
          setTimeout(() => {
            try {
              n.stop();
            } catch (e) {
            }
            bus.disconnect();
          }, 950);
        }
      };
    }
    function forestSynth(dest = out) {
      const bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(dest);
      fadeBus(bus, 0.9, 2.5);
      const w = ctx.createBufferSource();
      w.buffer = noise();
      w.loop = true;
      w.start();
      const wl = filt("lowpass", 520, 0.5), wg = ctx.createGain();
      wg.gain.value = 0.16;
      chain(w, wl, wg, bus);
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 0.07;
      lg.gain.value = 180;
      lfo.connect(lg);
      lg.connect(wl.frequency);
      lfo.start();
      const r = loopSrc(white()), rg = ctx.createGain();
      rg.gain.value = 0.012;
      chain(r, filt("bandpass", 3200, 0.8), rg, bus);
      const rl = ctx.createOscillator(), rlg = ctx.createGain();
      rl.frequency.value = 0.23;
      rlg.gain.value = 0.01;
      rl.connect(rlg);
      rlg.connect(rg.gain);
      rl.start();
      const chirp = () => {
        const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), p = panner(Math.random() * 1.4 - 0.7);
        const f = 2400 + Math.random() * 1400;
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 1.35, t + 0.07);
        envelope(g, t, 0.012, 0.01, 0.12);
        chain(o, g, p, bus);
        o.start(t);
        o.stop(t + 0.2);
      };
      const birdsT = setInterval(() => {
        if (Math.random() < 0.3) {
          chirp();
          setTimeout(chirp, 140);
        }
      }, 2600);
      return {
        setBreath(l) {
          wg.gain.setTargetAtTime(0.12 + l * 0.08, ctx.currentTime, 0.5);
        },
        stop() {
          clearInterval(birdsT);
          fadeBus(bus, 0, 0.8);
          setTimeout(() => {
            [w, r, lfo, rl].forEach((s) => {
              try {
                s.stop();
              } catch (e) {
              }
            });
            bus.disconnect();
          }, 950);
        }
      };
    }
    const FILES = { birds: "/audio/birds-2.mp3", relax: "/audio/relax-4.mp3", rain: "/audio/rain-2.mp3", forest: "/audio/forest-2.mp3", storm: "/audio/storm-2.mp3", sea: "/audio/sea-2.mp3", river: "/audio/river-2.mp3", train: "/audio/train-2.mp3" };
    let slot = null;
    function load(key) {
      if (slot && slot.key === key) return slot.promise;
      const promise = fetch(FILES[key]).then((r) => {
        if (!r.ok) throw new Error(r.status);
        return r.arrayBuffer();
      }).then((b) => new Promise((ok, no) => {
        const p = ctx.decodeAudioData(b, ok, no);
        if (p && p.catch) p.catch(no);
      }));
      slot = { key, promise };
      promise.catch(() => {
        if (slot && slot.promise === promise) slot = null;
      });
      return promise;
    }
    function sampled(key, synth, vol = 1) {
      const bus = ctx.createGain(), mod = ctx.createGain(), level = ctx.createGain();
      bus.gain.value = 0;
      mod.gain.value = 0.8;
      level.gain.value = vol;
      bus.connect(mod);
      mod.connect(level);
      level.connect(out);
      let src = null, inner = null, alive = true;
      load(key).then((buf) => {
        if (!alive) return;
        src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(bus);
        src.start();
        fadeBus(bus, 1, 1.8);
      }).catch(() => {
        if (alive) inner = synth(level);
      });
      return {
        setBreath(l) {
          if (inner) inner.setBreath(l);
          else mod.gain.setTargetAtTime(0.7 + l * 0.25, ctx.currentTime, 0.4);
        },
        setVolume(v) {
          level.gain.setTargetAtTime(v, ctx.currentTime, 0.1);
        },
        stop() {
          alive = false;
          if (inner) inner.stop();
          fadeBus(bus, 0, 0.8);
          setTimeout(() => {
            try {
              if (src) src.stop();
            } catch (e) {
            }
            bus.disconnect();
            mod.disconnect();
            level.disconnect();
          }, 950);
        }
      };
    }
    const relax = (vol) => sampled("relax", relaxSynth, vol);
    const birds = (vol) => sampled("birds", birdsSynth, vol);
    const rain = (vol) => sampled("rain", rainSynth, vol);
    const forest = (vol) => sampled("forest", forestSynth, vol);
    let held = false, holdSeq = 0;
    const hold = (on) => {
      holdSeq++;
      held = !!on;
      if (!held && ctx && document.hidden) ctx.suspend().catch(() => {
      });
    };
    const holdLater = (ms) => {
      const seq = holdSeq, t = setTimeout(() => {
        if (seq === holdSeq) hold(false);
      }, ms);
      if (t && t.unref) t.unref();
    };
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) {
        if (!held) ctx.suspend().catch(() => {
        });
      } else ctx.resume().catch(() => {
      });
    });
    function breath() {
      const bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(out);
      fadeBus(bus, 1, 0.8);
      const n = loopSrc(white()), bp = filt("bandpass", 800, 0.9), g = ctx.createGain();
      g.gain.value = 0;
      chain(n, bp, filt("lowpass", 2600), g, bus);
      let prev = null, pt = 0, flow = 0;
      return {
        setBreath(l) {
          const t = ctx.currentTime;
          if (prev !== null && t > pt) {
            const rate = (l - prev) / (t - pt);
            flow += (Math.min(1, Math.abs(rate) * 1.4) - flow) * 0.35;
            bp.frequency.setTargetAtTime(rate > 0 ? 1100 + l * 500 : 650 + l * 300, t, 0.15);
            g.gain.setTargetAtTime(flow * 0.32, t, 0.12);
          }
          prev = l;
          pt = t;
        },
        stop() {
          fadeBus(bus, 0, 0.5);
          setTimeout(() => {
            try {
              n.stop();
            } catch (e) {
            }
            bus.disconnect();
          }, 650);
        }
      };
    }
    const SHAPES = { white: { hp: 40, lp: 5e3, g: 0.149 }, pink: { hp: 30, lp: 5e3, g: 0.422 }, brown: { hp: 25, lp: 1500, g: 0.431 } };
    function fillNoise(d, kind) {
      let b0 = 0, b1 = 0, b2 = 0, last = 0;
      for (let i = 0; i < d.length; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === "white") d[i] = w;
        else if (kind === "brown") {
          last = (last + 0.02 * w) / 1.02;
          d[i] = last * 3.5;
        } else {
          b0 = 0.99765 * b0 + w * 0.099;
          b1 = 0.963 * b1 + w * 0.2965;
          b2 = 0.57 * b2 + w * 1.0527;
          d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11;
        }
      }
    }
    function shaped(kind, c = ctx) {
      const shape = SHAPES[kind] || SHAPES.pink, sr = c.sampleRate, len = Math.round(sr * 30), xf = Math.round(sr * 3), warm = Math.round(sr);
      const buf = c.createBuffer(2, len, sr), x = new Float32Array(warm + len + xf);
      for (let ch = 0; ch < 2; ch++) {
        fillNoise(x, kind);
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = x[warm + i];
        for (let i = 0; i < xf; i++) {
          const a = Math.PI / 2 * i / xf;
          d[i] = x[warm + i] * Math.sin(a) + x[warm + len + i] * Math.cos(a);
        }
      }
      const src = c.createBufferSource(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), g = c.createGain();
      src.buffer = buf;
      src.loop = true;
      hp.type = "highpass";
      hp.frequency.value = shape.hp;
      hp.Q.value = Math.SQRT1_2;
      lp.type = "lowpass";
      lp.frequency.value = shape.lp;
      lp.Q.value = Math.SQRT1_2;
      g.gain.value = shape.g;
      src.connect(hp);
      hp.connect(lp);
      lp.connect(g);
      return { src, out: g };
    }
    const sample = (key) => ctx && FILES[key] ? load(key) : Promise.reject(new Error("no audio"));
    return { ensure, hold, holdLater, sample, shaped, chime, tone, tap, relax, birds, rain, forest, breath, get ok() {
      return !!AC;
    } };
  })();

  // app/core/device.js
  var Settings = {
    viz: BREATH_VIEW_KEYS.includes(store.get("vdoh-viz")) ? store.get("vdoh-viz") : "circle",
    snd: ["birds", "relax", "rain", "forest", "breath"].includes(store.get("vdoh-snd")) ? store.get("vdoh-snd") : "birds",
    char: store.get("vdoh-char") === "girl" ? "girl" : "cat",
    vib: store.get("vdoh-vib") !== "0",
    set(k, v) {
      this[k] = v;
      store.set("vdoh-" + k, typeof v === "boolean" ? v ? "1" : "0" : v);
      Players.forEach((p) => p.sync());
    }
  };
  var canVibrate = "vibrate" in navigator;
  var vib = (ms) => {
    if (Settings.vib && canVibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try {
      navigator.vibrate(ms);
    } catch (e) {
    }
  };
  var Wake = {
    want: false,
    lock: null,
    pending: false,
    async on() {
      this.want = true;
      if (this.lock || this.pending || document.hidden || !navigator.wakeLock) return;
      this.pending = true;
      try {
        const lock = await navigator.wakeLock.request("screen");
        if (!this.want) {
          lock.release().catch(() => {
          });
          return;
        }
        this.lock = lock;
        lock.addEventListener("release", () => {
          if (this.lock === lock) this.lock = null;
        });
      } catch (e) {
      } finally {
        this.pending = false;
      }
    },
    off() {
      this.want = false;
      if (this.lock) {
        const lock = this.lock;
        this.lock = null;
        lock.release().catch(() => {
        });
      }
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && Wake.want) Wake.on();
  });
  var Snd = {
    on: store.get("vdoh-psound") !== "0",
    listener: null,
    set(v) {
      this.on = v;
      if (v && !AudioKit.ensure()) {
        this.on = false;
        toast("Звук недоступен в этом браузере.");
      }
      store.set("vdoh-psound", this.on ? "1" : "0");
      Players.forEach((p) => p.globalSound(this.on));
      syncGlobalSound();
      if (this.listener) this.listener(this.on);
    }
  };
  var globalSound = $("#globalSound");
  function syncGlobalSound() {
    if (!globalSound) return;
    globalSound.setAttribute("aria-pressed", String(Snd.on));
    globalSound.setAttribute("aria-label", Snd.on ? "Выключить звук" : "Включить звук");
  }
  if (globalSound) globalSound.addEventListener("click", () => Snd.set(!Snd.on));
  syncGlobalSound();
  function setLabel(el, txt) {
    if (!el || el.textContent === txt) return;
    el.textContent = txt;
    el.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: "ease-out" });
  }

  // app/core/icons.js
  var ICON = {
    pause: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5.5" width="3.4" height="13" rx="1.2" fill="currentColor"/><rect x="13.6" y="5.5" width="3.4" height="13" rx="1.2" fill="currentColor"/></svg>',
    play: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 5.8v12.4l10.2-6.2z" fill="currentColor"/></svg>',
    prev: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    next: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    sound: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="ico-mute"><path d="M4.6 10v4h3l4.2 3.6V6.4L7.6 10z"/><path d="M15.6 10l4 4M19.6 10l-4 4"/></g><g class="ico-sound"><path d="M4.6 10v4h3l4.2 3.6V6.4L7.6 10z"/><path d="M15.2 9.8a3.2 3.2 0 0 1 0 4.4M17.8 7.6a6.4 6.4 0 0 1 0 8.8"/></g></svg>',
    sliders: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 8.5h8.6M17.4 8.5H20M4 15.5h2.6M11.4 15.5H20"/><circle cx="15" cy="8.5" r="2.4"/><circle cx="9" cy="15.5" r="2.4"/></svg>',
    share: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    upload: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
    edit: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };
  var CHARACTER = `
    <g class="bp-ch" fill="none" stroke="currentColor" stroke-width="2">
      <g transform="translate(-12 -30) scale(1.1)">
        <path class="f" d="M112 132v30h16v-30"/>
        <g class="ch-body">
          <path class="f" d="M34 250c0-44 14-74 44-86 12-5 26-7 42-7s30 2 42 7c30 12 44 42 44 86"/>
          <path d="M100 158c3 9 11 14 20 14s17-5 20-14"/>
          <path d="M58 186c7 3 12 9 14 18M52 202c7 3 12 9 14 18M64 174c6 3 10 8 12 15M182 186c-7 3-12 9-14 18M188 202c-7 3-12 9-14 18M176 174c-6 3-10 8-12 15" stroke-width="1.5"/>
          <path class="f" d="M66 176c-4 20 0 38 14 46 10 6 24 6 36 2"/>
          <path d="M78 228c10 4 24 4 38-2M112 222l4 6M106 224l4 6"/>
        </g>
        <g class="ch-head">
          <path class="k" d="M141 100c11 5 16 17 14 30-1 9-5 17-10 22 2-9 2-17-1-24-2-6-5-10-7-15z"/>
          <ellipse class="tie" cx="142" cy="103" rx="4" ry="5.5" transform="rotate(-25 142 103)"/>
          <path class="f" d="M96 104c0-20 10-33 24-33s24 13 24 33c0 23-11 40-24 40s-24-17-24-40z"/>
          <path class="f" d="M96 110c-6-2-9 3-7 8s6 7 9 5M144 110c6-2 9 3 7 8s-6 7-9 5"/>
          <path class="k" d="M92 118c-9-32 4-56 31-56 27 0 37 24 31 54-1-9-4-15-8-19-3 7-9 10-15 10 3-4 4-8 3-13-7 8-20 12-32 11-3 4-6 8-7 13z"/>
          <path d="M107 112q5 4 10 0M123 112q5 4 10 0" stroke-width="1.8"/>
          <path d="M120 116c-2 6-3 9 0 11" stroke-width="1.6"/>
          <path d="M114 132q6 4 12 0" stroke-width="1.8"/>
          <circle class="b" cx="105" cy="124" r="4.5" stroke="none"/><circle class="b" cx="135" cy="124" r="4.5" stroke="none"/>
        </g>
        <g class="ch-hand">
          <path class="f" d="M114 220c4-8 14-12 26-11 8 1 16 4 20 8 3 3 2 7-2 7l-10-1c4 2 5 5 2 7-10 3-24 2-32-1-4-2-5-6-4-9z"/>
          <path d="M138 212c6 1 12 3 16 6M136 218c6 1 11 2 14 4" stroke-width="1.4"/>
        </g>
      </g>
    </g>`;
  var CHARACTER_CAT = `
<g class="bp-ch bp-cat" fill="none" stroke="currentColor" stroke-width="2">
<g class="ch-body">
<path class="k" stroke="none" d="M22 210L34 182C48 166 68 156 90 150L96 126H144L150 150C172 156 192 166 206 182L218 210V242H22Z"/>
<path class="f" stroke="none" d="M94 126H146C148 150 142 196 137 226L136 242H104L103 226C98 196 92 150 94 126Z"/>
</g>
<g class="ch-head">
<path d="M91 145C98 163 142 163 149 145C142 156 98 156 91 145Z" fill="#E6DECF" stroke="none"/>
<g transform="translate(120 85.5) scale(1.45) translate(-120 -105)">
<g transform="translate(120 108) scale(.97) translate(-120 -105)">
<g transform="translate(120 0) scale(1.28 1) translate(-120 0)">
<path d="M90 100L87 71l24 13z" fill="currentColor"/>
<path d="M150 100l3-29-24 13z" fill="currentColor"/>
<path d="M93.500 90l-1.500-8 7.500 5zM146.500 90l1.500-8-7.500 5z" fill="#E3A9A2" stroke="none" opacity=".55"/>
<path d="M87 112c0-22 14-34 33-34s33 12 33 34c0 19-11.500 34.500-33 34.500S87 131 87 112z" fill="currentColor" stroke="none"/>
<path d="M119 93.500H121C121.500 108 122 116 127 121C132 125 141 125 147 121.500C150 119 152 116 153.200 113C153.400 130 143 148.500 120 148.500C97 148.500 86.600 130 86.800 113C88 116 90 119 93 121.500C99 125 108 125 113 121C118 116 118.500 108 119 93.500z" fill="var(--card)" stroke="none"/>
</g>
        <g class="cat-eyes"><ellipse cx="102" cy="111.300" rx="5.600" ry="5.200" fill="#B79A4C" stroke="none"/>
<ellipse cx="138" cy="111.300" rx="5.600" ry="5.200" fill="#B79A4C" stroke="none"/>
        <ellipse cx="102.500" cy="112" rx="2.500" ry="3.800" fill="currentColor" stroke="none"/>
<ellipse cx="137.500" cy="112" rx="2.500" ry="3.800" fill="currentColor" stroke="none"/>
        <path d="M94.600 108.400C94.600 100 109.400 100 109.400 108.400Q102 106.400 94.600 108.400zM130.600 108.400C130.600 100 145.400 100 145.400 108.400Q138 106.400 130.600 108.400z" fill="currentColor" stroke="none"/>
        <circle cx="100.800" cy="112.500" r="1.100" fill="var(--card)" stroke="none"/>
<circle cx="136.800" cy="112.500" r="1.100" fill="var(--card)" stroke="none"/></g>
        <path class="cat-shut" d="M96 110.500q6 5 12 0M132 110.500q6 5 12 0" stroke="#E6DECF" stroke-width="1.600"/>
        <path d="M115.500 125h9l-4.500 5z" fill="currentColor" stroke-width="1.400"/>
        <path d="M120 130v3M99.500 133.500q10.500 9 20.500-.500 10.500 9.500 20.500 .500" stroke-width="1.600"/>
      </g>
</g>
</g>
<g class="ch-hand">
</g>
</g>`;
  var HEAD_ICON = {
    girl: `<svg viewBox="66 38 112 112" aria-hidden="true">${CHARACTER}</svg>`,
    cat: `<svg viewBox="53.3 21.9 133.4 133.4" aria-hidden="true">${CHARACTER_CAT.replace(/<g class="ch-body">[\s\S]*?<\/g>/, "").replace("translate(120 85.5) scale(1.45)", "translate(120 93.2) scale(1.3)")}</svg>`
  };

  // app/shell/view.js
  var sheet = $("#sheet");
  var sheetBody = $("#sheetBody");
  var sheetTitle = $("#sheetTitle");
  var sheetSound = $("#sheetSound");
  var sheetProg = $("#sheetProg");
  var sheetFav = $("#sheetFav");
  var sheetBack = $("#sheetBack");
  var practiceName = document.createElement("div");
  practiceName.className = "practice-name";
  practiceName.hidden = true;
  practiceName.innerHTML = '<span></span><b class="practice-time" role="timer" hidden></b>';
  sheetBody.before(practiceName);
  var practiceTime = practiceName.lastChild;
  var setPracticeTime = (t) => {
    practiceTime.hidden = t == null;
    practiceName.classList.toggle("timed", t != null);
    practiceName.classList.remove("counted");
    practiceTime.setAttribute("role", "timer");
    if (t != null && practiceTime.textContent !== t) practiceTime.textContent = t;
  };
  var setPracticeCount = (t) => {
    practiceTime.hidden = false;
    practiceName.classList.add("timed", "counted");
    practiceTime.removeAttribute("role");
    if (practiceTime.textContent !== t) practiceTime.textContent = t;
  };
  function syncPracticeName(p, key) {
    const on = key !== "intro" && (key !== "done" || p.ex);
    practiceName.hidden = !on;
    setPracticeTime(null);
    if (on) practiceName.firstChild.textContent = p.title;
  }
  function previousPracticeStep() {
    const view = sheetViews.get(history.state?.vdohEntry);
    if (shell.nav && view?.practice === shell.nav && view.previous) {
      history.back();
      return;
    }
    const previous = $("[data-prev]:not([disabled]), [data-back]", sheetBody);
    if (previous) previous.click();
    else if (shell.stepBack) shell.stepBack();
    else if (shell.back) shell.back();
  }
  if (sheetBack) sheetBack.addEventListener("click", previousPracticeStep);
  function syncSheetSound() {
    sheetSound.setAttribute("aria-pressed", String(Snd.on));
    sheetSound.setAttribute("aria-label", Snd.on ? "Выключить звук" : "Включить звук");
  }
  sheetSound.addEventListener("click", () => {
    Snd.set(!Snd.on);
    syncSheetSound();
  });
  var scrollBox = () => shell.scroller || sheet;
  function setProgress(p) {
    sheetProg.firstElementChild.style.width = (clamp01(p) * 100).toFixed(1) + "%";
  }
  function resetShell() {
    Wake.off();
    Snd.listener = null;
    shell.back = null;
    shell.stepBack = null;
    shell.nav = null;
    if (sheetBack) sheetBack.hidden = true;
    practiceName.hidden = true;
    shell.privacy = null;
  }
  function arrangePracticeBack(s) {
    if (!shell.back || !sheetBack) return;
    const first = sheetBack.hidden;
    if (!first) s.querySelectorAll("[data-prev], [data-back]").forEach((b) => {
      b.hidden = true;
    });
    const row = document.createElement("div");
    row.className = "practice-back-row" + (first ? " first" : "");
    s.appendChild(row);
    if (!first) {
      const back = document.createElement("button");
      back.type = "button";
      back.className = "link-btn";
      back.innerHTML = ICON.prev + "Назад";
      back.setAttribute("data-practice-back", "");
      back.addEventListener("click", previousPracticeStep);
      row.appendChild(back);
    }
    const exit = document.createElement("button");
    exit.type = "button";
    exit.className = "link-btn";
    exit.textContent = "Выход";
    exit.setAttribute("data-practice-exit", "");
    exit.addEventListener("click", () => shell.exit());
    row.appendChild(exit);
  }
  function screen(host, html) {
    shell.stepBack = null;
    host.innerHTML = "";
    const s = document.createElement("div");
    s.className = "screen";
    s.innerHTML = html;
    host.appendChild(s);
    const note = s.querySelector(".privacy");
    if (note) {
      const key = (s.querySelector("[data-focus]") || s.querySelector("h2"))?.textContent || "";
      if (shell.privacy === null) shell.privacy = key;
      if (shell.privacy !== key) note.remove();
    }
    queueMicrotask(() => {
      if (s.isConnected) arrangePracticeBack(s);
    });
    scrollBox().scrollTop = 0;
    const h = s.querySelector("[data-focus]") || s.querySelector("h2");
    if (h) {
      h.setAttribute("tabindex", "-1");
      h.focus({ preventScroll: true });
    }
    return s;
  }

  // app/shell/steps.js
  function savePracticeDraft() {
    const view = sheetViews.get(shell.nav?.entry);
    if (!view || view.practice !== shell.nav) return;
    view.draft = [...sheetBody.querySelectorAll("input:not(.sl-in), textarea, select")].map((el) => ({ value: el.value, checked: el.checked }));
  }
  function restorePracticeDraft(view) {
    const fields = [...sheetBody.querySelectorAll("input:not(.sl-in), textarea, select")];
    (view.draft || []).forEach((draft, i) => {
      const el = fields[i];
      if (!el) return;
      el.value = draft.value;
      if (draft.checked !== void 0) el.checked = draft.checked;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }
  function practiceCheckpoint(key, render) {
    const nav = shell.nav;
    if (!nav) return;
    const current = sheetViews.get(nav.entry);
    if (trail.restoring && current?.practice === nav) return;
    if (current?.practice === nav && current.key === key && !nav.starting) return;
    savePracticeDraft();
    const reuse = !current?.practice || nav.starting || current.key === key;
    const previous = reuse ? current?.previous : nav.entry;
    if (!reuse) {
      history.pushState({ vdoh: "sheet", vdohEntry: ++trail.entry, vdohDepth: (history.state?.vdohDepth || 1) + 1 }, "", location.href);
    }
    nav.entry = history.state?.vdohEntry;
    trail.depth = history.state?.vdohDepth || 1;
    const view = { url: location.pathname + location.hash, practice: nav, key, previous, render, depth: trail.depth, draft: reuse ? current?.draft : null };
    view.restore = () => nav.restore(view);
    sheetViews.set(nav.entry, view);
    queueMicrotask(() => {
      if (shell.nav === nav && sheetViews.get(nav.entry) === view) view.cleanup = nav.cleanup();
    });
  }

  // app/practice/controls.js
  function sliderHTML(label, val, lo = "совсем нет", hi = "очень сильно") {
    const set = val !== null && val !== void 0;
    return `<div class="sl${set ? "" : " unset"}" style="--p:${set ? val / 10 : 0.5}" data-sl>
      <div class="sl-val" aria-hidden="true"><span class="sl-num">${set ? val : "—"}</span><span class="sl-of">/10</span><span class="sl-hint"${set ? " hidden" : ""}>Выбери от 0 до 10</span></div>
      <div class="sl-box"><div class="sl-rail"></div><div class="sl-fill"></div><div class="sl-ticks" aria-hidden="true">${"<i></i>".repeat(11)}</div>
        <input class="sl-in" type="range" min="0" max="10" step="1" value="${set ? val : 5}" aria-label="${esc(label)}" aria-valuetext="${set ? `${val} из 10` : "не выбрано"}"></div>
      <div class="s10-legend" aria-hidden="true"><span>${esc(lo)}</span><span>${esc(hi)}</span></div>
    </div>`;
  }
  function bindSlider(root2, cb) {
    const box = $("[data-sl]", root2), input = $(".sl-in", box);
    const commit = () => {
      const v = Math.min(10, Math.max(0, Math.round(+input.value) || 0));
      box.classList.remove("unset");
      box.style.setProperty("--p", String(v / 10));
      $(".sl-num", box).textContent = v;
      $(".sl-hint", box).hidden = true;
      input.setAttribute("aria-valuetext", `${v} из 10`);
      cb(v);
    };
    const grab = () => {
      const a = document.activeElement;
      if (a && a !== input && a.matches?.("textarea, input")) a.blur();
      if (document.activeElement !== input) input.focus({ preventScroll: true });
    };
    input.addEventListener("pointerdown", (e) => {
      grab();
      if (!box.classList.contains("unset") || e.button > 0) return;
      const r = input.getBoundingClientRect(), t = 30;
      if (r.width <= t) return;
      input.value = String(Math.round(Math.min(1, Math.max(0, (e.clientX - r.left - t / 2) / (r.width - t))) * 10));
      commit();
    });
    input.addEventListener("input", () => {
      grab();
      commit();
    });
    input.addEventListener("pointerup", () => {
      if (box.classList.contains("unset")) commit();
    });
  }

  // app/practice/done-screen.js
  var FELT = /* @__PURE__ */ new Set(["exhale", "box", "sigh", "ground", "ret"]);
  var FELT_OPTS = [["up", "Легче"], ["same", "Так же"], ["down", "Тяжелее"]];
  var RES_NOTE = {
    up: ["Стало легче", "Запомни, что именно помогло: к этому можно вернуться в другой раз."],
    same: ["Без перемен", "Не каждая практика действует сразу. Можно повторить или выбрать другую — телу иногда нужно больше времени."],
    down: ["Стало заметнее", "Это не провал и не «сделано неправильно». Можно выбрать более мягкую практику или просто побыть с этим минуту."]
  };
  function doneHTML(p, o = {}) {
    return `
          ${o.cover ? `<div class="cover${p.ex ? " warm-finish" : " cover-done"}" aria-hidden="true">${o.cover}</div>` : ""}
          <div class="cover-card${p.nightSteps ? " shuf-end" : ""}">
            ${o.top || ""}
            <h2 class="sh-h" data-focus>${esc(p.doneTitle || "Готово")}</h2>
            <p class="sh-lead">${esc(o.lead || p.outro || "Заметь, что изменилось — в теле, в дыхании, в мыслях. Даже небольшая разница считается.")}</p>
            ${o.extra || ""}
            ${FELT.has(p.id) ? `<div class="felt" data-felt-box>
              <h3 class="mini-h">Как сейчас, по сравнению с началом?</h3>
              <div class="opts" role="group" aria-label="Как сейчас, по сравнению с началом">${FELT_OPTS.map(([k, t]) => `<button class="opt" type="button" data-felt="${k}" aria-pressed="false">${t}</button>`).join("")}</div>
              <p class="felt-note" data-felt-note aria-live="polite"></p>
            </div>` : ""}
            ${o.rating || ""}
            <div class="sh-actions">
              ${o.back || ""}
              ${o.extend ? '<button class="btn btn-primary btn-wide" type="button" data-extend>Ещё две минуты</button>' : ""}
              ${o.home ? '<button class="btn btn-primary btn-wide" type="button" data-home>На главную</button>' : ""}
              <div class="done-pair">
                <button class="btn btn-ghost" type="button" data-again>Повторить</button>
                <button class="btn btn-ghost" type="button" data-fav>${o.fav ? "Уже в избранном" : "В избранное"}</button>
              </div>
            </div>
          </div>`;
  }
  function bindFelt(s) {
    $$("[data-felt]", s).forEach((b) => b.addEventListener("click", () => {
      $$("[data-felt]", s).forEach((x) => {
        x.classList.toggle("sel", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      $("[data-felt-note]", s).textContent = RES_NOTE[b.dataset.felt][1];
    }));
  }
  var doneCover = (title, glyph) => `<span class="cover-name">${esc(title)}</span><span class="cover-kind">готово</span>${glyph}`;

  // app/practice/rating.js
  var nightOwner = null;
  var nightOn = () => {
    const t = {};
    nightOwner = t;
    sheet.classList.add("night");
    return () => {
      if (nightOwner === t) {
        nightOwner = null;
        sheet.classList.remove("night");
      }
    };
  };
  var RATED = /* @__PURE__ */ new Set(["butterfly", "pmr"]);
  var RATE_Q = (when) => `Насколько сильны ${when} тревога или напряжение?`;
  var RES_X0 = 18;
  var RES_STEP = 30.4;
  function ratingResult(before, after2, what = "Напряжение") {
    if (before === null || after2 === null) return null;
    const k = after2 < before ? "up" : after2 === before ? "same" : "down";
    const text = {
      up: `Было ${before}, стало ${after2}. Разница есть, и она получилась благодаря тебе.`,
      same: `Было ${before}, стало ${after2}. ${what} не выросло: иногда удержаться на месте — уже достаточно.`,
      down: `Было ${before}, стало ${after2}. Так бывает: когда замедляешься, то, что раньше глушилось, становится слышнее.`
    }[k];
    return { k, delta: k === "same" ? "0" : (k === "up" ? "−" : "+") + Math.abs(after2 - before), title: RES_NOTE[k][0], note: RES_NOTE[k][1], text };
  }
  function ratingHTML(lo = "совсем нет", hi = "очень сильно") {
    const ticks = Array.from({ length: 11 }, (_, i) => `<circle class="tick" cx="${RES_X0 + i * RES_STEP}" cy="35" r="1.3"/>`).join("");
    return `<div class="rc" data-result aria-live="polite" hidden>
      <div class="rc-top"><span class="rc-title" data-r="title"></span><span class="rc-delta" data-r="delta" aria-hidden="true"></span></div>
      <svg class="rc-sc" viewBox="0 0 340 82" aria-hidden="true" focusable="false">
        <rect class="rail" x="8" y="30" width="324" height="10" rx="5"/>
        <rect class="seg" data-r="seg" x="0" y="30" width="1" height="10"/>
        ${ticks}
        <circle class="ring" data-r="ring" cx="0" cy="35" r="19"/>
        <g class="mv" data-r="b"><circle class="mk-b" cx="0" cy="35" r="10"/></g>
        <g class="mv" data-r="a"><circle class="mk-a" cx="0" cy="35" r="10"/></g>
        <text class="mv" data-r="lb" x="0" y="16"></text>
        <text class="mv lbl-a" data-r="la" x="0" y="16"></text>
        <text x="8" y="76">${esc(lo)}</text><text x="332" y="76" text-anchor="end">${esc(hi)}</text>
      </svg>
      <p class="rc-txt" data-diff data-r="text"></p>
      <p class="rc-note" data-r="note"></p>
    </div>`;
  }
  function ratingView(el, what) {
    const r = (k) => $(`[data-r="${k}"]`, el);
    const px = (v) => RES_X0 + v * RES_STEP;
    const move = (node, x) => {
      node.style.transform = `translateX(${x}px)`;
    };
    const label = (node, v, y, txt) => {
      const edge = v <= 1 ? -1 : v >= 9 ? 1 : 0;
      node.setAttribute("text-anchor", edge < 0 ? "start" : edge > 0 ? "end" : "middle");
      node.setAttribute("y", y);
      node.textContent = txt;
      move(node, px(v) + edge * 10);
    };
    let last = "";
    return {
      set(before, after2, animate) {
        const res = ratingResult(before, after2, what);
        if (!res) {
          el.hidden = true;
          last = "";
          return;
        }
        const was = el.hidden, same = res.k === "same", near = Math.abs(after2 - before) < 2;
        el.hidden = false;
        el.dataset.k = res.k;
        r("delta").textContent = res.delta;
        r("title").textContent = res.title;
        r("note").textContent = res.note;
        if (animate && !was) setLabel(r("text"), res.text);
        else r("text").textContent = res.text;
        move(r("b"), px(before));
        move(r("a"), px(after2));
        move(r("ring"), px(after2));
        r("b").firstChild.setAttribute("r", same ? 11 : 10);
        r("a").firstChild.setAttribute("r", same ? 6 : 10);
        r("seg").style.transform = `translateX(${px(Math.min(before, after2))}px) scaleX(${Math.abs(after2 - before) * RES_STEP})`;
        if (same) {
          label(r("lb"), after2, 12, `до и после · ${after2}`);
          r("la").textContent = "";
        } else {
          label(r("lb"), before, 16, `до · ${before}`);
          label(r("la"), after2, near ? 62 : 16, `после · ${after2}`);
        }
        if (animate && (was || res.k !== last)) el.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: "ease-out" });
        last = res.k;
      }
    };
  }

  // app/runners/voice.js
  function voice(p, host, done) {
    const st = { critic: "", before: null, friend: "", after: null };
    let timer = null, diffTimer = null;
    const PHRASES = [
      "Сейчас правда трудно — и это не делает тебя хуже.",
      "Одна ошибка не перечёркивает всё остальное.",
      "Ты стараешься, и это видно.",
      "Устать — не слабость. Можно передохнуть.",
      "Ошибиться — не значит быть плохим человеком.",
      "С этим можно разбираться постепенно, по шагу."
    ];
    const PALM = [
      { t: "Сейчас мне трудно.", d: "Признай: это неприятно, тяжело. Без «надо было» и «сам виноват»." },
      { t: "Так бывает у всех.", d: "Трудности есть у каждого человека. С этим ты не в одиночестве." },
      { t: "Пусть у меня получится быть к себе добрее.", d: "Или: «Пусть я дам себе то, что мне нужно». Выбери слова, которые откликаются." }
    ];
    const critic = () => {
      practiceCheckpoint("voice:critic", () => critic());
      clearTimeout(timer);
      const s = screen(host, `
          <p class="q-period"><span>Шаг 1 из 4</span></p>
          <h2 class="sh-h sh-h-sm" data-focus>Что говорит внутренний критик?</h2>
          <p class="sh-lead">Запиши его словами, как есть. Например: «Ничего у тебя не выходит» или «Все справляются, а ты нет».</p>
          <label class="sr-only" for="criticField">Слова внутреннего критика</label>
          <textarea class="field" id="criticField" rows="4"></textarea>
          <p class="privacy">Текст остаётся только на этом устройстве.</p>
          <h3 class="mini-h">${RATE_Q("сейчас")}</h3>
          ${sliderHTML(RATE_Q("сейчас"), st.before)}
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-next disabled>Дальше</button>
            <button class="btn btn-ghost btn-wide" type="button" data-skip disabled>Пропустить оценку</button>
            <button class="link-btn" type="button" data-nowrite>Не хочу писать</button>
          </div>`);
      const f = $("#criticField", s), next = $("[data-next]", s), skip2 = $("[data-skip]", s);
      f.value = st.critic;
      const upd = () => {
        next.disabled = skip2.disabled = !f.value.trim();
      };
      f.addEventListener("input", upd);
      bindSlider(s, (v) => {
        st.before = v;
      });
      upd();
      next.addEventListener("click", () => {
        st.critic = f.value.trim();
        palm(0);
      });
      skip2.addEventListener("click", () => {
        st.critic = f.value.trim();
        st.before = null;
        st.after = null;
        palm(0);
      });
      $("[data-nowrite]", s).addEventListener("click", () => {
        st.critic = "";
        palm(0);
      });
    };
    const palm = (i) => {
      practiceCheckpoint("voice:palm:" + i, () => palm(i));
      clearTimeout(timer);
      const x = PALM[i], last = i === PALM.length - 1;
      const s = screen(host, `
          <p class="q-period"><span>Шаг 2 из 4 · ${i + 1} из ${PALM.length}</span></p>
          <h2 class="sh-h sh-h-sm" data-focus>Ладонь на сердце</h2>
          <p class="sh-lead">Положи ладонь на сердце или на щёку, как приятнее. Говори про себя, медленно. Слова можно заменить своими.</p>
          <div class="kind-card"><p>${esc(x.t)}</p></div>
          <p class="sh-lead">${esc(x.d)}</p>
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-next>${last ? "К ответу другу" : "Дальше"}</button>
            <button class="link-btn" type="button" data-prev>Назад</button>
          </div>`);
      $("[data-next]", s).addEventListener("click", () => last ? friend() : palm(i + 1));
      $("[data-prev]", s).addEventListener("click", () => i ? palm(i - 1) : critic());
    };
    const friend = () => {
      practiceCheckpoint("voice:friend", () => friend());
      clearTimeout(timer);
      const s = screen(host, `
          <p class="q-period"><span>Шаг 3 из 4</span></p>
          ${st.critic ? `<blockquote class="voice-quote" data-label="слова критика:">${esc(st.critic)}</blockquote>` : ""}
          <h2 class="sh-h sh-h-sm" data-focus>${st.critic ? "Представь, что так о себе говорит близкий человек" : "Представь, что близкий человек чувствует то же, что и ты сейчас"}</h2>
          <p class="sh-lead">${st.critic ? "Что ты ему ответишь?" : "Что ты ему скажешь?"} Можно начать с подсказки — нажми, и она добавится.</p>
          <div class="hint-chips voice-chips">${PHRASES.map((x, i) => `<button class="hint-chip" type="button" data-h="${i}">${esc(x)}</button>`).join("")}</div>
          <label class="sr-only" for="friendField">Ответ другу</label>
          <textarea class="field" id="friendField" rows="5"></textarea>
          <p class="privacy">Текст остаётся только на этом устройстве.</p>
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-next disabled>Дальше</button>
            <button class="link-btn" type="button" data-prev>Назад</button>
          </div>`);
      const f = $("#friendField", s), next = $("[data-next]", s);
      f.value = st.friend;
      const upd = () => {
        next.disabled = !f.value.trim();
      };
      f.addEventListener("input", upd);
      $$("[data-h]", s).forEach((b) => b.addEventListener("click", () => {
        const t = PHRASES[+b.dataset.h];
        f.value = (f.value.trim() ? f.value.trim() + " " : "") + t;
        b.classList.add("used");
        upd();
      }));
      upd();
      $("[data-prev]", s).addEventListener("click", () => {
        st.friend = f.value;
        palm(PALM.length - 1);
      });
      next.addEventListener("click", () => {
        st.friend = f.value.trim();
        read2();
      });
    };
    const read2 = () => {
      practiceCheckpoint("voice:read", () => read2());
      const s = screen(host, `
          <p class="q-period"><span>Шаг 4 из 4</span></p>
          <h2 class="sh-h sh-h-sm" data-focus>Прочитай это медленно. Теперь — себе.</h2>
          <div class="kind-card"><p>${esc(st.friend)}</p></div>
          ${st.before === null ? "" : `<div data-after>
            <h3 class="mini-h">${RATE_Q("теперь")}</h3>
            ${sliderHTML(RATE_Q("теперь"), st.after)}
            ${ratingHTML()}
          </div>`}
          <div class="sh-actions">
            ${st.before === null ? "" : '<button class="btn btn-ghost btn-wide" type="button" data-skip-after>Пропустить оценку</button>'}
            <button class="btn btn-ghost btn-wide" type="button" data-save>Сохранить фразу на устройстве</button>
            <button class="btn btn-primary btn-wide" type="button" data-done>Готово</button>
          </div>`);
      shell.stepBack = friend;
      if (Snd.on) AudioKit.chime(523.25, { gain: 0.07 });
      const afterBox = $("[data-after]", s);
      if (afterBox) {
        const res = ratingView($("[data-result]", s));
        res.set(st.before, st.after, false);
        bindSlider(afterBox, (v) => {
          st.after = v;
          clearTimeout(diffTimer);
          diffTimer = setTimeout(() => res.set(st.before, st.after, true), 500);
        });
        $("[data-skip-after]", s).addEventListener("click", () => {
          clearTimeout(diffTimer);
          st.after = null;
          afterBox.remove();
          $("[data-skip-after]", s).remove();
          $("[data-save]", s).focus();
        });
      }
      const save = $("[data-save]", s);
      save.addEventListener("click", () => withLimit("vdoh-voice", () => {
        const list = jget("vdoh-voice", []);
        if (!jset("vdoh-voice", [st.friend, ...list.filter((x) => x !== st.friend)])) return;
        save.disabled = true;
        save.textContent = "Сохранено";
        toast("Фраза сохранена в «Моём».");
      }));
      $("[data-done]", s).addEventListener("click", done);
    };
    critic();
    return () => {
      clearTimeout(timer);
      clearTimeout(diffTimer);
    };
  }

  // app/runners/shared-tasks.js
  var DUMP = {
    max: 10,
    key: "vdoh-dumps",
    k: [["do", "Сделать", "есть действие, которое в моих силах"], ["find", "Выяснить", "не хватает информации"], ["wait", "Подождать", "решится со временем"], ["let", "Отпустить", "повлиять не могу, просто кручу в голове"]],
    w: [["today", "Сегодня"], ["tomorrow", "Завтра"], ["week", "На этой неделе"]],
    a: [["none", "Нет"], ["unknown", "Не знаю"], ["ways", "Есть варианты"]],
    u: [["today", "Сегодня"], ["soon", "В ближайшие дни"], ["later", "Может подождать"]],
    i: [["high", "Сильно"], ["mid", "Ощутимо"], ["low", "Почти нет"]],
    q: [["do", "Делать сейчас", "важно и срочно"], ["plan", "Запланировать", "важно, но не горит"], ["quick", "Быстро закрыть", "срочно, но не так важно"], ["drop", "Не тратить силы", "не срочно и не так важно"]]
  };
  var dumpLabel = (list, v) => (list.find(([id]) => id === v) || [])[1] || "";
  var dumpPlate = (k, name, list, extra = "") => `<div class="pl pl-${k}"><div class="pl-h"><h3>${name}</h3><span class="pl-n">${list.length}</span></div><ul>${list.map((x) => `<li${x.first ? ' class="is-first"' : ""}><i aria-hidden="true"></i><span>${esc(x.t)}${x.first ? '<span class="sr-only"> — начать с этого</span>' : ""}</span></li>`).join("")}</ul>${extra}</div>`;
  var dumpCopy = (items, first, step, when) => {
    const fi = first >= 0 ? items[first] : null;
    const part = (title, list) => list.length ? `${title}:
${list.map((x) => `— ${x.t}`).join("\n")}` : "";
    return [
      fi ? `Начни с этого (${dumpLabel(DUMP.w, when).toLowerCase()}): ${step || fi.t}${step ? `
Из мысли: ${fi.t}` : ""}` : "",
      part(fi ? "Сделать позже" : "Сделать", items.filter((x, i) => x.k === "do" && i !== first)),
      part("Выяснить", items.filter((x) => x.k === "find")),
      part("Подождать", items.filter((x) => x.k === "wait"))
    ].filter(Boolean).join("\n\n");
  };
  var START_NEXT = [["start", "чтобы сделать первый шаг по первому делу"]];

  // app/runners/dump.js
  function dump(p, host, done) {
    let items = [], timers = [], runT = 0, savedRun = false, first = -1, step = "", when = "today";
    const feel = { before: null, after: null };
    const lines = (v) => v.split("\n").map((x) => x.trim()).filter(Boolean);
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const stop = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    const doIdx = () => items.map((x, i) => x.k === "do" ? i : -1).filter((i) => i >= 0);
    const back = () => doIdx().length ? pick() : rate(items.length - 1);
    const write = () => {
      stop();
      practiceCheckpoint("dump:write", () => write());
      const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Что крутится в голове?</h2>
          <p class="sh-lead">Пиши как есть, по одной мысли на строку. Хватит и пяти-шести.</p>
          <label class="sr-only" for="dumpField">Мысли, по одной на строку</label>
          <textarea class="field" id="dumpField" rows="8" placeholder="Не успеваю с отчётом&#10;Неловко вышло вчера на встрече&#10;Записаться к врачу"></textarea>
          <p class="privacy">Текст остаётся только на этом устройстве.</p>
          <p class="field-hint" data-hint aria-live="polite"></p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next disabled>Разобрать</button></div>`);
      const field = $("#dumpField", s), hint = $("[data-hint]", s), next = $("[data-next]", s);
      if (items.length) field.value = items.map((x) => x.t).join("\n");
      const upd = () => {
        const n = lines(field.value).length;
        next.disabled = !n || n > DUMP.max;
        hint.textContent = !n ? "" : n > DUMP.max ? `Многовато: оставь до ${DUMP.max}` : `${n} ${plural(n, ["мысль", "мысли", "мыслей"])} из ${DUMP.max}`;
      };
      field.addEventListener("input", upd);
      upd();
      next.addEventListener("click", () => {
        const old = new Map(items.map((x) => [x.t, x]));
        items = lines(field.value).map((t) => old.get(t) || { t, k: "" });
        rateBefore();
      });
    };
    const rateBefore = () => {
      practiceCheckpoint("dump:feel", () => rateBefore());
      const q = "Насколько сейчас забита голова?";
      const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>${q}</h2>
          <p class="sh-lead">Оценка нужна, чтобы сравнить после разбора. Она нигде не сохраняется.</p>
          ${sliderHTML(q, feel.before, "ясная", "сплошная каша")}
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-next${feel.before === null ? " disabled" : ""}>Дальше</button>
            <button class="btn btn-ghost btn-wide" type="button" data-skip>Пропустить оценку</button>
            <button class="link-btn" type="button" data-prev>Изменить список</button>
          </div>`);
      const next = $("[data-next]", s);
      bindSlider(s, (v) => {
        feel.before = v;
        next.disabled = false;
      });
      next.addEventListener("click", () => rate(0));
      $("[data-skip]", s).addEventListener("click", () => {
        feel.before = feel.after = null;
        rate(0);
      });
      $("[data-prev]", s).addEventListener("click", write);
    };
    const rate = (k) => {
      stop();
      practiceCheckpoint("dump:rate:" + k, () => rate(k));
      const it = items[k];
      const s = screen(host, `
          <p class="q-period"><span>Мысль ${k + 1} из ${items.length}</span></p>
          <h2 class="q-text" data-focus>${esc(it.t)}</h2>
          <p class="sh-lead">Что с этим можно сделать?</p>
          <div class="opts">${DUMP.k.map(([id, name, sub]) => `<button class="opt dm-opt${it.k === id ? " sel" : ""}" type="button" data-k="${id}"><span><b>${name}</b><small>${sub}</small></span></button>`).join("")}</div>
          <div class="q-nav"><button class="link-btn" type="button" data-back>${k ? "Предыдущая мысль" : "Назад"}</button></div>`);
      $$("[data-k]", s).forEach((b) => b.addEventListener("click", () => {
        $$("[data-k]", s).forEach((x) => x.classList.toggle("sel", x === b));
        it.k = b.dataset.k;
        vib(10);
        stop();
        later(() => k + 1 < items.length ? rate(k + 1) : doIdx().length ? pick() : summary(), 240);
      }));
      $("[data-back]", s).addEventListener("click", () => k ? rate(k - 1) : rateBefore());
    };
    const pick = () => {
      stop();
      const ids = doIdx();
      if (!ids.includes(first)) first = ids.length === 1 ? ids[0] : -1;
      practiceCheckpoint("dump:pick", () => pick());
      const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>С чего начнёшь?</h2>
          <p class="sh-lead">${ids.length > 1 ? "Выбери одно дело" : "Вот твоё дело"} и придумай самый первый шаг — такой, чтобы хватило пяти минут. Остальное подождёт.</p>
          ${ids.length > 1 ? `<div class="opts">${ids.map((i) => `<button class="opt${i === first ? " sel" : ""}" type="button" data-i="${i}"><span>${esc(items[i].t)}</span></button>`).join("")}</div>` : `<div class="voice-quote dm-quote">${esc(items[ids[0]].t)}</div>`}
          <label class="mini-h" for="dumpStep">Первый шаг. Необязательно</label>
          <input class="field field-line" id="dumpStep" type="text" maxlength="120" autocomplete="off" placeholder="Например: открыть файл и написать план" value="${esc(step)}">
          <h3 class="mini-h">Когда?</h3>
          <div class="hint-chips" role="group" aria-label="Когда">${DUMP.w.map(([id, label]) => `<button class="hint-chip" type="button" data-w="${id}" aria-pressed="${id === when}">${label}</button>`).join("")}</div>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next${first < 0 ? " disabled" : ""}>Дальше</button><button class="link-btn" type="button" data-prev>Назад</button></div>`);
      const next = $("[data-next]", s), field = $("#dumpStep", s);
      $$("[data-i]", s).forEach((b) => b.addEventListener("click", () => {
        first = +b.dataset.i;
        $$("[data-i]", s).forEach((x) => x.classList.toggle("sel", x === b));
        vib(10);
        next.disabled = false;
      }));
      $$("[data-w]", s).forEach((b) => b.addEventListener("click", () => {
        when = b.dataset.w;
        $$("[data-w]", s).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        vib(10);
      }));
      field.addEventListener("input", () => {
        step = field.value.trim();
      });
      next.addEventListener("click", () => {
        step = field.value.trim();
        summary();
      });
      $("[data-prev]", s).addEventListener("click", () => rate(items.length - 1));
    };
    const persist = (note) => {
      const keep = items.map((x, i) => ({ x, i })).filter(({ x }) => x.k !== "let");
      if (!keep.length) {
        if (savedRun) {
          const list = jget(DUMP.key, []).filter((x) => x.t !== runT);
          if (jset(DUMP.key, list)) savedRun = false;
        }
        note("");
        return;
      }
      const record = { t: runT || (runT = Date.now()), o: items.length - keep.length, items: keep.map(({ x, i }) => ({ t: x.t, k: x.k, ...i === first ? { first: true, w: when, ...step ? { s: step } : {} } : {} })) };
      const commit = () => {
        const list = jget(DUMP.key, []), at = list.findIndex((x) => x.t === runT);
        const ok = at >= 0 ? (list[at] = { ...list[at], ...record }, jset(DUMP.key, list)) : jset(DUMP.key, [record, ...list]);
        savedRun = savedRun || ok;
        note(ok ? "ok" : "fail");
      };
      if (savedRun || !atLimit(DUMP.key)) commit();
      else askConfirm(LIMIT_TEXT, "Заменить старейшую").then((yes) => {
        if (yes) withReplace([DUMP.key], commit);
        else note("fail");
      });
    };
    const summary = () => {
      stop();
      practiceCheckpoint("dump:summary", () => summary());
      const total = items.length, held = first >= 0, fi = held ? items[first] : null;
      const fq = "Насколько сейчас забита голова?";
      const lead = held ? total > 1 ? `Разложено ${total} ${plural(total, ["мысль", "мысли", "мыслей"])}. Сегодня нужна только одна — с неё и начнёшь. Остальное записано или отпущено.` : "Сегодня начнёшь с этой мысли." : `Разложено ${total} ${plural(total, ["мысль", "мысли", "мыслей"])}. Всё записано или отпущено — голове ничего не нужно держать прямо сейчас.`;
      const plates = DUMP.k.map(([k, name]) => {
        const list = items.map((x, i) => ({ t: x.t, k: x.k, first: i === first })).filter((x) => x.k === k);
        if (!list.length) return "";
        return dumpPlate(k, name, list, k === "let" ? `<p class="sh-lead" data-rest-text>Эти мысли можно отложить. Если они важны, они никуда не денутся — просто не обязательно держать их в голове прямо сейчас.</p><button class="btn btn-ghost" type="button" data-release>Отпустить</button>` : "");
      }).join("");
      const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Твой план</h2>
          <p class="sh-lead">${esc(lead)}</p>
          ${fi ? `<div class="tr-card tr-now dm-first"><h3>Начни с этого · ${esc(dumpLabel(DUMP.w, when).toLowerCase())}</h3><p>${esc(step || fi.t)}</p><small>${step ? `Из мысли: «${esc(fi.t)}». ` : ""}Хватит пяти минут.</small></div>` : ""}
          ${plates}
          ${feel.before === null ? "" : `<div class="pl pl-rate" data-after>
            <h3 class="mini-h">${fq}</h3>
            ${sliderHTML(fq, feel.after, "ясная", "сплошная каша")}
            ${ratingHTML("ясная", "сплошная каша")}
            <button class="btn btn-ghost btn-wide" type="button" data-skip-after>Пропустить оценку</button>
          </div>`}
          <p class="tr-saved" data-saved hidden><i aria-hidden="true"></i><span></span></p>
          <div class="sh-actions"><button class="btn btn-ghost btn-wide" type="button" data-copy>Скопировать план</button><button class="btn btn-primary btn-wide" type="button" data-done>Завершить</button></div>`);
      shell.stepBack = back;
      const saved = $("[data-saved]", s);
      persist((state) => {
        if (!s.isConnected || !saved) return;
        saved.hidden = !state;
        $("span", saved).textContent = state === "ok" ? "Сохранено в «Моё → Выгрузки мыслей»" : "Не сохранено. План можно скопировать.";
        saved.classList.toggle("dm-unsaved", state === "fail");
      });
      const afterBox = $("[data-after]", s);
      if (afterBox) {
        let diffTimer = null;
        const res = ratingView($("[data-result]", s), "Путаница");
        res.set(feel.before, feel.after, false);
        bindSlider(afterBox, (v) => {
          feel.after = v;
          clearTimeout(diffTimer);
          diffTimer = setTimeout(() => res.set(feel.before, feel.after, true), 500);
        });
        $("[data-skip-after]", s).addEventListener("click", () => {
          clearTimeout(diffTimer);
          feel.after = null;
          afterBox.remove();
        });
      }
      $("[data-copy]", s).addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(dumpCopy(items, first, step, when));
          toast("План скопирован.");
        } catch (e) {
          toast("Не получилось скопировать. Выдели текст и скопируй вручную.");
        }
      });
      const rel = $("[data-release]", s);
      if (rel) rel.addEventListener("click", () => {
        rel.disabled = true;
        const rows = $$(".pl-let li", s);
        rows.forEach((li, k) => li.animate(
          [{ opacity: 1, transform: "none", filter: "blur(0px)" }, { opacity: 0, transform: "translateY(-22px)", filter: "blur(10px)" }],
          { duration: 1100, delay: k * 160, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" }
        ));
        if (Snd.on) [659.25, 523.25, 392].forEach((f, k) => AudioKit.chime(f, { delay: k * 0.3, gain: 0.08 }));
        later(() => {
          $(".pl-let ul", s).hidden = true;
          setLabel($("[data-rest-text]", s), "Отпущено. Если снова начнут крутиться, можно вернуться сюда и выписать их ещё раз.");
          rel.hidden = true;
        }, 900 + rows.length * 160);
      });
      $("[data-done]", s).addEventListener("click", () => done(practiceEnv.next(START_NEXT)));
    };
    write();
    return stop;
  }

  // app/runners/shared-body.js
  var ZONES = {
    head: { n: "Голова", front: '<path d="M70.3 78.6L75.3 81.8L80.7 84.4L86.3 86.4L92.1 87.8L92.3 85.2L92 82.8L92.2 82.5L96.1 83.6L100 84L103.9 83.6L107.4 82.6L107.6 82.9L107.1 86.1L107 87.8L112.5 86.4L118.1 84.3L123.4 81.7L128.1 78.6L129.7 67.7L130.3 59.5L130.4 51.2L130 45.7L129.5 41.9L128.3 36.1L126.3 30.5L124.5 27.1L123.5 25.4L122.2 23.9L119.7 21.4L118.3 20.3L115.3 18.4L110.3 16.4L106.8 15.5L103.3 14.8L99 14.8L92.2 16L89.6 16.8L87 17.8L83.5 20L81.3 21.9L79.3 24L77.6 26.3L76 28.7L73.5 33.9L71.1 41.1L69.6 48.5L68.9 56L68.8 63.6L69.3 71.1z"/>', back: '<path d="M100.86 14.8l-4.33 0c-6.98 1.08-14.21 3.53-18.9 9.1-5.14 6.05-6.93 14.13-7.76 21.84-1.01 10.97-0.14 22.06 1.88 32.87 17.07 12.85 40.7 12.8 57.84-0.02 2.32-14.82 2.5-30.56-3.2-44.68-2.2-5.32-5.35-10.42-10-13.94-4.46-3.39-10.09-4.56-15.53-5.17z"/>' },
    brow: { n: "Лоб и глаза", front: '<ellipse cx="100" cy="52" rx="25" ry="10"/>' },
    jaw: { n: "Челюсть и рот", front: '<ellipse cx="100" cy="72" rx="20" ry="10"/>' },
    throat: { n: "Горло", front: '<path d="M93 82H107V100Q103 105 100 105Q97 105 93 100z"/>' },
    nape: { n: "Затылок и шея", back: '<rect x="88" y="74" width="24" height="26" rx="10"/>' },
    shoulders: { n: "Плечи", front: '<ellipse cx="66" cy="111" rx="14" ry="11"/><ellipse cx="134" cy="111" rx="14" ry="11"/>', back: '<ellipse cx="66" cy="111" rx="14" ry="11"/><ellipse cx="134" cy="111" rx="14" ry="11"/>' },
    chest: { n: "Грудь", front: '<ellipse cx="100" cy="129" rx="30" ry="19"/>' },
    diaphragm: { n: "Диафрагма", front: '<ellipse cx="100" cy="159" rx="31" ry="11"/>' },
    upperback: { n: "Лопатки", back: '<ellipse cx="100" cy="133" rx="32" ry="26"/>' },
    belly: { n: "Живот", front: '<ellipse cx="100" cy="194" rx="30" ry="22"/>' },
    lowerback: { n: "Поясница", back: '<ellipse cx="100" cy="190" rx="30" ry="24"/>' },
    arms: { n: "Руки", front: '<path d="M66 104c-13 6-19 22-21 50-2 26 0 50 2 70h13c0-22 2-44 6-64zM134 104c13 6 19 22 21 50 2 26 0 50-2 70h-13c0-22-2-44-6-64z"/>', back: '<path d="M66 104c-13 6-19 22-21 50-2 26 0 50 2 70h13c0-22 2-44 6-64zM134 104c13 6 19 22 21 50 2 26 0 50-2 70h-13c0-22-2-44-6-64z"/>' },
    hands: { n: "Кисти", front: '<path d="M47 222c-2 8 0 16 6 17 6 0 8-8 7-17zM153 222c2 8 0 16-6 17-6 0-8-8-7-17z"/>', back: '<path d="M47 222c-2 8 0 16 6 17 6 0 8-8 7-17zM153 222c2 8 0 16-6 17-6 0-8-8-7-17z"/>' },
    pelvis: { n: "Таз и ягодицы", front: '<rect x="72" y="226" width="56" height="34" rx="12"/>', back: '<rect x="72" y="226" width="56" height="34" rx="12"/>' },
    legs: { n: "Ноги", front: '<path d="M71.5 260H99.6L96 362H72c-1.5-34-1.5-76-.5-102zM128.5 260H100.4L104 362H128c1.5-34 1.5-76 .5-102z"/>', back: '<path d="M71.5 260H99.6L96 362H72c-1.5-34-1.5-76-.5-102zM128.5 260H100.4L104 362H128c1.5-34 1.5-76 .5-102z"/>' },
    feet: { n: "Стопы", front: '<path d="M72 362c-8 2-14 8-12 13h36v-13zM128 362c8 2 14 8 12 13h-36v-13z"/>', back: '<path d="M72 362c-8 2-14 8-12 13h36v-13zM128 362c8 2 14 8 12 13h-36v-13z"/>' },
    thighs: { n: "Бёдра", front: '<path d="M71.5 260H99.6L97.8 312H71.6zM128.5 260H100.4L102.2 312H128.4z"/>', back: '<path d="M71.5 260H99.6L97.8 312H71.6zM128.5 260H100.4L102.2 312H128.4z"/>' },
    shins: { n: "Голени и колени", front: '<path d="M71.6 312H97.8L96 362H72zM128.4 312H102.2L104 362H128z"/>', back: '<path d="M71.6 312H97.8L96 362H72zM128.4 312H102.2L104 362H128z"/>' },
    groin: { n: "Пах и тазовое дно", front: '<ellipse cx="100" cy="244" rx="14" ry="11"/>' },
    whole: { n: "Всё тело" },
    face: { n: "Лицо", front: '<ellipse cx="100" cy="56" rx="26" ry="28"/>' },
    armR: { n: "Правая рука", front: '<path d="M66 104c-13 6-19 22-21 50-2 26 0 50 2 70h13c0-22 2-44 6-64z"/><path d="M47 222c-2 8 0 16 6 17 6 0 8-8 7-17z"/>' },
    armL: { n: "Левая рука", front: '<path d="M134 104c13 6 19 22 21 50 2 26 0 50-2 70h-13c0-22-2-44-6-64z"/><path d="M153 222c2 8 0 16-6 17-6 0-8-8-7-17z"/>' },
    handR: { n: "Правая кисть", front: '<path d="M47 222c-2 8 0 16 6 17 6 0 8-8 7-17z"/>' },
    handL: { n: "Левая кисть", front: '<path d="M153 222c2 8 0 16-6 17-6 0-8-8-7-17z"/>' }
  };
  var FIG_ART = {
    front: '<path class="t" d="M72 221.98c-2 40-2 86.01 0 140.01l24 0 4-112.01 4 112.01 24 0c2-54 2-100.01 0-140.01l-56 0z"/><path class="w" d="M72 361.99c-8 2-14 8-12 13l36 0 0-13-24 0zm56 0c8 2 14 8 12 13l-36 0 0-13 24 0z"/><path class="w" stroke="none" d="M66 103.97c-13 6-19 22-21 50-2 26 0 50 2 70l13 0c0-22 2-44 6-64l0-56zm68 0c13 6 19 22 21 50 2 26 0 50-2 70l-13 0c0-22-2-44-6-64l0-56zm0 0l0 0 0 0z"/><path d="M66 103.97c-13 6-19 22-21 50-2 26 0 50 2 70l13 0c0-22 2-44 6-64m68-56c13 6 19 22 21 50 2 26 0 50-2 70l-13 0c0-22-2-44-6-64m0-56l0 0 0 0z"/><path stroke-width="1.5" d="M47 195.98l13 0m80.01 0l13 0"/><path class="w" d="M47 221.98c-2 8 0 16 6 17 6 0 8-8 7-17l-13 0zm106.01 0c2 8 0 16-6 17-6 0-8-8-7-17l13 0z"/><path class="w" d="M66 103.97c10-6 22-9 34-9 12 0 24 3 34 9 3 30 3 72 0 122.01l-68 0c-3-50-3-92.01 0-122.01z"/><path stroke-width="1.5" d="M67 213.98H133"/><rect class="w" stroke="none" x="93" y="83.97" width="14" height="14"/><path d="M93 79.97l0 18m14-18l0 18"/><path d="M89 95.97c3 6 7 9 11 9 4 0 8-3 11-9"/><path class="w" d="M75 49.97c0-17 11-28 25-28 14 0 25 11 25 28 6.41 1.03 3.93 16.31-3.11 16.7-4.22 10.7-12.34 17.33-21.89 17.31-9.74 0-18.03-6.78-22.17-17.64-8.59-4.75-9.36-15.49-2.83-16.36z"/><path stroke-width="1.8" d="M88 54.97c2 2 4 2 6 0m12 0c2 2 4 2 6 0"/><circle cx="85" cy="65.97" r="4" fill="#4B5BD6" fill-opacity=".25" stroke="none"/><circle cx="115" cy="65.97" r="4" fill="#4B5BD6" fill-opacity=".25" stroke="none"/><path stroke-width="1.8" d="M94 69.97c4 2.67 8 2.67 12 0"/><path class="k" stroke="none" d="M99.01 14.8l4.33 0c6.97 1.08 14.21 3.53 18.9 9.09 5.14 6.05 6.93 14.13 7.76 21.83 1.01 10.97 0.14 22.06-1.88 32.87-5.88 4.43-13.89 7.77-21.12 9.23-0.12-1.69 0.41-3.67 0.67-5.34 7.24-3.78 11.4-11.83 13.36-19.36 1 1.16 2.76 1.87 4.08 0.76 2.67-2.21 3.33-6.1 2.84-9.37-0.33-1.62-1.08-3.78-2.96-4.04-1.58 0.38-1.67 2.39-1.9 3.71-0.27 1.92-0.23 3.93-1 5.75-0.17 0.2-0.35 0.4-0.53 0.58-1.24-4.19-1.34-8.62-1.64-12.95-0.02-0.27-0.21-0.49-0.34-0.72-3.84-5.18-6.94-11.19-7.5-17.7-1.58 4.26-4.58 7.9-8.33 10.45-6.86 4.73-15.16 6.78-23.32 7.81-0.28 4.39-0.2 9.07-2.24 13.09-0.76-2.07-0.79-4.31-1.18-6.47-0.21-1.25-0.44-2.59-1.23-3.62-1.81-0.06-2.82 1.83-3.23 3.35-0.79 3.35-0.19 7.33 2.31 9.84 1.12 1.2 2.97 1.01 4.1-0.05 1.41 4.96 3.33 9.9 6.58 13.97 1.68 2.2 3.9 3.96 6.42 5.12 0.4 1.67 0.36 3.43 0.17 5.13-7.83-1.37-15.48-4.4-21.86-9.17-2.32-14.82-2.5-30.56 3.2-44.67 2.2-5.32 5.35-10.42 10-13.94 4.46-3.39 10.09-4.56 15.53-5.17z"/><rect class="w" stroke="none" x="93.6" y="84.4" width="12.8" height="13.6"/><path d="M93 84.4v13.6M107 84.4v13.6"/>',
    back: '<path class="t" d="M72 222.01c-2 40.01-2 86.02 0 140.03l24.01 0 4-112.02 4 112.02 24.01 0c2-54.01 2-100.02 0-140.03l-56.01 0z"/><path class="w" d="M72 362.04c-8 2-14 8-12 13l36.01 0 0-13-24.01 0zm56.01 0c8 2 14 8 12 13l-36.01 0 0-13 24.01 0z"/><path class="w" stroke="none" d="M66 103.99c-13 6-19 22-21 50.01-2 26.01 0 50.01 2 70.01l13 0c0-22 2-44.01 6-64.01l0-56.01zm68.01 0c13 6 19 22 21 50.01 2 26.01 0 50.01-2 70.01l-13 0c0-22-2-44.01-6-64.01l0-56.01zm0 0l0 0 0 0z"/><path d="M66 103.99c-13 6-19 22-21 50.01-2 26.01 0 50.01 2 70.01l13 0c0-22 2-44.01 6-64.01m68.01-56.01c13 6 19 22 21 50.01 2 26.01 0 50.01-2 70.01l-13 0c0-22-2-44.01-6-64.01m0-56.01l0 0 0 0z"/><path stroke-width="1.5" d="M47 196.01l13 0m80.02 0l13 0"/><path class="w" d="M47 222.01c-2 8 0 16 6 17 6 0 8-8 7-17l-13 0zm106.02 0c2 8 0 16-6 17-6 0-8-8-7-17l13 0z"/><path class="w" d="M66 103.99c10-6 22-9 34.01-9 12 0 24.01 3 34.01 9 3 30.01 3 72.01 0 122.02l-68.01 0c-3-50.01-3-92.02 0-122.02z"/><path stroke-width="1.5" d="M67 214.01H133.02"/><path stroke-width="1.2" stroke-dasharray="3 4" d="M100.01 107.99V212.01"/><rect class="w" stroke="none" x="93.01" y="83.98" width="14" height="14"/><path d="M93.01 79.98l0 18m14-18l0 18"/><path d="M89.01 95.99c7.34 6.67 14.67 6.67 22 0"/><path class="w" d="M75 49.98c0-17 11-28.01 25.01-28.01 14 0 25.01 11 25.01 28.01 0 20-11 34.01-25.01 34.01-14 0-25.01-14-25.01-34.01z"/><path class="k" stroke="none" d="M100.86 14.8l-4.33 0c-6.98 1.08-14.21 3.53-18.9 9.1-5.14 6.05-6.93 14.13-7.76 21.84-1.01 10.97-0.14 22.06 1.88 32.87 17.07 12.85 40.7 12.8 57.84-0.02 2.32-14.82 2.5-30.56-3.2-44.68-2.2-5.32-5.35-10.42-10-13.94-4.46-3.39-10.09-4.56-15.53-5.17z"/>'
  };
  function figureSVG({ back = false, zones = [], cls = "" } = {}) {
    const zoneMarkup = zones.map((z) => ZONES[z] && (back ? ZONES[z].back : ZONES[z].front) ? `<g class="zone" data-z="${z}" role="button" tabindex="0" aria-label="${esc(ZONES[z].n)}">${back ? ZONES[z].back : ZONES[z].front}</g>` : "").join("");
    return `<svg class="fig ${cls}" viewBox="0 0 200 400" aria-hidden="${zones.length ? "false" : "true"}">
      <g class="fig-art" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${back ? FIG_ART.back : FIG_ART.front}</g>
      <g class="zones">${zoneMarkup}</g>
    </svg>`;
  }
  var FRONT_ZONES = ["head", "brow", "jaw", "throat", "shoulders", "chest", "diaphragm", "arms", "hands", "belly", "pelvis", "groin", "thighs", "shins", "feet"];
  var BACK_ZONES = ["head", "nape", "shoulders", "upperback", "arms", "hands", "lowerback", "pelvis", "thighs", "shins", "feet"];
  var SENSES = ["сжато", "тяжело", "горячо", "холодно", "пусто", "дрожит", "покалывает", "ноет", "болит", "колотится", "онемело"];
  var ZONE_HINT = {
    head: ["Бывает при перегрузке мыслями, недосыпе и обезвоживании.", "Много ли сейчас в голове одновременно?", "Помассируй кожу головы кончиками пальцев, как будто моешь волосы."],
    brow: ["Бывает при долгой концентрации, усталости от экрана и тревожном «сканировании» обстановки.", "Что сейчас приходится держать в поле зрения?", "Закрой глаза ладонями на 30 секунд и медленно выдохни."],
    jaw: ["Днём сжимается при стрессе. Иногда за этим сдержанная злость или несказанные слова.", "Есть что-то, что хочется сказать, но нельзя?", "Приоткрой рот, подвигай челюстью влево-вправо, помассируй мышцы у ушей."],
    throat: ["Бывает при сдерживаемых слезах и словах, но также от сухости горла или изжоги.", "Что хочется сказать или выплакать?", "Медленно сглотни и сделай длинный выдох со звуком «а-а-а»."],
    nape: ["Бывает при долгом контроле и сидячей работе.", "Что приходится держать «на себе» постоянно?", "Медленно наклони голову к одному плечу, потом к другому. По три вдоха в каждую сторону."],
    shoulders: ["Бывает при тревоге, усталости и ощущении ноши.", "Что сейчас лежит на плечах?", "На вдохе подними плечи к ушам, на выдохе резко опусти. Три раза."],
    chest: ["Сжатие в груди чаще всего связывают с тревогой, страхом, грустью и гневом.", "Что из этого ближе?", "Положи ладонь на грудь и дыши так, чтобы ладонь медленно поднималась."],
    diaphragm: ["Зажим под рёбрами бывает при страхе, волнении, задержке дыхания и ожидании неприятного.", "Чего ты сейчас ждёшь?", "Положи ладони на нижние рёбра и дыши так, чтобы они расходились в стороны."],
    upperback: ["Бывает при долгой защите и напряжённой позе.", "От чего сейчас приходится защищаться?", "Обними себя за плечи и потянись лопатками назад, как будто раскрываешь крылья."],
    belly: ["«Узел» и «бабочки» бывают при волнении, страхе и отвращении. Иногда дело просто в еде.", "Что вызывает волнение?", "Подыши животом: вдох на 4 счёта, выдох на 6."],
    lowerback: ["Бывает при долгом сидении и ощущении, что не хватает опоры.", "На что сейчас можно опереться?", "Встань, упрись ладонями в поясницу и мягко прогнись назад."],
    arms: ["Бывает, когда хочется оттолкнуть, удержать или ударить.", "Что хочется сделать руками?", "Встряхни руками, как будто стряхиваешь с них воду."],
    hands: ["Сжатые кулаки — злость, решимость или желание удержать. Часто это просто привычка мышц.", "Что ты сейчас держишь?", "Сожми кулаки на пять секунд — и медленно раскрой ладони."],
    pelvis: ["Бывает при общем напряжении, постоянной «собранности» и ощущении, что небезопасно.", "Знакома привычка стискивать, чтобы держаться?", "Покачай тазом вперёд-назад и расслабь ягодицы на выдохе."],
    thighs: ["Бывает при долгом сидении, «собранности» и желании сорваться с места.", "Что тебя сейчас удерживает на месте?", "Положи ладони на бёдра, подави мягко и на выдохе отпусти."],
    shins: ["Бывает при усталости, долгом стоянии и неуверенности в опоре.", "На что сейчас можно встать?", "Потопай на месте и почувствуй опору под стопами."],
    groin: ["Тазовое дно часто сжимается при стрессе, тревоге и ощущении небезопасности. Иногда напряжение связано с близостью: волнением, стыдом, желанием или усталостью от неё. Это обычные реакции тела.", "Чувствуешь ли ты себя сейчас в безопасности?", "Сделай несколько медленных выдохов и на каждом отпускай мышцы внизу таза, как будто опускаешь их вниз."],
    feet: ["Холод и пустота в стопах бывают при отстранённости, когда всё будто издалека.", "Получается почувствовать пол?", "Прижми стопы к полу и перенеси вес с пятки на носок и обратно."],
    whole: ["Дрожь, озноб, жар или «вата» бывают при сильном испуге, переутомлении и перенапряжении. Тепло по всему телу — при радости. Иногда это просто температура или голод.", "Что сейчас происходит с тобой целиком?", "Обними себя или укутайся в плед и сделай несколько медленных выдохов."]
  };
  var SENSE_HINT = {
    "сжато": "Чаще про сдерживание или тревогу.",
    "тяжело": "Чаще про грусть, усталость или перегруз.",
    "горячо": "Чаще про злость, стыд или сильное возбуждение.",
    "холодно": "Чаще про отстранённость, грусть или истощение.",
    "пусто": "Чаще про отстранённость, грусть или истощение.",
    "дрожит": "Чаще про страх, переизбыток впечатлений или перегрузку.",
    "покалывает": "Чаще про возбуждение, тревогу или затёкшую позу.",
    "ноет": "Чаще про накопленную усталость или долгое напряжение.",
    "колотится": "Чаще про страх, волнение или сильное возбуждение. Если сердцебиение сильное, с болью или одышкой, обратись к врачу.",
    "онемело": "Чаще про «замирание»: когда слишком много или слишком страшно, тело будто отключается. Если онемение внезапное или только с одной стороны, обратись к врачу.",
    "болит": "Боль — в первую очередь сигнал тела: перегруз, поза, травма. Если сильная или не проходит, покажись врачу."
  };
  var SCAN_ORDER = [
    ["head", "Макушка и голова", "Заметь, что ощущается в голове: тепло, тяжесть, ничего особенного."],
    ["brow", "Лоб и глаза", "Лоб, брови, глаза. Пусть взгляд станет мягким."],
    ["jaw", "Челюсть и рот", "Зубы, язык, губы. Пусть челюсть чуть приоткроется."],
    ["nape", "Затылок и шея", "Основание черепа и шея сзади. Позволь голове стать тяжелее.", true],
    ["throat", "Горло", "Как ощущается горло? Просто отметь."],
    ["shoulders", "Плечи", "Здесь часто прячется напряжение. На выдохе позволь плечам опуститься."],
    ["chest", "Грудь", "Как двигается грудная клетка? Как бьётся сердце?"],
    ["upperback", "Лопатки", "Область между лопаток и под ними. Позволь спине опереться.", true],
    ["arms", "Руки", "От плеч до локтей. Где-то тяжесть, где-то лёгкость — всё как есть."],
    ["hands", "Кисти", "Пальцы, ладони. Тепло или прохлада?"],
    ["diaphragm", "Диафрагма", "Область под рёбрами. Не задерживается ли здесь дыхание?"],
    ["belly", "Живот", "Живот поднимается и опускается вместе с дыханием."],
    ["lowerback", "Поясница", "Нижняя часть спины. Чувствуется ли опора?", true],
    ["pelvis", "Таз и ягодицы", "Почувствуй, как тело опирается. Пусть опора держит."],
    ["groin", "Пах и тазовое дно", "Область внизу таза, между бёдер. Просто заметь, держишь ли ты там напряжение. Если тема сейчас неприятна, переходи дальше."],
    ["thighs", "Бёдра", "Мышцы бёдер: тепло, тяжесть, напряжение. Если ничего не чувствуется — это нормально."],
    ["shins", "Голени и колени", "Колени и голени. Где-то лёгкость, где-то усталость — всё как есть."],
    ["feet", "Стопы", "Пальцы, пятки, давление на пол или простыню."],
    ["whole", "Всё тело", "Теперь всё тело целиком. Есть ли ощущение, не привязанное к одному месту: дрожь, озноб, тепло, «вата»?"]
  ];

  // app/runners/bodymap.js
  function bodymap(p, host, done) {
    const marks = {};
    let back = false;
    const markList = () => Object.keys(marks);
    const senseBox = (el, z, finish2) => {
      const cur = new Set(marks[z] || []);
      el.hidden = false;
      el.innerHTML = `<p class="mini-h">${esc(ZONES[z].n)} — что там?</p><div class="seg">${SENSES.map((x) => `<button type="button" data-s="${x}">${x}</button>`).join("")}<button type="button" data-none>ничего</button></div>
          <p class="fig-help">Можно выбрать до трёх</p><button class="btn btn-primary btn-wide" type="button" data-ok>Готово</button>`;
      const btns = $$("[data-s]", el), ok = $("[data-ok]", el);
      const sync = () => {
        btns.forEach((b) => {
          const on = cur.has(b.dataset.s);
          b.setAttribute("aria-pressed", on);
          b.disabled = !on && cur.size >= 3;
        });
        ok.disabled = !cur.size;
      };
      btns.forEach((b) => b.addEventListener("click", () => {
        const x = b.dataset.s;
        if (cur.has(x)) cur.delete(x);
        else if (cur.size < 3) cur.add(x);
        vib(8);
        sync();
      }));
      $("[data-none]", el).addEventListener("click", () => {
        delete marks[z];
        vib(12);
        finish2();
      });
      ok.addEventListener("click", () => {
        if (cur.size) marks[z] = [...cur];
        else delete marks[z];
        vib(12);
        finish2();
      });
      sync();
    };
    const map = () => {
      practiceCheckpoint("bodymap:map", () => map());
      const s = screen(host, `
          <div class="seg seg-wide seg-touch fig-side" role="group" aria-label="Сторона"><button type="button" data-side="0" aria-pressed="${!back}">Спереди</button><button type="button" data-side="1" aria-pressed="${back}">Сзади</button></div>
          <div class="fig-wrap">${figureSVG({ back, zones: back ? BACK_ZONES : FRONT_ZONES, cls: "fig-map" })}</div>
          <p class="fig-help" data-help>Коснись места, где сейчас что-то ощущается</p>
          <button class="link-btn fig-whole" type="button" data-whole>Ощущение во всём теле</button>
          <div class="sense" data-sense hidden></div>
          <div class="fig-marks" data-marks></div>
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-result ${markList().length ? "" : "disabled"}>Что это может значить</button>
            <button class="btn btn-ghost btn-wide" type="button" data-seq>Пройти по порядку, сверху вниз</button>
          </div>`);
      const sense = $("[data-sense]", s), help = $("[data-help]", s);
      const paint = () => {
        $$(".zone", s).forEach((z) => z.classList.toggle("on", !!marks[z.dataset.z]));
        $("[data-marks]", s).innerHTML = markList().map((z) => `<span class="tag">${esc(ZONES[z].n)}: ${esc(marks[z].join(", "))}</span>`).join("");
        $("[data-result]", s).disabled = !markList().length;
      };
      const pickZone = (z) => {
        $$(".zone", s).forEach((x) => x.classList.toggle("cur", x.dataset.z === z));
        senseBox(sense, z, () => {
          sense.hidden = true;
          help.textContent = "Можно отметить ещё — или посмотреть, что это может значить";
          $$(".zone", s).forEach((x) => x.classList.remove("cur"));
          paint();
        });
        sense.scrollIntoView({ block: "nearest", behavior: "smooth" });
      };
      $$(".zone", s).forEach((z) => {
        z.addEventListener("click", () => pickZone(z.dataset.z));
        z.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pickZone(z.dataset.z);
          }
        });
      });
      $("[data-whole]", s).addEventListener("click", () => pickZone("whole"));
      $$("[data-side]", s).forEach((b) => b.addEventListener("click", () => {
        back = b.dataset.side === "1";
        map();
      }));
      $("[data-result]", s).addEventListener("click", result);
      $("[data-seq]", s).addEventListener("click", () => seq(0));
      paint();
    };
    const finish = () => {
      back = false;
      markList().length ? result() : map();
    };
    const seq = (k) => {
      if (k >= SCAN_ORDER.length) {
        finish();
        return;
      }
      const [z, t, d, side] = SCAN_ORDER[k];
      setProgress(k / SCAN_ORDER.length);
      practiceCheckpoint("bodymap:seq:" + k, () => seq(k));
      const s = screen(host, `
          <div class="fig-wrap fig-seq">${figureSVG({ back: !!side, zones: side ? BACK_ZONES : FRONT_ZONES })}</div>
          <div class="run-text"><h2 class="run-title" data-focus aria-live="polite">${esc(t)}</h2><p class="run-sub">${esc(d)}</p></div>
          <div class="sense" data-sense hidden></div>
          <p class="run-meta">Зона ${k + 1} из ${SCAN_ORDER.length}${side ? " · вид сзади" : ""}</p>
          <div class="run-controls">
            <button class="btn btn-ghost" type="button" data-here>Здесь что-то есть</button>
            <button class="icon-btn" type="button" data-prev aria-label="Предыдущий шаг">${ICON.prev}</button><button class="icon-btn primary" type="button" data-next aria-label="Дальше">${ICON.next}</button>
          </div>
          <div class="sh-actions"><button class="link-btn" type="button" data-finish>Закончить</button></div>`);
      $$(".zone", s).forEach((x) => x.classList.toggle("cur", x.dataset.z === z));
      if (Snd.on) AudioKit.chime(523.25, { gain: 0.06 });
      vib(20);
      const sense = $("[data-sense]", s);
      $("[data-here]", s).addEventListener("click", () => senseBox(sense, z, () => seq(k + 1)));
      $("[data-prev]", s).addEventListener("click", () => {
        if (k > 0) seq(k - 1);
        else map();
      });
      $("[data-next]", s).addEventListener("click", () => seq(k + 1));
      $("[data-finish]", s).addEventListener("click", finish);
    };
    const result = () => {
      practiceCheckpoint("bodymap:result", () => result());
      setProgress(1);
      const list = markList(), senses = [...new Set(list.flatMap((z) => marks[z]))].filter((x) => SENSE_HINT[x]);
      const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Твоя карта</h2>
          <div class="fig-pair">${figureSVG({ zones: FRONT_ZONES, cls: "fig-static" })}${figureSVG({ back: true, zones: BACK_ZONES, cls: "fig-static" })}</div>
          <p class="sh-lead">Это не расшифровка, а вопросы к себе. Зажим часто бывает просто от позы, усталости или холода. Если откликается — хорошо. Если нет — тоже нормально: тело не обязано что-то «значить».</p>
          <ul class="hint-list">${list.map((z) => `<li><h3>${esc(ZONES[z].n)} <span>${esc(marks[z].join(", "))}</span></h3>
            <p>${esc(ZONE_HINT[z][0])} ${esc(ZONE_HINT[z][1])}</p><p class="hint-do"><b>Попробуй:</b> ${esc(ZONE_HINT[z][2])}</p></li>`).join("")}</ul>
          ${senses.length ? `<p class="mini-h">Что говорят ощущения</p><ul class="hint-list">${senses.map((x) => `<li><h3>${esc(x)}</h3><p>${esc(SENSE_HINT[x])}</p></li>`).join("")}</ul>` : ""}
          <p class="sh-note">Если боль или неприятное ощущение держится долго, это повод показаться врачу, а не только прислушаться к эмоциям. Боль в груди, одышку и внезапную сильную боль не разбирай самостоятельно, а обратись к врачу.${marks.groin ? " Боль, жжение или неудобство внизу таза, трудности с мочеиспусканием или болезненная близость, которые не проходят, тоже повод обратиться к врачу." : ""}</p>
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-save>Сохранить карту на устройстве</button>
            <button class="btn btn-ghost btn-wide" type="button" data-done>Готово</button>
            <button class="link-btn" type="button" data-edit>Изменить отметки</button>
          </div>`);
      shell.stepBack = map;
      $$(".fig-static .zone", s).forEach((x) => {
        x.classList.toggle("on", !!marks[x.dataset.z]);
        x.removeAttribute("tabindex");
        x.removeAttribute("role");
      });
      $("[data-save]", s).addEventListener("click", (e) => {
        const button = e.currentTarget;
        withLimit("vdoh-bodymaps", () => {
          if (!jset("vdoh-bodymaps", [{ t: Date.now(), m: Object.fromEntries(Object.entries(marks).map(([z, v]) => [z, [...v]])) }, ...jget("vdoh-bodymaps", [])])) return;
          button.disabled = true;
          button.textContent = "Сохранено";
          toast("Карта сохранена. Прошлые карты будут в «Моём».");
        });
      });
      $("[data-done]", s).addEventListener("click", done);
      $("[data-edit]", s).addEventListener("click", map);
    };
    map();
    return () => {
    };
  }

  // app/tests/env.js
  var testEnv = {
    show() {
    },
    changed() {
    },
    help() {
    },
    hidden: () => false,
    practice: () => null,
    bindRecs() {
    },
    isOpen: () => true
  };

  // app/tests/results.js
  var Results = {
    all() {
      const r = jget("vdoh-results", {}), out = {};
      for (const k in r) if (Array.isArray(r[k])) out[k] = r[k].filter(isObj).map((x) => ({ t: +x.t || 0, v: +x.v })).filter((x) => Number.isFinite(x.v));
      return out;
    },
    last(key) {
      const l = this.all()[key];
      return Array.isArray(l) && l.length ? l[l.length - 1] : null;
    },
    list(key) {
      return (this.all()[key] || []).sort((a, b) => a.t - b.t);
    },
    add(key, v, replace = false) {
      const a = this.all(), list = Array.isArray(a[key]) ? a[key].slice() : [];
      if (list.length >= 12) {
        if (!replace) return 0;
        const oldest = list.reduce((a2, x, i) => x.t < list[a2].t ? i : a2, 0);
        list.splice(oldest, 1);
      }
      const t = Math.max(Date.now(), ...list.map((x) => x.t + 1));
      list.push({ t, v });
      a[key] = list;
      return jset("vdoh-results", a) ? t : 0;
    },
    remove(key, t) {
      const a = this.all(), list = a[key] || [], i = list.findIndex((x) => x.t === t);
      if (i < 0) return null;
      const [item] = list.splice(i, 1);
      if (list.length) a[key] = list;
      else delete a[key];
      return jset("vdoh-results", a) ? item : null;
    },
    restore(key, item) {
      const a = this.all(), list = a[key] || [];
      if (list.length >= 12 || list.some((x) => x.t === item.t)) return false;
      a[key] = [...list, item].sort((x, y) => x.t - y.t);
      return jset("vdoh-results", a);
    }
  };
  var RESULT_LIMIT_TEXT = "Достигнут лимит результатов этого теста. Заменить старейший результат новым?";

  // data/mood.js
  var NEEDS = {
    water: "Выпей стакан воды — можно прямо сейчас, пока читаешь.",
    food: "Съешь что-нибудь простое. Бутерброд тоже считается.",
    sleep: "Сегодня постарайся лечь пораньше и отложить телефон за полчаса до сна.",
    walk: "Выйди на десять минут, хотя бы до подъезда.",
    window: "Если на улицу совсем не хочется, начни с окна: открой его и постой пару минут.",
    talk: "Напиши кому-нибудь пару слов. Не обязательно рассказывать, как дела."
  };

  // app/runners/needs.js
  function needs(p, host, done) {
    const Q = [
      ...BASIC_NEEDS.map((x) => ({ ...x, tip: NEEDS[x.k] })),
      { k: "sleep", n: "Сон", q: "Как спалось последней ночью?", a: ["Хорошо спалось", "Так себе", "Почти не спалось"], tip: NEEDS.sleep },
      { k: "move", n: "Движение", q: "Сегодня удалось подвигаться?", a: ["Да", "Немного", "Почти весь день сижу или лежу"], tip: NEEDS.walk },
      { k: "air", n: "Свет и воздух", q: "Был ли сегодня дневной свет и свежий воздух?", a: ["Да, на улице", "Только у окна", "Нет"], tip: NEEDS.window },
      { k: "body", n: "Тело", q: "Что-то болит или мешает телу?", a: ["Нет", "Немного", "Да, сильно"], tip: "Если что-то болит, позаботься об этом: удобная поза, лекарство, врач. Боль отнимает очень много сил." },
      { k: "comfort", n: "Уют", q: "Телу сейчас удобно: тепло, одежда не жмёт?", a: ["Да", "Не очень", "Нет"], tip: "Сделай телу удобно: переоденься, укутайся или, наоборот, проветри." },
      { k: "quiet", n: "Тишина", q: "Было сегодня время побыть в тишине, без экрана?", a: ["Да", "Чуть-чуть", "Нет"], tip: "Выключи звук на телефоне и побудь пять минут в тишине." },
      { k: "talk", n: "Общение", q: "Был разговор, после которого стало теплее?", a: ["Сегодня", "На этой неделе", "Давно"], tip: NEEDS.talk },
      { k: "rest", n: "Отдых", q: "Была пауза, когда можно было ничего не делать?", a: ["Да", "Совсем короткая", "Нет"], tip: "Устрой короткую паузу: десять минут ничего не делать — это тоже дело." },
      { k: "joy", n: "Приятное", q: "Было что-то приятное просто так?", a: ["Да", "Мелочь", "Нет"], tip: "Сделай одну приятную мелочь: чай, любимая песня, тёплый душ." },
      { k: "order", n: "Порядок", q: "Вокруг сейчас скорее порядок или хаос?", a: ["Порядок", "Так себе", "Хаос"], tip: "Убери на место пять вещей вокруг — хаос снаружи добавляет хаоса внутри." }
    ];
    const ans = [];
    let timer = null, recorded = 0;
    const page = (g) => {
      clearTimeout(timer);
      if (g * 3 >= Q.length) {
        result();
        return;
      }
      setProgress(g * 3 / Q.length);
      const part = Q.slice(g * 3, g * 3 + 3);
      practiceCheckpoint("needs:page:" + g, () => page(g));
      const s = screen(host, `
          <p class="q-period"><span>${g * 3 + 1}–${g * 3 + part.length} из ${Q.length}</span><span>${esc(part.map((x) => x.n).join(" · "))}</span></p>
          <div class="nq-list">${part.map((x, i) => `<div class="nq"><h3 class="nq-q">${esc(x.q)}</h3><div class="seg" role="group" aria-label="${esc(x.q)}">
            ${x.a.map((a, j) => `<button type="button" data-q="${g * 3 + i}" data-a="${2 - j}" aria-pressed="${ans[g * 3 + i] === 2 - j}">${esc(a)}</button>`).join("")}</div></div>`).join("")}</div>
          <div class="q-nav">${g ? '<button class="link-btn" type="button" data-prev>Назад</button>' : ""}</div>`);
      s.querySelector(".nq-q").setAttribute("data-focus", "");
      $$("[data-q]", s).forEach((b) => b.addEventListener("click", () => {
        const qi = +b.dataset.q;
        ans[qi] = +b.dataset.a;
        $$(`[data-q="${qi}"]`, s).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        vib(8);
        clearTimeout(timer);
        if (part.every((_, i) => ans[g * 3 + i] !== void 0)) timer = setTimeout(() => page(g + 1), 450);
      }));
      const pr = $("[data-prev]", s);
      if (pr) pr.addEventListener("click", () => page(g - 1));
    };
    const result = () => {
      practiceCheckpoint("needs:result", () => result());
      setProgress(1);
      const ok = ans.filter((x) => x === 2).length;
      const prev = Results.last("needs");
      if (!trail.restoring) {
        if (recorded) {
          Results.remove("needs", recorded);
          recorded = 0;
        }
        if ((Results.all().needs || []).length >= 12) askConfirm(RESULT_LIMIT_TEXT, "Заменить старейший").then((yes) => {
          if (yes) {
            recorded = Results.add("needs", ok, true);
            if (recorded) testEnv.changed();
          }
        });
        else recorded = Results.add("needs", ok);
      }
      testEnv.changed();
      shell.stepBack = () => page(Math.ceil(Q.length / 3) - 1);
      const N = Q.length, seg = 2 * Math.PI / N;
      const wedge = (i, r1) => {
        const a0 = -Math.PI / 2 + i * seg + 0.03, a1 = a0 + seg - 0.06, r0 = 44;
        const p2 = (r, a) => `${(120 + r * Math.cos(a)).toFixed(1)} ${(120 + r * Math.sin(a)).toFixed(1)}`;
        return `M${p2(r1, a0)}A${r1} ${r1} 0 0 1 ${p2(r1, a1)}L${p2(r0, a1)}A${r0} ${r0} 0 0 0 ${p2(r0, a0)}Z`;
      };
      const lack = Q.map((x, i) => ({ ...x, v: ans[i] })).filter((x) => x.v < 2).sort((a, b) => a.v - b.v);
      const s = screen(host, `
          <div class="needs-map" role="img" aria-label="В порядке ${ok} из ${N}">
            <svg viewBox="-16 -8 272 256">${Q.map((x, i) => {
        const v = ans[i], r1 = v === 2 ? 94 : v === 1 ? 74 : 56;
        const am = -Math.PI / 2 + (i + 0.5) * seg;
        return `<path class="nw v${v}" d="${wedge(i, r1)}" style="--k:${i}"/><text class="nw-t" x="${(120 + 116 * Math.cos(am)).toFixed(1)}" y="${(123 + 112 * Math.sin(am)).toFixed(1)}">${esc(x.n)}</text>`;
      }).join("")}</svg>
            <div class="needs-c"><b>${ok}</b><span>из ${N} в порядке</span></div>
          </div>
          ${prev ? (() => {
        const d = ok - prev.v, seg2 = (n, c) => Array.from({ length: N }, (_, i) => `<i${i < n ? ' class="on"' : ""} style="--k:${i}"></i>`).join("");
        const txt = d > 0 ? `↑ На ${d} больше в порядке, чем в прошлый раз` : d < 0 ? `↓ На ${-d} меньше — такое бывает, день на день не приходится` : "Столько же, сколько в прошлый раз";
        const row = (cls, label, n) => `<div class="np-row ${cls}"><span class="np-l">${label}</span><span class="np-bar">${seg2(n)}</span><b class="np-n">${n}<small> из ${N}</small></b></div>`;
        return `<div class="needs-prev" role="img" aria-label="Сейчас ${ok} из ${N}. ${fmtDate(prev.t)}: ${prev.v} из ${N}. ${txt.slice(2)}">${row("cur", "Сейчас", ok)}${row("old", fmtDate(prev.t), prev.v)}<p class="np-d ${d > 0 ? "up" : d < 0 ? "down" : ""}" aria-hidden="true">${esc(txt)}</p></div>`;
      })() : ""}
          ${lack.length ? `<div class="needs"><h3>Сначала о простом</h3><ul>${lack.map((x) => `<li><button class="need" type="button" aria-pressed="false"><span class="need-box" aria-hidden="true"></span><span><b>${esc(x.n)}.</b> ${esc(x.tip)}</span></button></li>`).join("")}</ul></div>` : '<p class="sh-lead">Похоже, с базовым всё в порядке. Значит, дело в чём-то другом — можно отметить состояние на поле «Как ты сейчас?» или назвать чувство в «Колесе эмоций».</p>'}
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-done>Готово</button>
          <button class="link-btn" type="button" data-again>Пройти заново</button></div>`);
      $$(".need", s).forEach((b) => b.addEventListener("click", () => {
        const on = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", String(on));
        if (on) vib(12);
      }));
      $("[data-done]", s).addEventListener("click", done);
      $("[data-again]", s).addEventListener("click", () => {
        ans.length = 0;
        recorded = 0;
        page(0);
      });
    };
    page(0);
    return () => clearTimeout(timer);
  }

  // app/runners/compass.js
  function compass(p, host, done) {
    let situation = "", timer = null;
    const Q = [
      { q: "О чём это чувство?", a: [["О конкретном поступке — или о том, что не сделано", 1], ["Скорее о том, какой я вообще", "shame"]] },
      { q: "Был ли тогда реальный выбор — с теми знаниями и силами, что были?", a: [["Да, выбор был", 2], ["Нет, выбора почти не было", "other"]] },
      { q: "Чья это в основном ответственность?", a: [["Моя", 3], ["Общая", 3], ["Скорее чужая", "other"]] },
      { q: "Можно ли сейчас что-то сделать: извиниться, исправить, возместить?", a: [["Да", "fix"], ["Отчасти", "fix"], ["Нет, уже нельзя", "past"]] }
    ];
    const T = {
      fix: { a: 0, title: "Можно исправить", text: "Похоже, эта вина по делу: она указывает на поступок, за который ты отвечаешь, и что-то ещё можно сделать. Это хорошая новость — значит, есть выход.", task: "Какой один шаг можно сделать?", opts: ["Извиниться", "Исправить то, что можно", "Спросить, чем помочь"], ph: "Мой шаг…" },
      other: { a: 90, title: "Чужая ноша", text: "Похоже, ты несёшь то, что не полностью зависело от тебя. Брать на себя чужую ответственность — частая ловушка у заботливых людей.", task: "Допиши фразу — так ноша возвращается на своё место:", ph: "Это не только моя ответственность, потому что…" },
      shame: { a: 180, title: "Стыд за себя", text: "Похоже, дело не в конкретном поступке, а в ощущении «со мной что-то не так». Это уже не вина, а стыд. Исправить его поступком нельзя — ему нужна поддержка, а не наказание." },
      past: { a: 270, title: "Уже не изменить", text: "Похоже, ответственность правда была, но исправить уже ничего нельзя. Так бывает. Вина может стать опытом, а не бесконечным наказанием.", task: "Что ты возьмёшь с собой на будущее?", ph: "В следующий раз я…" }
    };
    const start = () => {
      practiceCheckpoint("compass:start", () => start());
      clearTimeout(timer);
      const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Что случилось?</h2>
          <p class="sh-lead">Опиши ситуацию парой слов. Это необязательно — можно просто держать её в голове.</p>
          <label class="sr-only" for="guiltField">Ситуация</label>
          <textarea class="field" id="guiltField" rows="3"></textarea>
          <p class="privacy">Текст остаётся только на этом устройстве.</p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next>К вопросам</button></div>`);
      const f = $("#guiltField", s);
      f.value = situation;
      $("[data-next]", s).addEventListener("click", () => {
        situation = f.value.trim();
        ask(0, []);
      });
    };
    const ask = (k, path) => {
      clearTimeout(timer);
      setProgress((k + 1) / (Q.length + 1));
      const it = Q[k];
      practiceCheckpoint("compass:ask:" + k, () => ask(k, path));
      const s = screen(host, `
          <p class="q-period"><span>Вопрос ${k + 1}</span></p>
          <h2 class="q-text" style="min-height:0" data-focus>${esc(it.q)}</h2>
          <div class="opts opts-quiz">${it.a.map((o, j) => `<button class="opt" type="button" data-a="${j}"><span class="opt-key" aria-hidden="true">${j + 1}</span>${esc(o[0])}</button>`).join("")}</div>
          <div class="q-nav"><button class="link-btn" type="button" data-prev>Назад</button></div>`);
      $$("[data-a]", s).forEach((b) => b.addEventListener("click", () => {
        b.classList.add("sel");
        const go2 = it.a[+b.dataset.a][1];
        clearTimeout(timer);
        timer = setTimeout(() => typeof go2 === "number" ? ask(go2, [...path, k]) : result(go2, k, path), 260);
      }));
      $("[data-prev]", s).addEventListener("click", () => path.length ? ask(path[path.length - 1], path.slice(0, -1)) : start());
    };
    const result = (key, k, path) => {
      practiceCheckpoint("compass:result:" + key, () => result(key, k, path));
      setProgress(1);
      const r = T[key];
      const s = screen(host, `
          <div class="compass" aria-hidden="true">
            <svg viewBox="-30 0 260 200">
              <circle cx="100" cy="100" r="78" class="c-ring"/>
              <circle cx="100" cy="100" r="60" class="c-ring c-ring-in"/>
              ${[0, 90, 180, 270].map((d) => `<path class="c-tick${d === r.a ? " on" : ""}" d="M100 18v10" transform="rotate(${d} 100 100)"/>`).join("")}
              <text x="100" y="12" class="c-lab${r.a === 0 ? " on" : ""}">исправить</text>
              <text x="188" y="104" class="c-lab start${r.a === 90 ? " on" : ""}">чужое</text>
              <text x="100" y="198" class="c-lab${r.a === 180 ? " on" : ""}">стыд</text>
              <text x="12" y="104" class="c-lab end${r.a === 270 ? " on" : ""}">прошлое</text>
              <g class="c-needle" style="--a:${r.a}deg"><path d="M100 36l9 64-9 64-9-64z"/><path class="c-north" d="M100 36l9 64h-18z"/></g>
              <circle cx="100" cy="100" r="5" class="c-pin"/>
            </svg>
          </div>
          <h2 class="sh-h" data-focus>${esc(r.title)}</h2>
          ${situation ? `<p class="sit-line">${esc(situation)}</p>` : ""}
          <p class="sh-lead">${esc(r.text)}</p>
          ${r.task ? `<h3 class="mini-h">${esc(r.task)}</h3>
            ${r.opts ? `<div class="hint-chips">${r.opts.map((o, i) => `<button class="hint-chip" type="button" data-o="${i}">${esc(o)}</button>`).join("")}</div>` : ""}
            <label class="sr-only" for="stepField">${esc(r.task)}</label>
            <textarea class="field" id="stepField" rows="3" placeholder="${esc(r.ph)}"></textarea>
            <p class="privacy">Текст остаётся только на этом устройстве.</p>` : ""}
          <div class="sh-actions">
            ${key === "shame" ? '<button class="btn btn-primary btn-wide" type="button" data-voice>Перейти к «Голосу поддержки»</button>' : ""}
            <button class="btn ${key === "shame" ? "btn-ghost" : "btn-primary"} btn-wide" type="button" data-done>Готово</button>
            <button class="link-btn" type="button" data-again>Пройти заново</button>
          </div>`);
      shell.stepBack = () => ask(k, path);
      requestAnimationFrame(() => requestAnimationFrame(() => $(".compass", s).classList.add("set")));
      if (Snd.on) AudioKit.chime(440, { delay: 0.9, gain: 0.07 });
      const f = $("#stepField", s);
      if (f && r.ph.endsWith("…") && !r.opts) {
        f.value = r.ph.slice(0, -1) + " ";
        f.placeholder = "";
      }
      $$("[data-o]", s).forEach((b) => b.addEventListener("click", () => {
        f.value = r.opts[+b.dataset.o];
        tapFocus(f);
      }));
      const v = $("[data-voice]", s);
      if (v) v.addEventListener("click", () => practiceEnv.open("voice"));
      $("[data-done]", s).addEventListener("click", done);
      $("[data-again]", s).addEventListener("click", () => ask(0, []));
    };
    start();
    return () => clearTimeout(timer);
  }

  // app/practice/screens.js
  function rateBeforeScreen(host, rating, begin) {
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>${RATE_Q("сейчас")}</h2>
          <p class="sh-lead">Если отметишь, после практики покажу разницу. Можно начать и без оценки, она нигде не сохраняется.</p>
          ${sliderHTML(RATE_Q("сейчас"), rating.before)}
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-begin>Начать</button>
          </div>`);
    bindSlider(s, (v) => {
      rating.before = v;
    });
    $("[data-begin]", s).addEventListener("click", () => {
      begin();
    });
  }
  function shufSetupScreen(host, setRun, begin) {
    let c = shufCfg(), prev = null;
    const stopPrev = () => {
      if (prev) {
        const a = prev;
        prev = null;
        a.stop();
      }
    };
    const playPrev = () => {
      stopPrev();
      if (c.snd !== "off" && AudioKit.ensure()) prev = AudioKit[c.snd](c.vol);
    };
    const fieldset = (key, legend, list, cols) => `<fieldset><legend>${legend}</legend><div class="charge-choices shuf-cols-${cols}">${list.map(([v, n]) => `<button type="button" data-shuf="${key}" data-v="${v}" aria-pressed="${String(c[key]) === String(v)}">${n}</button>`).join("")}</div></fieldset>`;
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Настрой практику</h2>
          <p class="sh-lead">Выбор запомнится на этом устройстве.</p>
          <div class="shuf-settings">
            ${fieldset("min", "Длительность", SHUF_MIN.map((m) => [m, `${m} мин`]), 3)}
            ${fieldset("pace", "Темп", SHUF_PACE, 3)}
            ${fieldset("theme", "Слова", SHUFFLE_THEMES, 2)}
            ${fieldset("snd", "Звук", SHUF_SND, 3)}
            <div class="shuf-vol" data-vol-box${c.snd === "off" ? " hidden" : ""}>
              <label class="pop-label cocoon-label" for="shufVol"><span>Громкость</span><b data-vol-out>${Math.round(c.vol * 100)}%</b></label>
              <input class="cocoon-vol" id="shufVol" type="range" min="5" max="100" step="5" value="${Math.round(c.vol * 100)}" aria-valuetext="${Math.round(c.vol * 100)}%">
            </div>
          </div>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-begin>Начать</button></div>`);
    const hide = () => {
      if (document.hidden) stopPrev();
    };
    document.addEventListener("visibilitychange", hide);
    setRun(() => {
      document.removeEventListener("visibilitychange", hide);
      stopPrev();
    });
    const volEl = $("#shufVol", s), volOut = $("[data-vol-out]", s), volBox = $("[data-vol-box]", s);
    $$("[data-shuf]", s).forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.shuf;
      shufSet({ [k]: k === "min" || k === "pace" ? +b.dataset.v : b.dataset.v, vol: c.vol });
      c = shufCfg();
      $$(`[data-shuf="${k}"]`, s).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (k === "snd") {
        volBox.hidden = c.snd === "off";
        playPrev();
      }
    }));
    volEl.addEventListener("input", () => {
      const v = Math.round(+volEl.value) / 100;
      c.vol = v;
      volOut.textContent = `${Math.round(v * 100)}%`;
      volEl.setAttribute("aria-valuetext", volOut.textContent);
      if (prev) prev.setVolume(v);
    });
    volEl.addEventListener("change", () => shufSet({ vol: c.vol }));
    $("[data-begin]", s).addEventListener("click", () => {
      shufSet({ vol: c.vol });
      stopPrev();
      begin();
    });
  }
  function shufDoneScreen(host, { fav, extend, other, addFav, close }) {
    nightOn();
    const s = screen(host, `
          <div class="cover-card shuf-end">
            <div class="shuf-cat" aria-hidden="true">${HEAD_ICON.cat.replace('class="bp-ch bp-cat"', 'class="bp-ch bp-cat sleepy"')}</div>
            <h2 class="sh-h" data-focus>Спокойной ночи</h2>
            <p class="sh-lead">Если ещё не спишь — это нормально. Можно просто полежать с закрытыми глазами.</p>
            <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-extend>Ещё 5 минут</button></div>
            <p class="shuf-tip">Если не спится уже давно, можно ненадолго встать: посидеть при тусклом свете, выпить воды и вернуться, когда придёт сонливость.</p>
            <h3 class="shuf-more-h">Другое перед сном</h3>
            <div class="shuf-more"><button class="btn btn-ghost" type="button" data-other="heavy">Тяжесть и тепло</button><button class="btn btn-ghost" type="button" data-other="cocoon">Звуковой кокон</button></div>
            <div class="shuf-links"><button class="link-btn" type="button" data-fav>${fav ? "Уже в избранном" : "В избранное"}</button><button class="link-btn" type="button" data-close>Закрыть</button></div>
          </div>`);
    $("[data-extend]", s).addEventListener("click", extend);
    $$("[data-other]", s).forEach((b) => b.addEventListener("click", () => other(b.dataset.other)));
    const fb = $("[data-fav]", s);
    fb.addEventListener("click", () => addFav(fb));
    if (fav) fb.disabled = true;
    $("[data-close]", s).addEventListener("click", close);
    return s;
  }

  // pages/back.js
  var layers = [];
  var after = [];
  var skip = 0;
  function pushBack(name, close) {
    layers.push({ name, close });
    try {
      history.pushState({ vdohPage: name, vdohDepth: (+history.state?.vdohDepth || 1) + 1 }, "", location.href);
    } catch (e) {
    }
  }
  function collapseHistory() {
    const state = history.state, depth = +state?.vdohDepth || 0;
    if (depth > 1) {
      history.go(1 - depth);
      return true;
    }
    if (state?.vdohEntry || state?.vdohPage) history.replaceState(null, "", location.href);
    return false;
  }
  function dropBack(name, then) {
    const i = layers.map((l) => l.name).lastIndexOf(name);
    if (i < 0) {
      if (then) then();
      return;
    }
    layers.splice(i, 1);
    skip++;
    if (then) after.push(then);
    history.back();
  }
  addEventListener("popstate", () => {
    if (skip) {
      skip--;
      if (!skip) after.splice(0).forEach((f) => f());
      return;
    }
    const top = layers.pop();
    if (top) top.close();
  });

  // pages/practice-lists.js
  var KEYS = { fav: "vdoh-fav", hidden: "vdoh-hidden" };
  var read = (key) => {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(value)) throw new Error("invalid list");
    return value.filter((x) => typeof x === "string");
  };
  function practiceLists(id, onChange, onError) {
    const state = { fav: false, hidden: false, ok: false };
    const sync = () => {
      try {
        state.fav = read(KEYS.fav).includes(id);
        state.hidden = read(KEYS.hidden).includes(id);
        state.ok = true;
      } catch (err) {
        state.ok = false;
      }
      onChange(state);
    };
    const set = (name, add, done) => {
      const key = KEYS[name];
      const commit = () => {
        try {
          const values = read(key), raw = JSON.stringify(add ? [...values.filter((x) => x !== id), id] : values.filter((x) => x !== id));
          localStorage.setItem(key, raw);
          if (localStorage.getItem(key) !== raw) throw Error();
          sync();
          if (done) done();
        } catch (err) {
          sync();
          onError();
        }
      };
      if (navigator.locks?.request) return navigator.locks.request(`vdoh-list:${key}`, commit).catch(onError);
      commit();
    };
    addEventListener("storage", sync);
    return { state, sync, set, toggle: (name, done) => set(name, !state[name], done) };
  }

  // pages/run-page.js
  function runPage(RUNNERS, opts = {}) {
    const card = $("[data-practice]"), main = card.closest("main"), stage = $("#sheet");
    const p = { ...opts.base?.(card.dataset.practice) || {}, id: card.dataset.practice, title: card.dataset.title, ...JSON.parse(card.dataset.run) };
    const start = $("[data-launch]", card), fav = $("[data-static-fav]", card), hide = $("[data-static-hide]", card);
    const share = $("[data-static-share]", card), status = $("[data-static-status]", card);
    const glyph = $(".cover-hero .glyph", main).outerHTML;
    const intro = [...main.children].filter((el) => !el.matches("#sheet, svg"));
    const rating = { before: null, after: null };
    let stopRun = null, doneExtra = null;
    trail.entry = Date.now();
    const collapsing = collapseHistory();
    shell.scroller = {
      get scrollHeight() {
        return document.documentElement.scrollHeight;
      },
      set scrollTop(top) {
        window.scrollTo({ top, behavior: "instant" });
      },
      scrollTo: (options) => window.scrollTo(options)
    };
    const setRun = (fn) => {
      if (stopRun) {
        const f = stopRun;
        stopRun = null;
        f();
      }
      stopRun = fn || null;
    };
    const view = (name) => {
      if (name) stage.dataset.view = name;
      else delete stage.dataset.view;
    };
    const HIDDEN_HTML = 'Больше ты не увидишь эту практику в подборках. Вернуть её можно в разделе <a href="/moe/data/">Моё → Управление данными</a>, в списке «Скрытые практики».';
    const message = (text, html) => {
      if (!stage.hidden) {
        toast(text);
        return;
      }
      status.hidden = false;
      if (html) status.innerHTML = html;
      else status.textContent = text;
    };
    const SAVE_ERROR = "Не удалось сохранить изменение. Попробуй ещё раз.";
    const lists = practiceLists(p.id, (state) => {
      fav.setAttribute("aria-pressed", String(state.fav));
      fav.setAttribute("aria-label", state.fav ? "Убрать из избранного" : "Добавить в избранное");
      hide.textContent = state.hidden ? "Предлагать снова" : "Не предлагать эту практику";
      fav.disabled = hide.disabled = !state.ok;
      const again = $("[data-fav]", sheetBody);
      if (again) {
        again.textContent = state.fav ? "Уже в избранном" : "В избранное";
        again.disabled = state.fav;
      }
    }, () => message(SAVE_ERROR));
    fav.addEventListener("click", () => lists.toggle("fav"));
    hide.addEventListener("click", () => lists.toggle("hidden", () => lists.state.hidden ? message("", HIDDEN_HTML) : message("Снова будем предлагать эту практику.")));
    share.disabled = false;
    share.addEventListener("click", async () => {
      const url = $('link[rel="canonical"]').href;
      if (navigator.share) {
        try {
          await navigator.share({ title: "Вдох", text: `${p.title} — практика на «Вдохе».`, url });
        } catch (err) {
        }
        return;
      }
      try {
        await navigator.clipboard.writeText(url);
        message("Ссылка скопирована. Её можно вставить в любой мессенджер.");
      } catch (err) {
        message("Скопируй ссылку из адресной строки: " + url);
      }
    });
    lists.sync();
    const settings = $("[data-static-settings]", card);
    const soundBtns = settings ? $$("[data-ex-sound]", settings) : [];
    const syncChoice = (on) => soundBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.exSound === (on ? "1" : "0"))));
    if (settings) {
      const modeBtns = $$("[data-mode]", settings), note = $("[data-mode-note]", settings);
      if (p.modes) p.mode = modeBtns.find((b) => b.getAttribute("aria-pressed") === "true")?.dataset.mode || "full";
      modeBtns.forEach((b) => {
        b.disabled = false;
        b.addEventListener("click", () => {
          p.mode = b.dataset.mode;
          modeBtns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          if (note) note.textContent = b.dataset.note || "";
        });
      });
      soundBtns.forEach((b) => {
        b.disabled = false;
        b.addEventListener("click", () => Snd.set(b.dataset.exSound === "1"));
      });
      syncChoice(Snd.on);
    }
    const label = start.textContent;
    function syncIntro() {
      if (soundBtns.length) {
        Snd.listener = syncChoice;
        syncChoice(Snd.on);
      }
      $$("[data-intro-extra]", main).forEach((el) => el.remove());
      start.textContent = label;
      const make = INTRO_EXTRA[p.id + "_"] || INTRO_EXTRA[p.type];
      let extra = null;
      try {
        extra = make ? make(p) : null;
      } catch (err) {
      }
      if (!extra) return;
      const place = (html, at, where) => {
        if (!html || !at) return;
        const box = document.createElement("template");
        box.innerHTML = html;
        [...box.content.children].forEach((el) => {
          el.setAttribute("data-intro-extra", "");
          at.insertAdjacentElement(where, el);
        });
      };
      place(extra.top, $(".cover-go", card), "beforebegin");
      place(extra.html, $(".acc", card), "afterend");
      try {
        extra.bind(main, syncIntro);
      } catch (err) {
      }
    }
    syncIntro();
    function stop() {
      setRun(null);
      stage.classList.remove("night");
      resetShell();
      sheetBody.innerHTML = "";
    }
    function toIntro() {
      stop();
      view(null);
      stage.hidden = true;
      intro.forEach((el) => {
        el.hidden = false;
      });
      syncIntro();
      window.scrollTo({ top: 0, behavior: "instant" });
      start.focus({ preventScroll: true });
    }
    const leave = () => history.go(-Math.max(1, (history.state?.vdohDepth || trail.depth) - 1));
    function enter() {
      intro.forEach((el) => {
        el.hidden = true;
      });
      stage.hidden = false;
      shell.nav = nav;
      shell.back = leave;
      shell.exit = leave;
      nav.entry = history.state?.vdohEntry;
    }
    const mark = (key) => {
      if (sheetBack) sheetBack.hidden = false;
      syncPracticeName(p, key);
      view(key === "done" ? "done" : "run");
    };
    const awakeNow = () => {
      if (p.awake) Wake.on();
    };
    const launch = (resume, seconds) => {
      setProgress(0);
      doneExtra = null;
      nav.starting = true;
      try {
        setRun(RUNNERS[p.type](seconds ? { ...p, seconds } : p, sheetBody, done, resume, { screen }));
      } finally {
        nav.starting = false;
      }
      awakeNow();
    };
    const rateBefore = () => rateBeforeScreen(sheetBody, rating, () => {
      if (Snd.on) AudioKit.ensure();
      launch();
    });
    const shufSetup = () => shufSetupScreen(sheetBody, setRun, () => run(true));
    const moreShuf = () => {
      practiceCheckpoint("run", moreShuf);
      mark("run");
      launch(false, 300);
    };
    function run(resume) {
      const setup = p.type === "shuffle" && !resume;
      practiceCheckpoint(setup ? "setup" : "run", setup ? shufSetup : () => run(resume));
      mark("run");
      if (setup) shufSetup();
      else if (RATED.has(p.id) && !resume) rateBefore();
      else launch(resume);
    }
    function shufDone() {
      shufDoneScreen(sheetBody, {
        fav: lists.state.fav,
        extend: moreShuf,
        close: leave,
        other: (id) => {
          if (p.others?.[id]) location.assign(p.others[id]);
        },
        addFav: (fb) => lists.set("fav", true, () => {
          fb.textContent = "Уже в избранном";
          fb.disabled = true;
        })
      });
    }
    function done(arg) {
      if (arg && typeof arg.html === "string" && typeof arg.bind === "function") doneExtra = arg;
      practiceCheckpoint("done", done);
      mark("done");
      setRun(null);
      Wake.off();
      Snd.listener = null;
      setProgress(1);
      if (p.ex) setPracticeCount(`${p.runLength} / ${p.runLength}`);
      if (p.type === "shuffle") {
        shufDone();
        return;
      }
      if (p.type === "cocoon" || p.nightSteps) stage.classList.add("night");
      if (Snd.on && p.type !== "cocoon") [392, 523.25, 659.25].forEach((f, k) => AudioKit.chime(f, { delay: k * 0.22, gain: 0.09 }));
      const s = screen(sheetBody, doneHTML(p, {
        cover: opts.cover?.(p) ?? doneCover(p.title, glyph),
        top: opts.top?.(p) || "",
        home: p.ex,
        lead: doneExtra?.lead,
        extra: doneExtra ? doneExtra.html : "",
        rating: rating.before === null ? "" : `<div class="rate-after" data-after>
                <h3 class="mini-h">${RATE_Q("теперь")}</h3>
                ${sliderHTML(RATE_Q("теперь"), rating.after)}
                ${ratingHTML()}
                <button class="btn btn-ghost btn-wide" type="button" data-skip-after>Пропустить оценку</button>
              </div>`,
        fav: lists.state.fav
      }));
      const home = $("[data-home]", s);
      if (home) home.addEventListener("click", () => location.assign("/"));
      if (doneExtra) {
        try {
          doneExtra.bind(s);
        } catch (err) {
        }
      }
      $("[data-again]", s).addEventListener("click", () => {
        rating.before = rating.after = null;
        shell.privacy = null;
        run();
      });
      bindFelt(s);
      const afterBox = $("[data-after]", s);
      if (afterBox) {
        let diffTimer = null;
        const res = ratingView($("[data-result]", s));
        res.set(rating.before, rating.after, false);
        bindSlider(afterBox, (v) => {
          rating.after = v;
          clearTimeout(diffTimer);
          diffTimer = setTimeout(() => res.set(rating.before, rating.after, true), 500);
        });
        $("[data-skip-after]", s).addEventListener("click", () => {
          clearTimeout(diffTimer);
          rating.after = null;
          afterBox.remove();
          $("[data-again]", s).focus();
        });
      }
      const again = $("[data-fav]", s);
      again.disabled = lists.state.fav;
      again.addEventListener("click", () => lists.set("fav", true));
    }
    const nav = {
      entry: null,
      starting: false,
      run,
      cleanup: () => stopRun,
      restore(saved) {
        setRun(null);
        Snd.listener = null;
        stage.classList.remove("night");
        enter();
        mark(saved.key);
        stopRun = saved.cleanup || null;
        saved.render();
        restorePracticeDraft(saved);
        if (saved.key !== "done") awakeNow();
        if (!stage.contains(document.activeElement)) sheetBody.focus({ preventScroll: true });
      }
    };
    popLayer.push = (close) => pushBack("pop", close);
    popLayer.drop = (then) => dropBack("pop", then);
    addEventListener("popstate", () => {
      const state = history.state;
      if (state?.vdohPage) return;
      const id = state?.vdohEntry;
      if (id && !stage.hidden && shell.nav?.entry === id) return;
      const saved = id && sheetViews.get(id);
      if (!saved?.restore) {
        if (!stage.hidden) toIntro();
        return;
      }
      trail.restoring = true;
      try {
        saved.restore();
      } finally {
        trail.restoring = false;
      }
    });
    const begin = () => {
      if (Snd.on) AudioKit.ensure();
      history.pushState({ vdoh: "sheet", vdohEntry: ++trail.entry, vdohDepth: 2 }, "", location.href);
      rating.before = rating.after = null;
      shell.privacy = null;
      enter();
      window.scrollTo({ top: 0, behavior: "instant" });
      run();
    };
    start.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      begin();
    });
    if (!collapsing && opts.autostart?.(p)) begin();
  }

  // pages/store-page.js
  var links = JSON.parse($("[data-practice]").dataset.run).links || {};
  var go = (path) => location.assign(path);
  Object.assign(practiceEnv, {
    open: (id) => {
      if (links[id]) go(links[id].href);
    },
    next(list) {
      const hidden = jget("vdoh-hidden", []);
      const recs = list.filter(([id]) => links[id] && !hidden.includes(id)).map(([id, why]) => ({ ...links[id], why }));
      return {
        html: recs.length ? `<h3 class="rec-h">Что может помочь дальше</h3>${recItemsHTML(recs)}` : "",
        bind() {
        }
      };
    }
  });
  for (const b of MINE_BLOCKS) if (mineKey[b.key]) INTRO_EXTRA[b.key] = () => rawList(mineKey[b.key]).length ? savedIntro(b, go) : null;
  runPage({ voice, dump, bodymap, needs, compass });
})();
