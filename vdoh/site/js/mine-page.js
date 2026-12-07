(() => {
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

  // pages/mine-data.js
  try {
    const list = JSON.parse(document.getElementById("minePage")?.dataset.practices || "{}");
    for (const [id, [slug, title]] of Object.entries(list)) if (!Object.hasOwn(byId, id) && typeof slug === "string" && typeof title === "string") byId[id] = { id, slug, title };
  } catch (e) {
  }

  // app/core/dom.js
  var $ = (s, r = document) => r.querySelector(s);
  var $$ = (s, r = document) => [...r.querySelectorAll(s)];
  var root = document.documentElement;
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
  var IGNORED_KEYS = ["vdoh-worries", "vdoh-good", "vdoh-plan", "vdoh-contacts", "vdoh-focus-run", "vdoh-plants", "vdoh-install-seen", "vdoh-offline"];
  var RETIRED_IDS = ["contact", "stopframe", "temp", "opposite", "safe", "good3", "pleasant"];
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
  var safe = (f, d) => {
    try {
      return f();
    } catch (e) {
      return d;
    }
  };
  var BROKEN = '<p class="sh-note">Эту запись не получилось прочитать — возможно, файл был повреждён. Её можно стереть в «Моём» или загрузить файл заново.</p>';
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
  var esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var plural = (n, f) => {
    const a = n % 10, b = n % 100;
    return f[b > 10 && b < 20 ? 2 : a === 1 ? 0 : a >= 2 && a <= 4 ? 1 : 2];
  };

  // app/core/popup.js
  var pop = $("#pop");
  var popScrim = $("#popScrim");
  var popLayer = { push() {
  }, drop(then) {
    if (then) then();
  } };
  var popOnClose = null;
  var popHideTimer = null;
  var CLOSE_ICO = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function openPop(title, html, bind, onClose, full = false) {
    clearTimeout(popHideTimer);
    const was = !pop.hidden && pop.classList.contains("open");
    pop.innerHTML = `<div class="pop-grip" aria-hidden="true"></div><div class="pop-head"><h2 id="popTitle">${esc(title)}</h2>
      <button class="icon-btn sm" type="button" data-pop-close aria-label="Закрыть">${CLOSE_ICO}</button></div>${html}`;
    popOnClose = onClose || null;
    pop.classList.toggle("full", !!full);
    pop.classList.remove("picker");
    if (!was) {
      popLayer.push(() => closePop(true));
      pop.hidden = false;
      popScrim.hidden = false;
      root.classList.add("lock");
      requestAnimationFrame(() => requestAnimationFrame(() => {
        pop.classList.add("open");
        popScrim.classList.add("open");
      }));
    }
    $("[data-pop-close]", pop).addEventListener("click", () => closePop());
    if (bind) bind(pop);
    setTimeout(() => {
      const f = $("[data-pop-close]", pop);
      if (f) f.focus({ preventScroll: true });
    }, 60);
  }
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
  function askConfirm(text, ok, safe2 = false) {
    if (confirmOpen) return Promise.resolve(false);
    return new Promise((resolve) => {
      const focus = document.activeElement, box = document.createElement("div");
      box.className = "confirm";
      box.innerHTML = `<section role="alertdialog" aria-modal="true" aria-labelledby="confirmText"><p id="confirmText"${text.length > 60 ? ' class="long"' : ""}>${esc(text)}</p><button class="btn ${safe2 ? "btn-primary" : "btn-ink"} btn-wide" type="button" data-confirm-ok>${esc(ok)}</button><button class="btn btn-ghost btn-wide" type="button" data-confirm-no>Отмена</button></section>`;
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

  // app/catalog/id-list.js
  function idList(key, io) {
    let list = io.load();
    if (!Array.isArray(list)) list = [];
    list = list.filter((id) => Object.hasOwn(byId, id));
    const subs = [];
    const read = () => {
      const raw = localStorage.getItem(key), values = raw === null ? [] : JSON.parse(raw);
      if (!Array.isArray(values) || values.some((id) => typeof id !== "string")) throw Error();
      return values.filter((id) => Object.hasOwn(byId, id));
    };
    const notify = () => subs.forEach((f) => f());
    addEventListener("storage", (e) => {
      if (e.key !== null && e.key !== key) return;
      try {
        list = read();
        notify();
      } catch (error) {
        toast("Не удалось прочитать список. Прежние данные оставлены.");
      }
    });
    const set = (id, add) => {
      if (!Object.hasOwn(byId, id)) return false;
      const commit = () => {
        let current;
        try {
          current = read();
        } catch (error) {
          toast("Не удалось прочитать список. Прежние данные оставлены.");
          return false;
        }
        const next = add ? [id, ...current.filter((x) => x !== id)] : current.filter((x) => x !== id);
        if (!io.save(next)) return false;
        list = next;
        notify();
        return true;
      };
      if (navigator.locks?.request) return navigator.locks.request(`vdoh-list:${key}`, commit).catch(() => {
        toast("Не удалось сохранить изменение. Попробуй ещё раз.");
        return false;
      });
      return commit();
    };
    return {
      has: (id) => list.includes(id) || key === "vdoh-hidden" && !!byId[id]?.draft,
      get list() {
        return list.slice();
      },
      set,
      toggle(id) {
        return set(id, !list.includes(id));
      },
      on(f) {
        subs.push(f);
      }
    };
  }
  function afterListChange(result, done) {
    if (result?.then) result.then((ok) => {
      if (ok) done();
    });
    else if (result) done();
  }

  // app/mine/state.js
  var mine = { page: document.getElementById("minePage"), path: "/moe/", editor: null, seq: Date.now(), shown: null };
  var mineViews = /* @__PURE__ */ new Map();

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

  // data/catalog.js
  var FEEL = [
    ["anxiety", "Тревога", "тревога"],
    ["thoughts", "Мысли по кругу", "мысли по кругу"],
    ["tension", "Напряжение в теле", "напряжение"],
    ["tired", "Нет сил", "нет сил"],
    ["sleep", "Не могу уснуть", "бессонница"],
    ["anger", "Злость", "злость"],
    ["overload", "Слишком много всего", "перегруз"],
    ["focus", "Трудно сосредоточиться", "рассеянность"],
    ["procrast", "Откладываю дела", "откладываю"],
    ["selfcrit", "Ругаю себя", "самокритика"],
    ["guilt", "Виновато или стыдно", "вина, стыд"],
    ["hurt", "Обидно", "обида"],
    ["sad", "Грустно, тяжело", "грусть"],
    ["lonely", "Одиноко", "одиночество"],
    ["fog", "Как в тумане", "туман"],
    ["unclear", "Не понимаю", "непонятно, что со мной"],
    ["impulse", "Импульсивность", "импульсивность"]
  ];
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

  // app/catalog/cards.js
  var glyphSVG = (inner, vb = "0 0 56 56", cls = "glyph") => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${inner}</svg>`;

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

  // app/runners/shared-tasks.js
  var TS = {
    max: 15,
    key: "vdoh-orders",
    imp: [["h", "Очень важное", 4], ["m", "Важное", 2], ["l", "Не важное", 0]],
    hot: [["y", "Срочно"], ["n", "Не срочно"]],
    urgency: [["t", "Сегодня", 0], ["s", "1–2 дня", 2], ["w", "3–5 дней", 5], ["f", "2 недели", 14], ["n", "Без срока", 9999]],
    time: [["30", "30 мин", 30], ["60", "1 ч", 60], ["120", "2 ч", 120], ["240", "полдня", 240], ["480", "день", 480], ["1440", "несколько дней", 1440], ["?", "не знаю", null]],
    quad: [
      ["Сделать сейчас", "важно и срочно"],
      ["Быстро закрыть", "срочно, но не важно"],
      ["Запланировать", "важно, но не горит"],
      ["Можно не делать", "не важно и не срочно"]
    ]
  };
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
  var dumpHas = (list, v) => list.some(([id]) => id === v);
  var dumpLabel = (list, v) => (list.find(([id]) => id === v) || [])[1] || "";
  var dumpMeta = (x) => [dumpLabel(DUMP.u, x.u), `важность: ${dumpLabel(DUMP.i, x.i).toLowerCase()}`, x.a === "unknown" ? "нужно выяснить" : ""].filter(Boolean).join(" · ");
  var dumpItem = (x, extra = "") => `<li class="ts-item"><span class="ts-num" aria-hidden="true">${x.n + 1}</span><div><p class="ts-title"><span class="sr-only">№${x.n + 1}. </span>${esc(x.t)}</p>${x.q !== "out" ? `<p class="saved-date">${esc(dumpMeta(x))}</p>` : ""}${x.s ? `<p class="dm-step"><b>${x.a === "unknown" ? "Выяснить" : "Первый шаг"}:</b> ${esc(x.s)}</p>` : ""}${extra}</div></li>`;
  var dumpPlate = (k, name, list, extra = "") => `<div class="pl pl-${k}"><div class="pl-h"><h3>${name}</h3><span class="pl-n">${list.length}</span></div><ul>${list.map((x) => `<li${x.first ? ' class="is-first"' : ""}><i aria-hidden="true"></i><span>${esc(x.t)}${x.first ? '<span class="sr-only"> — начать с этого</span>' : ""}</span></li>`).join("")}</ul>${extra}</div>`;
  var tsFind = (list, k) => list.find((x) => x[0] === k);
  var tsImportant = (it) => it.imp === "h" || it.imp === "m";
  var tsMigrate = (v) => {
    if (isObj(v) && Array.isArray(v.items)) v.items.forEach((x) => {
      if (isObj(x) && x.imp === void 0 && Array.isArray(x.im)) {
        x.imp = !x.im.length ? null : x.im.includes("c") ? "h" : x.im.some((k) => ["t", "b", "x"].includes(k)) ? "m" : "l";
        x.hot = x.imp === "l" && x.u ? (tsFind(TS.urgency, x.u) || [0, 0, 9999])[2] <= 5 : null;
        delete x.im;
        delete x.imo;
      }
    });
    return v;
  };
  var tsDraftValid = (v) => isObj(v) && Array.isArray(v.items) && v.items.length >= 1 && v.items.length <= TS.max && ["list", "item", "deps", "result", "matrix"].includes(v.stage) && Number.isInteger(v.k) && v.k >= 0 && v.k < TS.max && v.items.every((x) => isObj(x) && typeof x.t === "string" && x.t.length <= 300 && (x.imp === null || typeof x.imp === "string" && !!tsFind(TS.imp, x.imp)) && (x.u === null || typeof x.u === "string" && !!tsFind(TS.urgency, x.u)) && (x.hot === null || typeof x.hot === "boolean") && (x.tm === null || typeof x.tm === "string" && !!tsFind(TS.time, x.tm)) && typeof x.st === "string" && x.st.length <= 2e3 && Array.isArray(x.dep) && x.dep.every((n) => Number.isInteger(n) && n >= 0 && n < v.items.length));
  function tsMeta(x) {
    const it = x.it;
    return (tsImportant(it) ? [tsFind(TS.imp, it.imp)[1], tsFind(TS.urgency, it.u)[1], tsFind(TS.time, it.tm)[1]] : ["Не важное", it.hot ? "срочно" : "не срочно"]).join(" · ");
  }
  var tsSteps = (it) => tsImportant(it) ? it.st.split("\n").map((s) => s.trim()).filter(Boolean) : [];
  var tsFromRecord = (r, i) => ({ pos: i + 1, q: r.q, later: r.q === 3, it: { t: r.t, imp: r.imp, u: r.u ?? null, hot: r.hot ?? null, tm: r.tm ?? null, st: (r.s || []).join("\n") } });
  var tsCard = (x) => {
    const steps = tsSteps(x.it);
    return `<li class="ts-card"><div class="ts-head"><span class="ts-num" aria-hidden="true">${x.pos}</span><div><p class="ts-title"><span class="sr-only">№${x.pos}. </span>${esc(x.it.t)}</p><p class="saved-date">${esc(tsMeta(x))}</p></div></div>${steps.length ? `<div class="ts-steps"><p class="sr-only">Шаги</p><ol>${steps.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></div>` : ""}</li>`;
  };
  var tsCards = (list) => `<ol class="ts-list ts-cards">${list.map(tsCard).join("")}</ol>`;
  var tsMatrix = (order) => `<div class="mx" role="group" aria-label="Матрица важности и срочности">
    <span class="mx-ax mx-c1" aria-hidden="true">Срочно</span><span class="mx-ax mx-c2" aria-hidden="true">Не срочно</span>
    <span class="mx-ay mx-r1" aria-hidden="true">Важно</span><span class="mx-ay mx-r2" aria-hidden="true">Не важно</span>
    ${[0, 2, 1, 3].map((q) => {
    const rows = order.filter((x) => x.q === q);
    return `<section class="mx-q mx-q${q}"><h3>${TS.quad[q][0]}</h3><p class="mx-sub">${TS.quad[q][1]}</p>${rows.length ? `<ul>${rows.map((x) => `<li><b aria-hidden="true">${x.pos}</b><span><span class="sr-only">№${x.pos}. </span>${esc(x.it.t)}</span></li>`).join("")}</ul>` : '<p class="mx-empty">Нет задач</p>'}</section>`;
  }).join("")}
  </div>`;
  var GPS = {
    priorities: [["health", "Здоровье и самочувствие", "сон, силы, телесное и душевное самочувствие"], ["close", "Близкие и отношения", "семья, друзья, партнёр, общение"], ["work", "Работа и учёба", "задачи, карьера, учёба, результат"], ["money", "Финансы и устойчивость", "доход, накопления, долги, спокойствие за завтра"], ["rest", "Отдых и удовольствие", "отдых, радость, время для себя"], ["growth", "Развитие и творчество", "учиться, пробовать новое, творить"], ["autonomy", "Самостоятельность и границы", "решать за себя, говорить «нет», беречь свои границы"], ["contribution", "Вклад и помощь другим", "помогать, поддерживать, участвовать в общем деле"]],
    ratings: [["toward", "Приближает", "↗"], ["neutral", "Не меняет", "→"], ["away", "Отдаляет", "↘"], ["unknown", "Пока не понимаю", "?"]],
    decisions: [["act", "Выбираю это действие"], ["change", "Поищу другой вариант"], ["pause", "Возьму паузу"]],
    starts: ["Согласиться на ", "Написать ", "Отказаться от ", "Купить "],
    drivers: [["tired", "Усталость", "усталость"], ["anger", "Злость или обида", "злость или обида"], ["fear", "Страх или тревога", "страх или тревога"], ["rush", "Хочется поскорее закончить с этим", "желание поскорее закончить"], ["duty", "«Надо» или чувство долга", "«надо»"], ["calm", "Спокойно этого хочу"], ["unsure", "Не знаю"], ["own", "Свой вариант"]],
    heated: ["tired", "anger", "fear", "rush"],
    max: 3
  };

  // app/mine/dates.js
  var dayKey = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  var diaryDate = (k) => new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10), 12);
  var diaryValidDate = (k) => /^\d{4}-\d{2}-\d{2}$/.test(k || "") && dayKey(diaryDate(k)) === k;
  var diaryLabel = (k, full = false) => diaryDate(k).toLocaleDateString("ru-RU", { day: "numeric", month: "long", ...full ? { year: "numeric", weekday: "long" } : {} });
  var diaryWeekday = (k) => diaryDate(k).toLocaleDateString("ru-RU", { weekday: "long" });
  var diaryNumber = (v, min, max) => v !== null && v !== void 0 && v !== "" && typeof v !== "boolean" && Number.isFinite(+v) && +v >= min && +v <= max;
  var diaryURL = (k) => "/moe/diary/" + k + "/";
  var DIARY_SEED_KEY = "vdoh-diary-seed";

  // data/tests.js
  var FREQ4 = [["Почти не было", 0], ["Несколько дней", 1], ["Больше половины дней", 2], ["Почти каждый день", 3]];
  var FREQ5 = [["Никогда", 0], ["Редко", 1], ["Иногда", 2], ["Часто", 3], ["Очень часто", 4]];
  var WHO6 = [["Всё время", 5], ["Чаще всего", 4], ["Больше половины времени", 3], ["Меньше половины", 2], ["Изредка", 1], ["Ни разу", 0]];
  var CBI5 = [["Всегда", 100], ["Часто", 75], ["Иногда", 50], ["Редко", 25], ["Почти никогда", 0]];
  var levelBy = (levels, v) => levels.find((l) => v <= l.max) || levels[levels.length - 1];
  var TESTS = {
    depression: {
      slug: "depressiya",
      article: "kogda-pora-obratitsya",
      title: "Признаки депрессии",
      horizon: "две недели",
      blurb: "Восемь вопросов о последних двух неделях: интерес, силы, сон, аппетит, мысли о себе. Помогает понять, не пора ли к врачу.",
      meta: "8 вопросов, около 2 минут",
      source: "Основано на шкале PHQ-8 — сокращённой версии опросника PHQ-9.",
      hello: "Восемь утверждений о последних двух неделях. Отмечай, как часто было так. Это не диагноз — только повод присмотреться к себе.",
      scale: FREQ4,
      items: [
        { q: "Мало что радовало или вызывало интерес", rec: ["start"], why: "когда ничего не радует" },
        { q: "Было подавленно, тоскливо или безнадёжно", rec: ["voice"], why: "когда тоскливо и безнадёжно" },
        { q: "Сон сбился: долго не удавалось уснуть, частые пробуждения — или, наоборот, слишком много сна", rec: ["evening", "heavy"], why: "когда сбился сон" },
        { q: "Не хватало сил, усталость наваливалась быстро", rec: ["start", "shake"], why: "когда нет сил" },
        { q: "Аппетит изменился: есть почти не хотелось или, наоборот, хотелось постоянно", rec: ["needs", "start"], why: "когда сбился аппетит" },
        { q: "Появлялись мысли, что всё делается не так, что подводишь себя или близких", rec: ["voice"], why: "когда ругаешь себя" },
        { q: "Было трудно сосредоточиться — на работе, чтении, даже на фильме", rec: ["focus", "ground"], why: "когда трудно сосредоточиться" },
        { q: "Движения и речь стали заметно медленнее — или, наоборот, трудно было усидеть на месте", rec: ["exhale", "charge"], why: "когда тело то застывает, то не находит места" }
      ],
      levels: [
        {
          max: 4,
          title: "Признаков депрессии почти нет",
          text: "По ответам последние две недели обошлись без заметных признаков депрессии. Если что-то всё же беспокоит, практики помогут поддержать себя."
        },
        {
          max: 9,
          title: "Есть отдельные признаки",
          text: "Некоторые трудности есть, но пока они не складываются в выраженную картину. Стоит бережнее отнестись к сну, еде, движению и общению — и посмотреть, как будет через пару недель. Если станет хуже или не пройдёт, лучше поговорить со специалистом."
        },
        {
          max: 14,
          title: "Признаков заметно много",
          text: "Судя по ответам, в последние две недели было много того, что встречается при депрессии. Это не диагноз, но хороший повод обратиться к психиатру или психотерапевту: депрессия хорошо лечится, и чем раньше начать, тем легче.",
          care: "Запишись к психиатру или психотерапевту и расскажи, как проходят последние недели, — можно показать этот результат и дневник настроения из «Моего». Бесплатно — через поликлинику или психоневрологический диспансер. Если появятся мысли о смерти, не жди приёма: позвони по телефонам внизу страницы."
        },
        {
          max: 24,
          title: "Похоже, сейчас очень тяжело",
          text: "По ответам почти всё, что обычно даёт силы и радость, сейчас не работает. Так бывает при выраженной депрессии — и это не слабость и не лень, а состояние, которое нужно лечить.",
          care: "Лучший следующий шаг — обратиться к психиатру в ближайшее время. Бесплатно — через поликлинику или психоневрологический диспансер. Расскажи о своём состоянии кому-то из близких. Если появляются мысли о смерти или о том, чтобы причинить себе вред, — позвони прямо сейчас по телефонам внизу страницы или в 112."
        }
      ],
      max: 24,
      result(v) {
        const s = v.reduce((a, b) => a + b, 0);
        return { ring: s / 24, big: s, unit: "из 24", value: s, level: levelBy(this.levels, s) };
      }
    },
    anxiety: {
      slug: "trevoga",
      article: "kogda-pora-obratitsya",
      title: "Термометр тревоги",
      horizon: "две недели",
      blurb: "Сколько места беспокойство занимало в последние две недели: мысли по кругу, напряжение, ожидание плохого.",
      meta: "7 вопросов, около 2 минут",
      source: "Основано на шкале GAD-7.",
      hello: "Семь утверждений о беспокойстве. Отмечай, как часто было так за последние две недели. Правильных ответов нет.",
      scale: FREQ4,
      items: [
        { q: "Внутри было неспокойно, как будто всё время на взводе", rec: ["sigh", "exhale"], why: "когда всё время на взводе" },
        { q: "Тревожные мысли не получалось остановить или переключить", rec: ["dump", "ground"], why: "когда мысли не останавливаются" },
        { q: "Переживания цеплялись сразу за многое: работу, близких, здоровье, будущее", rec: ["dump", "box"], why: "когда переживаний слишком много" },
        { q: "Расслабиться было трудно, даже когда появлялось время", rec: ["pmr", "scan"], why: "когда не получается расслабиться" },
        { q: "Беспокойство было таким, что трудно усидеть на месте", rec: ["butterfly", "sigh"], why: "когда трудно усидеть на месте" },
        { q: "Раздражение вспыхивало быстрее, чем обычно", rec: ["sigh", "box"], why: "когда быстро вспыхивает раздражение" },
        { q: "Появлялось чувство, что вот-вот случится что-то плохое", rec: ["ground", "exhale"], why: "когда ждёшь плохого" }
      ],
      levels: [
        {
          max: 4,
          title: "Тревога почти не беспокоит",
          text: "По ответам беспокойство сейчас занимает немного места. Практики можно освоить спокойно, без спешки: навык проще выучить, когда он не нужен срочно, и в трудный момент он уже будет под рукой."
        },
        {
          max: 9,
          title: "Тревога заметна",
          text: "Беспокойство появляется, но, похоже, пока не управляет днями. Полезно понаблюдать, в какие моменты оно усиливается и что помогает его снизить. Короткие практики подходят как раз для таких моментов."
        },
        {
          max: 14,
          title: "Тревоги много",
          text: "Судя по ответам, беспокойство приходит часто и отнимает заметную часть сил. Практики помогут в моменте. Если так продолжается несколько недель, стоит обсудить это с психологом или психотерапевтом: с тревогой хорошо умеют работать, и вдвоём это обычно легче, чем в одиночку."
        },
        {
          max: 21,
          title: "Тревога почти не отпускает",
          text: "Похоже, беспокойство занимает большую часть дней и забирает очень много сил. С таким напряжением трудно справляться в одиночку — и не нужно.",
          care: "Лучший следующий шаг — поговорить с психотерапевтом или психиатром и рассказать, как проходят последние недели. С тревогой умеют работать, и чаще всего становится легче. Бесплатно можно обратиться через поликлинику или психоневрологический диспансер. Если станет совсем тяжело, внизу страницы есть телефоны, где выслушают прямо сейчас."
        }
      ],
      max: 21,
      result(v) {
        const s = v.reduce((a, b) => a + b, 0);
        return { ring: s / 21, big: s, unit: "из 21", value: s, level: levelBy(this.levels, s) };
      }
    },
    stress: {
      slug: "stress",
      article: "kogda-pora-obratitsya",
      title: "Индекс стресса",
      horizon: "месяц",
      blurb: "Как ощущалась нагрузка за последний месяц: хватало ли сил и было ли чувство, что всё под контролем.",
      meta: "10 вопросов, около 3 минут",
      source: "Основано на шкале воспринимаемого стресса Шелдона Коэна (PSS-10).",
      hello: "Десять утверждений о том, как ощущалась нагрузка. Отмечай, как часто было так за последний месяц.",
      scale: FREQ5,
      items: [
        { q: "Неожиданные события надолго выбивали из колеи", rec: ["sigh", "exhale"], why: "когда выбивает из колеи" },
        { q: "Казалось, что важное в жизни не получается держать под контролем", rec: ["dump", "box"], why: "когда всё выходит из-под контроля" },
        { q: "Было нервно и напряжённо, как натянутая струна", rec: ["pmr", "exhale"], why: "когда внутри натянутая струна" },
        { q: "Была уверенность, что с личными трудностями получится справиться", rev: true, rec: ["start", "voice"], why: "когда кажется, что ни на что не хватает сил" },
        { q: "Дела складывались примерно так, как хотелось", rev: true, rec: ["start", "scan"], why: "когда кажется, что ничего не выходит" },
        { q: "Казалось, что со всеми делами уже не справиться", rec: ["dump", "start"], why: "когда дел больше, чем сил" },
        { q: "Получалось справляться с раздражением", rev: true, rec: ["sigh", "box"], why: "когда раздражение вспыхивает быстро" },
        { q: "Было ощущение, что всё под контролем", rev: true, rec: ["dump", "box"], why: "когда не хватает опоры" },
        { q: "Злило то, на что не получалось повлиять", rec: ["wave", "sigh"], why: "когда злит то, что не в твоих руках" },
        { q: "Трудностей накопилось столько, что с ними, казалось, не справиться", rec: ["dump", "scan"], why: "когда проблемы наслаиваются" }
      ],
      levels: [
        {
          max: 13,
          title: "Нагрузка ощущается посильной",
          text: "По ответам ты в целом справляешься с тем, что происходит, и чувствуешь опору. Практики пригодятся как профилактика, чтобы стресс не копился."
        },
        {
          max: 20,
          title: "Стресс ощутим",
          text: "Бывают периоды, когда дел и событий больше, чем хотелось бы, и это отзывается напряжением. Короткие паузы в течение дня помогают не доводить до перегрузки."
        },
        {
          max: 26,
          title: "Стресса много",
          text: "Похоже, в последний месяц давление было сильным, а ощущение контроля — слабым. Это изматывает, даже если снаружи всё выглядит нормально. Практики помогут снизить напряжение, а разговор с психологом — разобраться, что можно поменять в самой нагрузке."
        },
        {
          max: 40,
          title: "Нагрузка на пределе",
          text: "Судя по ответам, трудностей накопилось столько, что они ощущаются неподъёмными, а сил и контроля почти не осталось. Это не про слабость: так бывает, когда нагрузка долго превышает ресурс.",
          care: "Сейчас важно не оставаться с этим в одиночку. Стоит обратиться к психологу или психотерапевту — вместе проще понять, что можно снять или переложить. Если к напряжению добавились бессонница, постоянная усталость или тяжёлые мысли, лучше показаться психотерапевту или психиатру: бесплатно — через поликлинику или психоневрологический диспансер. Телефоны, где выслушают прямо сейчас, есть внизу страницы."
        }
      ],
      max: 40,
      result(v) {
        const s = v.reduce((a, b, k) => a + (this.items[k].rev ? 4 - b : b), 0);
        return { ring: s / 40, big: s, unit: "из 40", value: s, level: levelBy(this.levels, s) };
      }
    },
    wellbeing: {
      slug: "blagopoluchie",
      article: "kogda-pora-obratitsya",
      title: "Как ты в целом",
      horizon: "две недели",
      good: true,
      blurb: "Пять вопросов не о проблемах, а о хорошем: было ли спокойно, радостно и интересно в последние две недели.",
      meta: "5 вопросов, около минуты",
      source: "Основано на индексе благополучия ВОЗ (WHO-5).",
      hello: "Пять вопросов о последних двух неделях. Отвечай первым, что приходит.",
      scale: WHO6,
      items: [
        { q: "Как часто было весело и хорошо на душе?", rec: ["start"], why: "когда радости мало" },
        { q: "А спокойно и легко?", rec: ["exhale", "butterfly"], why: "когда трудно расслабиться" },
        { q: "Хватало сил и бодрости?", rec: ["shake", "start"], why: "когда сил почти нет" },
        { q: "По утрам было ощущение, что удалось отдохнуть?", rec: ["pmr", "scan"], why: "когда сон не восстанавливает" },
        { q: "Дни были наполнены тем, что интересно?", rec: ["start"], why: "когда дни стали серыми" }
      ],
      levels: [
        {
          max: 28,
          title: "Хорошего сейчас очень мало",
          text: "По ответам в последние две недели почти не было ни спокойствия, ни радости, ни сил. Так бывает при сильной усталости, долгом стрессе или депрессии — и это не то, что нужно просто перетерпеть.",
          care: "Стоит показаться психотерапевту или психиатру и рассказать, как проходят последние недели. Такие состояния хорошо поддаются помощи. Бесплатно можно обратиться через поликлинику или психоневрологический диспансер. Если станет совсем тяжело, внизу страницы есть телефоны, где выслушают прямо сейчас."
        },
        {
          max: 50,
          title: "Благополучие снижено",
          text: "Хорошее в последние две недели случалось, но редко. Поддержать себя помогут маленькие приятные дела и практики. Если такой фон держится дольше пары недель, стоит обсудить это с психологом или психотерапевтом."
        },
        {
          max: 67,
          title: "В целом неплохо",
          text: "Хорошие моменты есть, хотя и не всё время. Полезно заметить, что именно их даёт, и оставлять для этого место в днях."
        },
        {
          max: 100,
          title: "Всё довольно хорошо",
          text: "По ответам последние две недели были спокойными и наполненными. Хорошее время, чтобы освоить пару практик про запас."
        }
      ],
      max: 100,
      result(v) {
        const s = v.reduce((a, b) => a + b, 0) * 4;
        return { ring: s / 100, big: s, unit: "из 100", value: s, level: levelBy(this.levels, s) };
      }
    },
    burnout: {
      slug: "vygoranie",
      article: "kogda-pora-obratitsya",
      title: "Батарейка",
      horizon: "в целом",
      blurb: "Насколько ты истощаешься: в целом и от работы или учёбы. Для тех, кто давно живёт на остатке заряда.",
      meta: "6–13 вопросов, 2–3 минуты",
      source: "Основано на Копенгагенском опроснике выгорания (CBI).",
      hello: "Про усталость и силы. Сначала про тебя в целом, потом — если есть работа или учёба — про неё.",
      pre: { q: "Ты сейчас работаешь или учишься?", a: [["Работаю", "w"], ["Учусь", "s"], ["Ни то ни другое", ""]] },
      scale: CBI5,
      personal: [
        { q: "Как часто чувствуется усталость?", rec: ["start", "exhale"], why: "когда устаёшь" },
        { q: "Как часто бывает физическое истощение?", rec: ["scan", "pmr"], why: "когда истощено тело" },
        { q: "А эмоциональное истощение?", rec: ["voice", "dump"], why: "когда истощены чувства" },
        { q: "Как часто мелькает мысль «я больше не могу»?", rec: ["sigh", "voice"], why: "когда кажется, что больше не можешь" },
        { q: "Как часто кажется, что тебя выжали?", rec: ["start", "scan"], why: "когда будто выжали" },
        { q: "Как часто бывает слабость и ощущение, что вот-вот заболеешь?", rec: ["scan", "exhale"], why: "когда тело на пределе" }
      ],
      work: [
        { w: "Работа эмоционально изматывает", s: "Учёба эмоционально изматывает", rec: ["dump", "voice"], why: "когда работа изматывает" },
        { w: "Кажется, что работа выжигает", s: "Кажется, что учёба выжигает", rec: ["dump", "start"], why: "когда работа выжигает" },
        { w: "Работа скорее раздражает и разочаровывает", s: "Учёба скорее раздражает и разочаровывает", rec: ["sigh", "wave"], why: "когда работа раздражает" },
        { w: "К концу рабочего дня совсем нет сил", s: "К концу учебного дня совсем нет сил", rec: ["pmr", "exhale"], why: "когда к вечеру пусто" },
        { w: "Утром при мысли о работе уже нет сил", s: "Утром при мысли об учёбе уже нет сил", rec: ["start", "box"], why: "когда утро начинается без сил" },
        { w: "Каждый рабочий час даётся с трудом", s: "Каждый час учёбы даётся с трудом", rec: ["box", "start"], why: "когда каждый час даётся с трудом" },
        { w: "В свободное время хватает сил на близких и на себя", s: "В свободное время хватает сил на близких и на себя", rev: true, rec: ["start"], why: "когда на близких не остаётся сил" }
      ],
      levels: [
        {
          max: 49,
          title: "Заряд есть",
          text: "По ответам ты устаёшь, но в целом восстанавливаешься. Хорошее время, чтобы заметить, что именно возвращает силы, и держать это в расписании."
        },
        {
          max: 74,
          title: "Батарейка садится",
          text: "Истощение заметно: сил тратится больше, чем успевает восстановиться. Это ещё не выгорание, но сигнал бережнее распределять нагрузку и не откладывать отдых «на потом»."
        },
        {
          max: 99,
          title: "Заряд почти на нуле",
          text: "Похоже, ты давно работаешь на остатке сил. Так долго продолжаться не может без последствий для здоровья и настроения.",
          care: "Стоит поговорить с психологом или психотерапевтом: вместе проще понять, что можно снять, переложить или поменять. Если к усталости добавились бессонница, апатия или тяжёлые мысли, лучше показаться психотерапевту или психиатру — бесплатно через поликлинику или психоневрологический диспансер."
        },
        {
          max: 100,
          title: "Сил не осталось",
          text: "По ответам истощение почти постоянное. Это тяжёлое состояние, и оно не проходит от одного хорошего выходного.",
          care: "Лучший следующий шаг — обратиться к психотерапевту или психиатру. Бесплатно — через поликлинику или психоневрологический диспансер. Если станет совсем тяжело, внизу страницы есть телефоны, где выслушают прямо сейчас."
        }
      ],
      itemsFor(ctx) {
        const w = ctx.pre ? this.work.map((x) => ({ ...x, q: x[ctx.pre] })) : [];
        return [...this.personal, ...w];
      },
      max: 100,
      result(v, ctx) {
        const n = this.personal.length;
        const mean = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
        const pers = mean(v.slice(0, n));
        const parts = [{ label: "В целом", value: pers }];
        let top = pers;
        if (ctx.pre) {
          const wv = v.slice(n).map((x, k) => this.work[k].rev ? 100 - x : x);
          const wm = mean(wv);
          parts.push({ label: ctx.pre === "s" ? "От учёбы" : "От работы", value: wm });
          top = Math.max(top, wm);
        }
        return { ring: top / 100, big: top, unit: "из 100", value: top, parts, level: levelBy(this.levels, top) };
      }
    }
  };

  // app/mine/valid.js
  var mineImage = (src) => typeof src === "string" && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(src) ? src : "";
  var storedNumber = (x) => (typeof x === "number" || typeof x === "string" && x.trim() !== "") && Number.isFinite(+x);
  var storedStrings = (x) => Array.isArray(x) && x.every((v) => typeof v === "string");
  var optionalField = (x, k, valid) => x[k] === void 0 || valid(x[k]);
  var validScores = (a) => Array.isArray(a) && a.length <= 5 && a.every((v) => v === null || storedNumber(v) && +v >= 0 && +v <= 10);
  function validDiaryValue(x) {
    return isObj(x) && ["n", "ownFeeling", "foodWater", "sleepInput"].every((k) => optionalField(x, k, (v) => typeof v === "string")) && optionalField(x, "m", (v) => v === null || diaryNumber(v, -3, 3) && Number.isInteger(+v)) && ["energy", "waterAnswer", "foodAnswer"].every((k) => optionalField(x, k, (v) => v === null || diaryNumber(v, 0, 2) && Number.isInteger(+v))) && optionalField(x, "s", (v) => v === null || diaryNumber(v, 0, 3) && Number.isInteger(+v)) && optionalField(x, "sleepHours", (v) => v === null || diaryNumber(v, 0, 24)) && optionalField(x, "feelings", storedStrings);
  }
  function validRecord(key, x) {
    if (!isObj(x)) return false;
    const time = optionalField(x, "t", storedNumber);
    if (key === "vdoh-plan-hard" || key === "vdoh-support") {
      const groups = key === "vdoh-plan-hard" ? ["signs", "self", "people", "pros", "safe"] : ["people", "places", "acts", "things"];
      return time && groups.every((k) => optionalField(x, k, storedStrings)) && optionalField(x, "why", (v) => typeof v === "string");
    }
    if (key === "vdoh-timeout") return time && ["signs", "cool"].every((k) => optionalField(x, k, storedStrings)) && ["main", "phrase", "after", "signal", "ya"].every((k) => optionalField(x, k, (v) => typeof v === "string")) && optionalField(x, "mins", (v) => storedNumber(v) && +v >= 0);
    if (key === "vdoh-evenings") return time && optionalField(x, "done", storedStrings) && ["tomorrow", "morning", "day", "kind"].every((k) => optionalField(x, k, (v) => typeof v === "string"));
    if (key === "vdoh-notes") return typeof x.id === "string" && /^[a-zA-Z0-9_-]+$/.test(x.id) && typeof x.text === "string";
    if (key === "vdoh-future") return typeof x.text === "string" && storedNumber(x.at) && storedNumber(x.t);
    if (key === "vdoh-drawings") return storedNumber(x.t) && !!mineImage(x.img) && optionalField(x, "n", (v) => typeof v === "string" && v.length <= 40);
    if (key === "vdoh-deferred") return typeof x.what === "string" && storedNumber(x.until) && optionalField(x, "sum", (v) => storedNumber(v) && +v >= 0);
    if (key === "vdoh-letters") return typeof x.text === "string" && typeof x.to === "string" && storedNumber(x.t) && (x.line === void 0 || typeof x.line === "string");
    if (key === "vdoh-grief") return typeof x.text === "string" && storedNumber(x.t) && optionalField(x, "who", (v) => typeof v === "string") && optionalField(x, "lt", (v) => typeof v === "string");
    if (key === "vdoh-bodymaps") return storedNumber(x.t) && isObj(x.m) && Object.entries(x.m).every(([z, v]) => Object.hasOwn(ZONES, z) && (typeof v === "string" || Array.isArray(v) && v.length > 0 && v.every((t) => typeof t === "string")));
    if (key === "vdoh-values") return storedNumber(x.t) && (x.v === void 0 || x.v === 1 || validScores(x.v)) && optionalField(x, "r", validScores) && ["sphere", "step", "focus"].every((k) => optionalField(x, k, (v) => typeof v === "string")) && optionalField(x, "vals", (v) => Array.isArray(v) && v.length <= 5 && v.every((a) => storedStrings(a) && a.length <= 2));
    if (key === "vdoh-dumps") return storedNumber(x.t) && optionalField(x, "o", (v) => storedNumber(v) && +v >= 0) && Array.isArray(x.items) && x.items.length <= DUMP.max && x.items.every((v) => isObj(v) && typeof v.t === "string" && optionalField(v, "s", (e) => typeof e === "string") && (v.k !== void 0 ? ["do", "find", "wait"].includes(v.k) && optionalField(v, "first", (e) => e === true) && optionalField(v, "w", (e) => dumpHas(DUMP.w, e)) : Number.isInteger(v.n) && v.n >= 0 && v.n < DUMP.max && DUMP.q.some(([id]) => id === v.q) && dumpHas(DUMP.u, v.u) && dumpHas(DUMP.i, v.i) && ["unknown", "ways"].includes(v.a)));
    if (key === "vdoh-orders") return storedNumber(x.t) && Array.isArray(x.items) && x.items.length >= 1 && x.items.length <= TS.max && x.items.every((v) => isObj(v) && typeof v.t === "string" && v.t.length <= 300 && [0, 1, 2, 3].includes(v.q) && !!tsFind(TS.imp, v.imp) && optionalField(v, "u", (e) => !!tsFind(TS.urgency, e)) && optionalField(v, "tm", (e) => !!tsFind(TS.time, e)) && optionalField(v, "hot", (e) => typeof e === "boolean") && optionalField(v, "s", (e) => storedStrings(e) && e.length <= 40) && optionalField(v, "a", (e) => Array.isArray(e) && e.every((n) => Number.isInteger(n) && n >= 1 && n <= TS.max)));
    if (key === "vdoh-thoughts") return storedNumber(x.t) && ["sit", "th", "feel", "bal"].every((k) => optionalField(x, k, (v) => typeof v === "string")) && ["pro", "con"].every((k) => optionalField(x, k, (v) => typeof v === "string" || storedStrings(v))) && ["before", "after", "belief", "belief2"].every((k) => optionalField(x, k, storedNumber)) && optionalField(x, "dist", storedStrings);
    return false;
  }
  function validDraft(id, x) {
    if (!isObj(x) || !isObj(x.value)) return false;
    if (/^note-(?:new|[a-zA-Z0-9_-]+)$/.test(id)) return optionalField(x.value, "text", (v) => typeof v === "string") && optionalField(x.value, "id", (v) => typeof v === "string" && (!v || /^[a-zA-Z0-9_-]+$/.test(v)));
    if (id.startsWith("diary-")) return diaryValidDate(id.slice(6)) && validDiaryValue(x.value);
    if (id === "tasksort") return tsDraftValid(tsMigrate(JSON.parse(JSON.stringify(x.value))));
    const keys = { plan_: "vdoh-plan-hard", support_: "vdoh-support" };
    return Object.hasOwn(keys, id) && validRecord(keys[id], x.value);
  }
  function validStoredValue(key, value) {
    if (key === "vdoh-drafts") return isObj(value) && Object.entries(value).every(([id, x]) => validDraft(id, x));
    if (key === "vdoh-diary") return isObj(value) && Object.entries(value).every(([day, x]) => diaryValidDate(day) && validDiaryValue(x));
    if (key === "vdoh-results") return isObj(value) && Object.entries(value).every(([id, a]) => (Object.hasOwn(TESTS, id) || id === "needs") && Array.isArray(a) && a.every((x) => isObj(x) && storedNumber(x.t) && storedNumber(x.v)));
    if (["vdoh-plan-hard", "vdoh-support", "vdoh-timeout"].includes(key)) return validRecord(key, value);
    if (["vdoh-fav", "vdoh-hidden"].includes(key)) return storedStrings(value) && value.every((id) => Object.hasOwn(byId, id) || RETIRED_IDS.includes(id));
    if (["vdoh-voice", "vdoh-ifthen", "vdoh-decisions"].includes(key)) return storedStrings(value);
    if (key === "vdoh-gps") return storedStrings(value) && value.length <= GPS.max && new Set(value).size === value.length && value.every((id) => GPS.priorities.some(([k]) => k === id));
    if (key === "vdoh-fund") return storedNumber(value) && +value >= 0;
    if (key === "vdoh-shuf") return isObj(value);
    if (key === "vdoh-draw-colors") return Array.isArray(value) && value.length <= 3 && value.every((c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c));
    if (key === "vdoh-draw-draft") return isObj(value) && storedNumber(value.t) && /^#[0-9a-f]{6}$/i.test(String(value.bg)) && !!mineImage(value.img);
    if (key === "vdoh-cocoon") return isObj(value);
    if (key === "vdoh-focus") return isObj(value);
    if (key === "vdoh-shuf-seen") return storedStrings(value) && value.length <= 400;
    const arrays = ["vdoh-notes", "vdoh-future", "vdoh-dumps", "vdoh-orders", "vdoh-drawings", "vdoh-deferred", "vdoh-letters", "vdoh-grief", "vdoh-bodymaps", "vdoh-values", "vdoh-thoughts", "vdoh-evenings"];
    return arrays.includes(key) && Array.isArray(value) && value.every((x) => validRecord(key, x)) && (key !== "vdoh-notes" || new Set(value.map((x) => x.id)).size === value.length);
  }

  // app/mine/kit.js
  function paperHTML(text, ps) {
    const lines = (t) => String(t || "").split("\n").map((x) => `<p>${x.split(/\s+/).filter(Boolean).map((w) => `<span>${esc(w)}</span>`).join(" ") || "&nbsp;"}</p>`).join("");
    return lines(text) + (ps ? `<div class="lp-ps">${lines("P. S. " + ps)}</div>` : "");
  }
  function burnPaper(paper) {
    const words = $$("span", paper);
    paper.classList.add("burning");
    words.forEach((w, i) => {
      const dx = (Math.random() - 0.5) * 60, dy = -40 - Math.random() * 90, r = (Math.random() - 0.5) * 50;
      w.animate([
        { opacity: 1, transform: "none", filter: "blur(0)", color: "inherit" },
        { opacity: 0.9, color: "#E08A3C", offset: 0.25 },
        { opacity: 0, transform: `translate(${dx}px, ${dy}px) rotate(${r}deg) scale(.6)`, filter: "blur(6px)" }
      ], { duration: 1400 + Math.random() * 700, delay: Math.min(2200, i * 28) + Math.random() * 200, easing: "cubic-bezier(.3,.6,.2,1)", fill: "forwards" });
    });
    vib(30);
    return Math.min(2200, words.length * 28) + 2300;
  }
  var mineDate = (t) => Number.isFinite(+t) && +t > 0 ? (/* @__PURE__ */ new Date(+t)).toLocaleString("ru-RU", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "Дата не сохранена";
  var mineButton = (attr, text, primary = false) => `<button type="button" class="btn ${primary ? "btn-primary" : "btn-ghost"} btn-wide" ${attr}>${text}</button>`;
  var MINE_GLYPH = {
    diary: '<path d="M12 9h15v38H12a5 5 0 0 1-5-5V14a5 5 0 0 1 5-5zM27 9h17a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H27M34 19h8M34 27h8M34 35h5"/><circle class="dot" cx="16" cy="20" r="2.6"/>',
    favorites: '<path d="M4.667 22.167a12.833 12.833 0 0 1 22.379-8.577 1.307 1.307 0 0 0 1.908 0A12.81 12.81 0 0 1 51.333 22.167c0 5.343-3.5 9.333-7 12.833L31.52 47.397a4.667 4.667 0 0 1-7 .044L11.667 35c-3.5-3.5-7-7.467-7-12.833"/><circle class="dot" cx="28" cy="21" r="2.6"/>',
    history: '<path d="M10 19a20 20 0 1 1-1 17M6 9v13h13M28 15v13l9 6"/><circle class="dot" cx="28" cy="28" r="2.6"/>',
    saved: '<path d="M8 18h40v29H8zM5 9h46v9H5zM22 29h12"/><circle class="dot" cx="28" cy="13.5" r="2.6"/>',
    notes: '<path d="M31 9H12v38h32V28M21 34l2-9L41 7l8 8-18 18zM37 11l8 8"/><circle class="dot" cx="21" cy="41" r="2.6"/>',
    grief: '<path d="M28 20c-4-6-2-12 0-14 2 2 4 8 0 14z"/><rect x="22" y="22" width="12" height="26" rx="2"/><path d="M14 48h28"/><circle class="dot" cx="28" cy="14" r="2"/>',
    data: '<path d="M8 14h40M8 28h40M8 42h40"/><circle cx="18" cy="14" r="4" class="mine-knob"/><circle cx="38" cy="28" r="4" class="mine-knob"/><circle cx="24" cy="42" r="4" class="mine-knob"/><circle class="dot" cx="38" cy="28" r="2.6"/>'
  };
  var mineCount = (b) => {
    const key = mineKey[b.key];
    if (["vdoh-plan-hard", "vdoh-support", "vdoh-timeout"].includes(key)) return +(jraw(key, null) !== null);
    if (key) return rawList(key).filter((x) => b.key !== "wave" || !validRecord(key, x) || +x.sum > 0).length;
    return safe(b.n, 0);
  };
  var mineDrawing = (x) => mineImage(x.img) ? `<img class="mine-drawing" src="${mineImage(x.img)}" alt="Сохранённый рисунок">` : "<p>Не удалось прочитать рисунок.</p>";
  function valuesCompass(rs, names, focus = -1, cur = -1, labelled = false) {
    const ang = (i) => (-90 + i * 72) * Math.PI / 180, pt = (i, r, d = 0) => {
      const a = ang(i) + d * Math.PI / 180;
      return [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
    }, f = (q) => q.map((n) => n.toFixed(1)).join(",");
    const ticks = Array.from({ length: 72 }, (_, t) => {
      const a = t * 5 * Math.PI / 180;
      return `M${f([100 + 81 * Math.cos(a), 100 + 81 * Math.sin(a)])}L${f([100 + 77 * Math.cos(a), 100 + 77 * Math.sin(a)])}`;
    }).join("");
    const rays = rs.map((x, i) => {
      if (x === null) return `<line class="vc-miss" x1="100" y1="100" x2="${pt(i, 72)[0].toFixed(1)}" y2="${pt(i, 72)[1].toFixed(1)}"/>`;
      const L = 10 + x * 6.2, tip = pt(i, L), on = focus === i;
      return `<polygon class="vc-ray${on ? " f" : ""}" points="${f(tip)} ${f(pt(i, L * 0.34, 13))} ${f(pt(i, -7))} ${f(pt(i, L * 0.34, -13))}"/>${on ? `<circle class="vc-tip" cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="3.2"/>` : ""}`;
    }).join("");
    const labs = names.map((n, i) => {
      const [x, y] = pt(i, 99), c = Math.cos(ang(i)), sn = Math.sin(ang(i));
      return `<text class="vc-lab${cur === i || focus === i ? " cur" : ""}" x="${x.toFixed(1)}" y="${(y + (sn < -0.5 ? -2 : sn > 0.5 ? 11 : 4)).toFixed(1)}" text-anchor="${Math.abs(c) < 0.3 ? "middle" : c > 0 ? "start" : "end"}">${esc(n)}</text>`;
    }).join("");
    const spokes = names.map((_, i) => `<line class="vc-axis" x1="100" y1="100" x2="${pt(i, 72)[0].toFixed(1)}" y2="${pt(i, 72)[1].toFixed(1)}"/>`).join("");
    const marks = names.map((_, i) => `<line class="vc-north" x1="${pt(i, 81)[0].toFixed(1)}" y1="${pt(i, 81)[1].toFixed(1)}" x2="${pt(i, 72)[0].toFixed(1)}" y2="${pt(i, 72)[1].toFixed(1)}"/>`).join("");
    return `<svg class="vcomp" viewBox="-50 -22 300 236"${labelled ? ' role="img" aria-label="Компас: оценки по пяти областям"' : ' aria-hidden="true"'}><circle class="vc-bezel" cx="100" cy="100" r="86"/><circle class="vc-bezel2" cx="100" cy="100" r="81"/><path class="vc-tick" d="${ticks}"/>${marks}<circle class="vc-ring" cx="100" cy="100" r="26"/><circle class="vc-ring" cx="100" cy="100" r="52"/>${spokes}${rays}<circle class="vc-hub" cx="100" cy="100" r="4.5"/>${labs}</svg>`;
  }
  var telify = (s) => esc(s).replace(/(\+?\d[\d\s()-]{5,}\d)/g, (m) => `<a href="tel:${m.replace(/[^\d+]/g, "")}">${m}</a>`);
  function planHTML(m) {
    const part = (t, l) => l && l.filter(Boolean).length ? `<div class="plan-part"><h3>${t}</h3><ul>${l.filter(Boolean).map((x) => `<li>${telify(x)}</li>`).join("")}</ul></div>` : "";
    return `<div class="plan">${part("Мои ранние сигналы", m.signs)}${part("Что помогает самостоятельно", m.self)}${part("Кому позвонить или написать", m.people)}${part("Специалисты и службы", m.pros)}${part("Как сделать обстановку безопаснее", m.safe)}
      ${m.why ? `<div class="plan-part plan-why"><h3>Ради чего держаться</h3><p>${esc(m.why)}</p></div>` : ""}
      <div class="plan-part"><h3>Если совсем тяжело</h3><ul><li>Позвони: <a href="tel:112">112</a>, если есть угроза жизни.</li><li>Телефоны, где выслушают прямо сейчас, — внизу страницы «Вдоха».</li></ul></div></div>`;
  }
  function timeoutPlanHTML(m) {
    const signs = (m.signs || []).filter(Boolean), cool = (m.cool || []).filter(Boolean);
    const main = m.main || signs[0] || "", others = signs.filter((v) => v !== main);
    const tags = (l) => l.length ? `<ul class="pt-tags">${l.map((v) => `<li>${esc(v)}</li>`).join("")}</ul>` : "";
    const quote = (t) => `<div class="kind-card say-card"><p>${esc(t)}</p></div>`;
    const after2 = m.after === "час" ? "1 час" : m.after;
    const parts = [
      ["Замечаю", main ? `<p class="pt-main">${esc(main)}</p>${tags(others)}` : ""],
      ["Говорю и ухожу", m.phrase ? quote(m.phrase) + (m.signal ? `<p class="pt-small">Слово-сигнал</p>${tags([m.signal])}` : "") : ""],
      ["Остываю", after2 || cool.length ? (after2 ? `<p class="pt-main">${esc(after2)}</p>` : "") + tags(cool) : ""],
      ["Возвращаюсь", m.ya ? quote(m.ya) : ""]
    ].filter((x) => x[1]);
    return `<div class="plan-t">${parts.map(([t, body], n) => `<section class="pt-sec"><h3 class="pt-lab"><span class="pt-n" aria-hidden="true">${n + 1}</span>${t}</h3>${body}</section>`).join("")}</div>`;
  }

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

  // app/mine/import.js
  var importProblem = (key) => key === "vdoh-drafts" ? "Повреждён черновик в файле «Вдоха»." : key === "vdoh-evenings" ? "Повреждены вечерние записи в файле «Вдоха»." : key === "vdoh-results" ? "Повреждены результаты тестов в файле «Вдоха»." : "Повреждены данные в файле «Вдоха».";
  async function mineImport(e) {
    const input = e.currentTarget, file = input.files[0];
    input.value = "";
    if (!file) return;
    try {
      if (file.size > 32 * 1024 * 1024) throw Error();
      const data = JSON.parse(await file.text());
      if (!isObj(data) || data.app !== "vdoh" || ![1].includes(data.v) || !isObj(data.items)) throw Error();
      const entries = Object.entries(data.items).filter(([k]) => !OBSOLETE_KEYS.includes(k) && !IGNORED_KEYS.includes(k));
      if (!entries.length || entries.some(([k, v]) => !/^vdoh-[a-z0-9-]+$/.test(k) || typeof v !== "string")) throw Error();
      for (const [k, raw] of entries) {
        if (["vdoh-theme", "vdoh-psound", "vdoh-snd", "vdoh-vib", "vdoh-viz", "vdoh-char", "vdoh-tip-words"].includes(k)) {
          if (raw.length > 100) throw Error();
          continue;
        }
        let value;
        try {
          value = JSON.parse(raw);
        } catch (error) {
          throw Error(importProblem(k));
        }
        if (!validStoredValue(k, value)) throw Error(importProblem(k));
      }
      if (!await askConfirm(`Будут заменены данные следующих ключей:
${entries.map(([k]) => k).join("\n")}

Записи не объединяются. Ключи, которых нет в файле, останутся. Продолжить?`, "Заменить данные")) return;
      if (!mineTransaction(Object.fromEntries(entries))) return;
      toast("Данные загружены. Обновляю страницу…");
      setTimeout(() => location.replace("/moe/"), 1200);
    } catch (error) {
      toast(/^Поврежд/.test(error.message) ? error.message + " Данные не изменены." : "Не удалось прочитать файл «Вдоха». Данные не изменены.");
    }
  }

  // app/mine/diary.js
  var MOOD7 = [[-3, "тяжело"], [-2, "плохо"], [-1, "так себе"], [0, "нормально"], [1, "хорошо"], [2, "очень хорошо"], [3, "через край"]];
  var SLEEP = ["меньше 5 ч", "5–6 ч", "7–8 ч", "9 ч и больше"];
  var ENERGY = ["Мало", "Достаточно", "Много"];
  var DIARY_FEEL = [["calm", "Спокойствие"], ["joy", "Радость"], ["anxious", "Тревога"], ["sad", "Грусть"], ["angry", "Раздражение"], ["tired", "Усталость"], ["unclear", "Не понимаю, что чувствую"], ["overload", "Перегрузка"]];
  var diaryMood = (e) => diaryNumber(e?.m, -3, 3) && Number.isInteger(+e.m) ? +e.m : null;
  var diaryEnergy = (e) => diaryNumber(e?.energy, 0, 2) && Number.isInteger(+e.energy) ? +e.energy : null;
  var diaryHours = (e) => diaryNumber(e?.sleepHours, 0, 24) ? +e.sleepHours : null;
  var diaryAnswer = (e, k) => diaryNumber(e?.[k], 0, 2) && Number.isInteger(+e[k]) ? +e[k] : null;
  var diaryAnswerText = (e, question) => diaryAnswer(e, question.k + "Answer") !== null ? question.a[2 - diaryAnswer(e, question.k + "Answer")] : "";
  var diaryLegacySleep = (e) => diaryNumber(e?.s, 0, 3) && Number.isInteger(+e.s) ? SLEEP[+e.s] : "";
  var diarySleepText = (e) => diaryHours(e) !== null ? `${diaryHours(e).toLocaleString("ru-RU")} ч` : diaryLegacySleep(e);
  var diaryFeelings = (e) => Array.isArray(e?.feelings) ? e.feelings.filter((k) => DIARY_FEEL.some(([id]) => id === k)) : [];
  var diaryString = (e, k) => typeof e?.[k] === "string" ? e[k] : "";
  var diaryDraftId = (k) => "diary-" + k;
  var Diary = {
    all() {
      return Object.fromEntries(Object.entries(this.raw()).filter(([k, v]) => diaryValidDate(k) && isObj(v)));
    },
    raw() {
      return jget("vdoh-diary", {});
    }
  };
  var diaryStats = { tab: "records", days: 7, visible: { mood: true, energy: true, sleep: true }, date: dayKey() };
  var diaryExit = null;
  var diaryRestoringPop = false;
  function takeSeed() {
    try {
      const raw = sessionStorage.getItem(DIARY_SEED_KEY);
      sessionStorage.removeItem(DIARY_SEED_KEY);
      const v = JSON.parse(raw);
      if (!isObj(v)) return null;
      const seed = {};
      if (diaryNumber(v.m, -3, 3) && Number.isInteger(+v.m)) seed.m = +v.m;
      if (typeof v.ownFeeling === "string" && v.ownFeeling.trim()) seed.ownFeeling = v.ownFeeling.slice(0, 200);
      return seed;
    } catch (e) {
      return null;
    }
  }
  function diaryAskLeave(run) {
    if (!mine.editor?.dirty) {
      mine.editor = null;
      run();
      return;
    }
    if (diaryExit) return;
    const focus = document.activeElement, box = document.createElement("div");
    box.className = "diary-exit";
    box.innerHTML = '<section role="dialog" aria-modal="true" aria-labelledby="diaryExitTitle"><h2 id="diaryExitTitle">Запись ещё не сохранена</h2><p>Можно продолжить редактирование или выйти без сохранения.</p><button class="btn btn-primary btn-wide" type="button" data-diary-stay>Продолжить редактирование</button><button class="btn btn-ghost btn-wide" type="button" data-diary-leave>Выйти без сохранения</button></section>';
    document.body.appendChild(box);
    const surfaces = [$(".top"), $("#menu"), mine.page, $(".page-foot")].filter(Boolean), before = surfaces.map((x) => x.inert);
    surfaces.forEach((x) => x.inert = true);
    const close = () => {
      box.remove();
      surfaces.forEach((x, i) => x.inert = before[i]);
      document.removeEventListener("keydown", key, true);
      diaryExit = null;
      focus?.focus({ preventScroll: true });
    };
    const key = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        close();
      }
      if (e.key === "Tab") {
        const buttons = $$("button", box);
        e.preventDefault();
        (document.activeElement === buttons[0] ? buttons[1] : buttons[0]).focus();
      }
    };
    document.addEventListener("keydown", key, true);
    diaryExit = box;
    $("[data-diary-stay]", box).addEventListener("click", close);
    $("[data-diary-leave]", box).addEventListener("click", () => {
      if (mine.editor.kind !== "material") {
        const drafts = jget("vdoh-drafts", {});
        delete drafts[diaryDraftId(mine.editor.date)];
        if (!mineSave("vdoh-drafts", drafts)) return;
      }
      mine.editor = null;
      close();
      run();
    });
    $("[data-diary-stay]", box).focus();
  }
  function diaryGuardPop(e) {
    if (diaryRestoringPop) {
      diaryRestoringPop = false;
      return true;
    }
    if (!mine.editor?.dirty || location.pathname === mine.editor.path) return false;
    const target = e.state?.moeId, distance = (+mine.editor.state?.moePosition || 0) - (+e.state?.moePosition || 0);
    const direction = distance || (target && target > mine.editor.state?.moeId ? -1 : 1);
    diaryRestoringPop = true;
    history.go(direction);
    diaryAskLeave(() => history.go(-direction));
    return true;
  }
  document.addEventListener("click", (e) => {
    if (!mine.editor?.dirty || diaryExit || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const el = e.target.closest("a[href], [data-mine], [data-sos]");
    if (!el || $("[data-diary-form]", mine.page)?.contains(el)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    diaryAskLeave(() => el.click());
  }, true);
  addEventListener("beforeunload", (e) => {
    if (mine.editor?.dirty) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
  function diarySummary(e, brief = false) {
    const mood = diaryMood(e), energy = diaryEnergy(e), words = diaryFeelings(e).map((k) => DIARY_FEEL.find(([id]) => id === k)[1]);
    if (diaryString(e, "ownFeeling").trim()) words.push(diaryString(e, "ownFeeling"));
    const rows = [
      ["Настроение", mood !== null ? `${MOOD7.find(([v]) => v === mood)[1]} · ${mood > 0 ? "+" : ""}${mood}` : ""],
      ["Силы", energy !== null ? ENERGY[energy] : ""],
      ["Чувства", words.join(", ")],
      ["Сон", diaryHours(e) !== null ? `${diaryHours(e).toLocaleString("ru-RU")} часов` : diaryLegacySleep(e)],
      ...BASIC_NEEDS.slice().reverse().map((q) => [q.n, diaryAnswerText(e, q)])
    ];
    const legacy = diaryString(e, "foodWater").trim() ? `<section class="diary-entry-note"><h2>Еда и вода</h2>${mineText(diaryString(e, "foodWater"))}</section>` : "";
    const note = diaryString(e, "n").trim() ? `<section class="diary-entry-note"><h2>Заметка</h2><p class="mine-text${brief ? " diary-preview" : ""}">${esc(diaryString(e, "n"))}</p></section>` : "";
    return `<dl class="diary-summary">${rows.filter(([, value]) => value).map(([label, value]) => `<div><dt>${label}<span class="sr-only">: </span></dt><dd${label === "Настроение" ? ' class="diary-mood-value"' : ""}>${esc(value)}</dd></div>`).join("")}</dl>${legacy}${note}`;
  }
  var diaryEditButton = (date, label = "Изменить запись") => `<button type="button" class="diary-edit" data-diary-edit="${date}" aria-label="${label} за ${esc(diaryLabel(date))}" title="${label}">${ICON.edit}</button>`;
  var capFirst = (t) => t ? t[0].toUpperCase() + t.slice(1) : t;
  function diaryLine(e) {
    const mood = diaryMood(e), energy = diaryEnergy(e), words = diaryFeelings(e).map((k) => DIARY_FEEL.find(([id]) => id === k)[1]);
    if (diaryString(e, "ownFeeling").trim()) words.push(diaryString(e, "ownFeeling"));
    const sleep = diaryHours(e) !== null ? `${diaryHours(e).toLocaleString("ru-RU")} ч` : diaryLegacySleep(e);
    const parts = [mood !== null ? `${capFirst(MOOD7.find(([v]) => v === mood)[1])} ${mood > 0 ? "+" : mood < 0 ? "−" : ""}${Math.abs(mood)}` : "", energy !== null ? `Силы: ${ENERGY[energy].toLowerCase()}` : "", sleep ? `Сон: ${sleep}` : ""].filter(Boolean);
    if (!parts.length) parts.push(...BASIC_NEEDS.slice().reverse().map((q) => diaryAnswerText(e, q) ? `${q.n}: ${diaryAnswerText(e, q).toLowerCase()}` : "").filter(Boolean));
    const note = diaryString(e, "n").trim() || diaryString(e, "foodWater").trim();
    return `${parts.length ? `<p class="diary-line">${esc(parts.join(" · "))}</p>` : ""}${words.length ? `<p class="diary-words">${esc(words.join(", "))}</p>` : ""}${note ? `<p class="diary-snippet">${esc(note)}</p>` : ""}`;
  }
  function diaryRow(k, e) {
    return `<article class="diary-entry-card diary-row"><a class="diary-entry-link" href="${diaryURL(k)}" data-moe="${diaryURL(k)}" data-focus-key="${diaryURL(k)}"><h3>${esc(diaryLabel(k))}, ${esc(diaryWeekday(k))}</h3>${diaryLine(e)}</a>${diaryEditButton(k)}</article>`;
  }
  function diaryHTML(group, ref, view) {
    const all = Diary.all(), today = dayKey(), entry = all[group], draft = jget("vdoh-drafts", {})[diaryDraftId(group)];
    if (group === "history") {
      const keys = Object.keys(all).sort().reverse(), limit = +(view.diaryLimit || 10);
      let month = "";
      return `<section data-diary-history data-limit="${limit}">${keys.length ? keys.slice(0, limit).map((k) => {
        const m = k.slice(0, 7), heading = m !== month ? `<h2 class="diary-month">${diaryDate(k).toLocaleDateString("ru-RU", { month: "long", year: "numeric" })}</h2>` : "";
        month = m;
        return heading + diaryRow(k, all[k]);
      }).join("") : "<p>Здесь будут твои записи. Можно писать время от времени.</p>"}${keys.length > limit ? mineButton("data-diary-more", "Показать ещё") : ""}</section>`;
    }
    if (group === "new") return `<div data-diary-date-picker><label for="diaryPickDate">Дата записи</label><input class="field" id="diaryPickDate" type="date" value="${today}" max="${today}"><p class="sh-note">Можно выбрать сегодняшнюю или прошедшую дату. Если запись уже есть, откроется её редактирование.</p>${mineButton("data-diary-open-date", "Продолжить", true)}</div>`;
    if (diaryValidDate(group) && group <= today && ref === "edit") {
      const date = group === "new" ? today : group, saved = all[date], pending = jget("vdoh-drafts", {})[diaryDraftId(date)];
      const seed = takeSeed();
      const value = pending?.value && isObj(pending.value) ? pending.value : saved || seed || {};
      if (!mine.editor || mine.editor.date !== date) mine.editor = { date, path: mine.path, state: history.state, value: { ...value }, sleepInput: pending?.sleepInput, clearSleep: pending?.clearSleep, dirty: !!pending, saved: !!saved };
      return diaryFormHTML(date, mine.editor.value, !!saved);
    }
    if (diaryValidDate(group)) {
      if (!entry) return `<p>Записи за эту дату нет.</p>${group <= today ? mineButton(`data-diary-edit="${group}"`, "Добавить запись", true) : ""}`;
      return `<article class="diary-entry-view">${diaryEditButton(group)}<p class="saved-date">${diaryDate(group).getFullYear()} г.</p>${diarySummary(entry)}${draft ? mineDraftBanner(diaryDraftId(group), diaryURL(group) + "edit/") : ""}<div class="diary-view-actions">${group === today ? '<button type="button" class="link-btn" data-diary-recommend>Подходящие практики</button>' : ""}<button type="button" class="link-btn" data-diary-delete="${group}">Удалить запись</button></div></article>`;
    }
    if (group) return "<p>Такой страницы дневника нет.</p>";
    const previous = Object.keys(all).filter((k) => k < today).sort().reverse();
    const drafts = Object.entries(jget("vdoh-drafts", {})).filter(([id, v]) => id.startsWith("diary-") && diaryValidDate(id.slice(6)) && id.slice(6) <= today && isObj(v?.value));
    return `<p class="mine-private">Хранится только на этом устройстве</p><div class="seg diary-tabs" role="group" aria-label="Раздел дневника"><button type="button" data-diary-tab="records" aria-pressed="${diaryStats.tab === "records"}">Записи</button><button type="button" data-diary-tab="stats" aria-pressed="${diaryStats.tab === "stats"}">Статистика</button></div><div data-diary-panel="records"${diaryStats.tab !== "records" ? " hidden" : ""}><section class="diary-today diary-entry-card"><h2>Сегодня, ${esc(diaryLabel(today))}</h2>${all[today] ? `${diaryEditButton(today, jget("vdoh-drafts", {})[diaryDraftId(today)] ? "Продолжить запись" : "Изменить запись")}<a class="diary-entry-link" href="${diaryURL(today)}" data-moe="${diaryURL(today)}">${diarySummary(all[today], true)}</a><button type="button" class="link-btn diary-recommend" data-diary-recommend>Подходящие практики</button>` : `<p class="sh-lead">Можно отметить состояние или просто написать пару строк.</p>${mineButton(`data-diary-edit="${today}"`, jget("vdoh-drafts", {})[diaryDraftId(today)] ? "Продолжить запись" : "Добавить запись", true)}`}</section>${drafts.filter(([id]) => id !== diaryDraftId(today)).map(([id]) => mineDraftBanner(id, diaryURL(id.slice(6)) + "edit/")).join("")}<section class="diary-previous"><h2>Предыдущие записи</h2>${previous.length ? previous.slice(0, 3).map((k) => diaryRow(k, all[k])).join("") : '<p class="sh-note">Здесь будут твои записи. Можно писать время от времени.</p>'}${Object.keys(all).length ? mineLink("/moe/diary/history/", "Все записи", "", "history") : ""}${mineButton("data-diary-new", "Записать за другую дату")}</section></div><section data-diary-panel="stats"${diaryStats.tab !== "stats" ? " hidden" : ""} class="diary-statistics" aria-labelledby="diaryStatistics"><h2 id="diaryStatistics">Статистика</h2><div data-diary-stats></div></section>`;
  }
  function diaryFormHTML(date, e, saved) {
    const mood = diaryMood(e), energy = diaryEnergy(e), feelings = diaryFeelings(e);
    const feelingsOpen = feelings.length || diaryString(e, "ownFeeling").trim(), sleepOpen = diaryHours(e) !== null || diaryLegacySleep(e), basicOpen = BASIC_NEEDS.some((q) => diaryAnswerText(e, q)) || diaryString(e, "foodWater").trim();
    return `<form data-diary-form novalidate>
      <div class="diary-date-field"><label for="diaryDate">Дата записи</label><input class="field" id="diaryDate" type="date" value="${date}" max="${dayKey()}"${saved ? " disabled" : ""}>${saved ? '<p class="sh-note">Изменения относятся к этой дате.</p>' : ""}</div>
      <section class="diary-form-state" aria-labelledby="diaryStateTitle"><h2 id="diaryStateTitle">Состояние</h2>
        <fieldset><legend>Как ты сейчас?</legend><div class="diary-mood">${MOOD7.map(([v, l]) => `<button type="button" data-dm="${v}" aria-pressed="${mood === v}" aria-label="${v}: ${esc(l)}"><b>${v > 0 ? "+" + v : v < 0 ? "−" + Math.abs(v) : "0"}</b></button>`).join("")}</div><p class="diary-lab" data-dl aria-live="polite">${mood !== null ? esc(MOOD7.find(([v]) => v === mood)[1]) : "От «тяжело» до «через край»"}</p></fieldset>
        <fieldset><legend>Сколько сил?</legend><div class="seg">${ENERGY.map((label, i) => `<button type="button" data-de="${i}" aria-pressed="${energy === i}">${label}</button>`).join("")}</div></fieldset>
      </section>
      <details class="diary-extra"${feelingsOpen ? " open" : ""}><summary>Чувства${ICON.next}<span>Необязательно</span></summary><fieldset><legend>Что ты чувствуешь?</legend><div class="seg">${DIARY_FEEL.map(([k, l]) => `<button type="button" class="chip" data-df="${k}" aria-pressed="${feelings.includes(k)}">${l}</button>`).join("")}</div></fieldset><label for="diaryOwn">Своё слово</label><input class="field" id="diaryOwn" value="${esc(diaryString(e, "ownFeeling"))}"></details>
      <details class="diary-extra"${sleepOpen ? " open" : ""}><summary>Сон${ICON.next}<span>Необязательно</span></summary><label for="diarySleep">Сон прошлой ночью</label><div class="diary-hours"><input class="field" id="diarySleep" type="text" inputmode="decimal" value="${diaryHours(e) !== null ? String(diaryHours(e)).replace(".", ",") : ""}" aria-describedby="diarySleepHelp"><span>часов</span></div><p id="diarySleepHelp" class="sh-note">От 0 до 24 часов, шаг 0,5. Можно использовать запятую или точку.</p>${diaryLegacySleep(e) && diaryHours(e) === null ? `<p data-diary-old-sleep class="sh-note">Раньше отмечено: ${esc(diaryLegacySleep(e))}. Диапазон останется, пока ты не заменишь его точным числом. <button type="button" class="link-btn" data-diary-clear-sleep>Убрать отметку</button></p>` : ""}</details>
      <details class="diary-extra"${basicOpen ? " open" : ""}><summary>Еда и вода${ICON.next}<span>Необязательно</span></summary>${BASIC_NEEDS.slice().reverse().map((q) => `<fieldset><legend>${esc(q.q)}</legend><div class="seg" role="group" aria-label="${esc(q.q)}">${q.a.map((label, i) => `<button type="button" data-db="${q.k}Answer" data-da="${2 - i}" aria-pressed="${diaryAnswer(e, q.k + "Answer") === 2 - i}">${esc(label)}</button>`).join("")}</div></fieldset>`).join("")}${diaryString(e, "foodWater").trim() ? `<div class="diary-legacy"><p class="sh-note">Прежняя заметка</p>${mineText(diaryString(e, "foodWater"))}</div>` : ""}<p class="sh-note">Эти ответы не учитываются в статистике.</p></details>
      <label class="diary-note-title" for="diaryNote">Заметка</label><textarea class="field" id="diaryNote" rows="5" placeholder="Что происходит? Что помогает или мешает?">${esc(diaryString(e, "n"))}</textarea>
      <p class="sh-note" data-diary-draft role="status">${mine.editor?.dirty ? "Черновик сохранён на этом устройстве. Запись ещё не изменена." : "Запись сохранится после нажатия кнопки."}</p><p class="diary-error" data-diary-error role="alert"></p><div class="diary-actions">${mineButton("data-diary-save", saved ? "Сохранить изменения" : "Сохранить запись", true)}<button type="button" class="link-btn" data-diary-cancel>Отмена</button></div>
    </form>`;
  }
  function bindDiary(host, group, ref, view) {
    $("[data-diary-open-date]", host)?.addEventListener("click", () => {
      const date = $("#diaryPickDate", host).value;
      if (!diaryValidDate(date) || date > dayKey()) {
        toast("Выбери сегодняшнюю или прошедшую дату.");
        return;
      }
      mineGo(diaryURL(date) + "edit/");
    });
    $$("[data-diary-tab]", host).forEach((b) => b.addEventListener("click", () => {
      diaryStats.tab = b.dataset.diaryTab;
      $$("[data-diary-tab]", host).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $$("[data-diary-panel]", host).forEach((x) => x.hidden = x.dataset.diaryPanel !== diaryStats.tab);
      if (diaryStats.tab === "stats" && $("[data-diary-stats]", host)) diaryRenderStats(host);
    }));
    $$("[data-diary-edit]", host).forEach((b) => b.addEventListener("click", () => mineGo(diaryURL(b.dataset.diaryEdit) + "edit/")));
    $("[data-diary-new]", host)?.addEventListener("click", () => mineGo("/moe/diary/new/"));
    $("[data-diary-more]", host)?.addEventListener("click", () => {
      const list = $("[data-diary-history]", host), limit = +list.dataset.limit + 10, y = window.scrollY || 0;
      mineViews.set(history.state?.moeId, { ...view, y, diaryLimit: limit });
      renderMine(mine.page);
    });
    $("[data-diary-recommend]", host)?.addEventListener("click", diaryRecommend);
    $("[data-diary-delete]", host)?.addEventListener("click", async (e) => {
      const date = e.currentTarget.dataset.diaryDelete;
      if (!await askConfirm("Удалить эту запись?", "Удалить")) return;
      const all = Diary.raw(), entry = all[date], drafts = jget("vdoh-drafts", {}), draft = drafts[diaryDraftId(date)];
      delete all[date];
      delete drafts[diaryDraftId(date)];
      if (!mineTransaction({ "vdoh-diary": JSON.stringify(all), "vdoh-drafts": JSON.stringify(drafts) })) return;
      mineBack("/moe/diary/history/");
      let restored = false;
      toast("Запись удалена.", { label: "Отменить", run: () => {
        if (restored) return;
        const current = Diary.raw(), pending = jget("vdoh-drafts", {});
        if (current[date] || pending[diaryDraftId(date)]) {
          toast("За эту дату уже есть новая запись или черновик. Отмена не заменит их.");
          return;
        }
        current[date] = entry;
        if (draft) pending[diaryDraftId(date)] = draft;
        if (mineTransaction({ "vdoh-diary": JSON.stringify(current), "vdoh-drafts": JSON.stringify(pending) })) {
          restored = true;
          renderMine(mine.page);
        }
      } });
    });
    const form = $("[data-diary-form]", host);
    if (form) {
      const session = mine.editor;
      $("#diaryNote", form).value = diaryString(session.value, "n");
      $("#diaryOwn", form).value = diaryString(session.value, "ownFeeling");
      const saveDraft = () => {
        session.value.n = $("#diaryNote", form).value;
        session.value.ownFeeling = $("#diaryOwn", form).value;
        session.sleepInput = $("#diarySleep", form).value;
        session.dirty = true;
        const drafts = jget("vdoh-drafts", {});
        drafts[diaryDraftId(session.date)] = { v: 1, t: Date.now(), value: session.value, sleepInput: session.sleepInput, clearSleep: session.clearSleep };
        const ok = mineSave("vdoh-drafts", drafts);
        $("[data-diary-draft]", form).textContent = ok ? "Черновик сохранён на этом устройстве. Запись ещё не изменена." : "Черновик не сохранён. Оставь этот экран открытым и попробуй ещё раз.";
        return ok;
      };
      if (typeof session.sleepInput === "string") $("#diarySleep", form).value = session.sleepInput;
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        $("[data-diary-save]", form).click();
      });
      form.addEventListener("input", (e) => {
        if (e.target.id !== "diaryDate") saveDraft();
      });
      const select = (attr, field, numeric = false) => $$(attr, form).forEach((b) => b.addEventListener("click", () => {
        const value = numeric ? +b.dataset[field === "m" ? "dm" : "de"] : b.dataset.df;
        if (field === "feelings") {
          const list = diaryFeelings(session.value);
          session.value.feelings = list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
          b.setAttribute("aria-pressed", String(session.value.feelings.includes(value)));
        } else {
          session.value[field] = session.value[field] === value ? null : value;
          $$(attr, form).forEach((x) => x.setAttribute("aria-pressed", String(+x.dataset[field === "m" ? "dm" : "de"] === session.value[field])));
          if (field === "m") $("[data-dl]", form).textContent = diaryMood(session.value) !== null ? MOOD7.find(([v]) => v === session.value.m)[1] : "От «тяжело» до «через край»";
        }
        saveDraft();
      }));
      select("[data-dm]", "m", true);
      select("[data-de]", "energy", true);
      select("[data-df]", "feelings");
      $$("[data-db]", form).forEach((b) => b.addEventListener("click", () => {
        const field = b.dataset.db, value = +b.dataset.da;
        session.value[field] = diaryAnswer(session.value, field) === value ? null : value;
        $$("[data-db]", form).filter((x) => x.dataset.db === field).forEach((x) => x.setAttribute("aria-pressed", String(+x.dataset.da === session.value[field])));
        saveDraft();
      }));
      $("[data-diary-clear-sleep]", form)?.addEventListener("click", () => {
        delete session.value.s;
        session.clearSleep = true;
        $("[data-diary-old-sleep]", form).remove();
        saveDraft();
      });
      $("#diaryDate", form).addEventListener("change", async () => {
        const date = $("#diaryDate", form).value;
        if (!diaryValidDate(date) || date > dayKey()) {
          $("#diaryDate", form).value = session.date;
          toast("Выбери сегодняшнюю или прошедшую дату.");
          return;
        }
        if (date === session.date) return;
        if (session.dirty && !saveDraft()) {
          $("#diaryDate", form).value = session.date;
          return;
        }
        if (jget("vdoh-drafts", {})[diaryDraftId(date)] && !await askConfirm("За эту дату есть черновик. Продолжить его редактирование?", "Продолжить черновик", true)) {
          $("#diaryDate", form).value = session.date;
          return;
        }
        if (mine.editor !== session) return;
        mine.editor = null;
        mineGo(diaryURL(date) + "edit/");
      });
      $("[data-diary-cancel]", form).addEventListener("click", () => mineBack(session.saved ? diaryURL(session.date) : "/moe/diary/"));
      $("[data-diary-save]", form).addEventListener("click", () => {
        const input = $("#diarySleep", form).value.trim().replace(",", "."), error = $("[data-diary-error]", form);
        if (input && (!/^\d{1,2}(?:\.\d+)?$/.test(input) || !diaryNumber(input, 0, 24) || +input * 2 % 1 !== 0)) {
          error.textContent = "Укажи сон от 0 до 24 часов с шагом 0,5.";
          $("#diarySleep", form).focus();
          return;
        }
        const v = { ...session.value, n: $("#diaryNote", form).value, ownFeeling: $("#diaryOwn", form).value };
        if (input) {
          v.sleepHours = +input;
          delete v.s;
        } else {
          delete v.sleepHours;
          if (session.clearSleep) delete v.s;
        }
        if (diaryMood(v) === null && diaryEnergy(v) === null && !diaryFeelings(v).length && !v.n.trim() && !v.ownFeeling.trim() && diaryHours(v) === null && !diaryLegacySleep(v) && !diaryString(v, "foodWater").trim() && diaryAnswer(v, "foodAnswer") === null && diaryAnswer(v, "waterAnswer") === null) {
          error.textContent = "Отметь состояние или добавь пару слов.";
          return;
        }
        const all = Diary.raw(), drafts = jget("vdoh-drafts", {});
        all[session.date] = { ...all[session.date] || {}, ...v, t: Date.now(), v: 2 };
        if (!input) delete all[session.date].sleepHours;
        if (input || session.clearSleep) delete all[session.date].s;
        delete drafts[diaryDraftId(session.date)];
        if (!mineTransaction({ "vdoh-diary": JSON.stringify(all), "vdoh-drafts": JSON.stringify(drafts) })) {
          error.textContent = "Не удалось сохранить. Ввод и прежняя запись оставлены.";
          return;
        }
        mine.editor = null;
        mineGo(diaryURL(session.date), true);
        toast("Запись сохранена.");
      });
    }
    if ($("[data-diary-stats]", host)) diaryRenderStats(host);
  }
  function diaryChartData() {
    const all = Diary.all(), now = /* @__PURE__ */ new Date(), days = [];
    for (let i = diaryStats.days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = dayKey(d);
      days.push({ key, e: all[key] });
    }
    const max = Object.values(all).reduce((v, e) => Math.max(v, diaryHours(e) || 0), 12);
    return { days, max: Math.ceil(max / 2) * 2 };
  }
  function diaryChartHTML(days, max, width) {
    const W = Math.max(280, Math.round(width || 400)), left = diaryStats.visible.mood ? 36 : diaryStats.visible.energy ? 88 : 12, right = W - (diaryStats.visible.sleep ? 36 : 12), top = 30, bottom = 232, x = (i) => left + i * (right - left) / (days.length - 1), y = (v, lo, hi) => bottom - (v - lo) / (hi - lo) * (bottom - top);
    const axes = [3, 0, -3].map((v) => `<line x1="${left}" x2="${right}" y1="${y(v, -3, 3)}" y2="${y(v, -3, 3)}" class="dchart-grid"/>${diaryStats.visible.mood ? `<text x="${left - 10}" y="${y(v, -3, 3) + 4}" text-anchor="end">${v > 0 ? "+" + v : v < 0 ? "−" + -v : 0}</text>` : diaryStats.visible.energy ? `<text x="${left - 6}" y="${y(v, -3, 3) + 4}" text-anchor="end">${ENERGY[(v + 3) / 3].toLowerCase()}</text>` : ""}${diaryStats.visible.sleep ? `<text x="${right + 10}" y="${y(v, -3, 3) + 4}">${(v + 3) / 6 * max}</text>` : ""}`).join("");
    const series = [["mood", (e) => diaryMood(e), (v) => y(v, -3, 3)], ["energy", (e) => diaryEnergy(e), (v) => y(v, 0, 2)], ["sleep", (e) => diaryHours(e), (v) => y(v, 0, max)]].filter(([key]) => diaryStats.visible[key]).map(([key, read, yy]) => {
      let connected = false, path = "", marks = "";
      days.forEach((d, i) => {
        const value = read(d.e);
        if (value === null) {
          connected = false;
          return;
        }
        const px = x(i).toFixed(2), py = yy(value).toFixed(2);
        path += (connected ? "L" : "M") + px + " " + py;
        connected = true;
        marks += key === "mood" ? `<circle cx="${px}" cy="${py}" r="4"/>` : key === "energy" ? `<rect x="${x(i) - 3.5}" y="${yy(value) - 3.5}" width="7" height="7"/>` : `<path d="M${px} ${yy(value) - 5}l5 5-5 5-5-5Z"/>`;
      });
      return `<g class="dchart-series dchart-${key}" data-chart-series="${key}"><path class="dchart-line" d="${path}"/>${marks}</g>`;
    }).join("");
    const selected = Math.max(0, days.findIndex((d) => d.key === diaryStats.date));
    return `<svg class="dchart" viewBox="0 0 ${W} 280" role="img" aria-label="Настроение, силы и сон по датам. Подробности выбранного дня под графиком." data-chart-sleep-max="${max}" data-chart-width="${W}">${axes}${diaryStats.visible.mood ? `<text x="${left}" y="15">Настроение</text>` : diaryStats.visible.energy ? `<text x="${left}" y="15">Силы</text>` : ""}${diaryStats.visible.sleep ? `<text x="${right}" y="15" text-anchor="end">Сон, ч</text>` : ""}${series}<line class="dchart-guide" x1="${x(selected)}" x2="${x(selected)}" y1="${top}" y2="${bottom}"/>${days.map((d, i) => i === 0 || i === days.length - 1 || (days.length === 7 ? i % 2 === 0 : (days.length - 1 - i) % 7 === 0 && i > 2) ? `<text x="${x(i)}" y="261" text-anchor="${i === 0 ? "start" : i === days.length - 1 ? "end" : "middle"}">${d.key.slice(8)}.${d.key.slice(5, 7)}</text>` : "").join("")}<rect data-chart-hit x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" fill="transparent"/></svg>`;
  }
  window.addEventListener("resize", () => {
    const host = $("[data-diary]", mine.page);
    if (host && $('[data-diary-panel="stats"]', host)?.hidden === false && $("[data-diary-stats]", host)) diaryRenderStats(host);
  });
  function diaryDayHTML(e, active) {
    return `<h3>${esc(diaryLabel(diaryStats.date, true))}</h3>${!e ? "<p>Нет записи</p>" : active ? `<dl>${diaryStats.visible.mood ? `<div><dt>Настроение</dt><dd>${diaryMood(e) !== null ? esc(capFirst(MOOD7.find(([v]) => v === diaryMood(e))[1])) : "Не отмечено"}</dd></div>` : ""}${diaryStats.visible.energy ? `<div><dt>Силы</dt><dd>${diaryEnergy(e) !== null ? ENERGY[diaryEnergy(e)] : "Не отмечено"}</dd></div>` : ""}${diaryStats.visible.sleep ? `<div><dt>Сон</dt><dd>${esc(diarySleepText(e) || "Не отмечено")}${diaryLegacySleep(e) && diaryHours(e) === null ? " (ранняя отметка диапазоном)" : ""}</dd></div>` : ""}</dl>` : ""}`;
  }
  function diaryRenderStats(host) {
    const target = $("[data-diary-stats]", host), { days, max } = diaryChartData();
    if (!days.some((d) => d.key === diaryStats.date)) diaryStats.date = days[days.length - 1].key;
    const active = Object.values(diaryStats.visible).some(Boolean), e = days.find((d) => d.key === diaryStats.date)?.e;
    const legends = [["mood", "Настроение", "От −3 до +3; 0 — нормально"], ["energy", "Силы", "Мало — низ, достаточно — середина, много — верх"], ["sleep", "Сон", "Продолжительность в часах; шкала справа"]];
    target.innerHTML = `<div class="seg diary-period" role="group" aria-label="Период статистики">${[[7, "7 дней"], [30, "Месяц"]].map(([n, label]) => `<button type="button" data-diary-period="${n}" aria-pressed="${diaryStats.days === n}">${label}</button>`).join("")}</div><p class="sh-note">${esc(diaryLabel(days[0].key))} — ${esc(diaryLabel(days[days.length - 1].key))}</p>${active && days.some((d) => d.e) ? diaryChartHTML(days, max, target.getBoundingClientRect().width) : active ? '<p class="sh-note">График появится после записей.</p>' : '<p class="diary-chart-empty">Включи линии в легенде</p>'}<div class="diary-legend">${legends.map(([k, title, note]) => `<label class="switch"><span class="diary-legend-copy"><b><svg class="dchart-${k}" viewBox="0 0 46 14" aria-hidden="true"><path class="dchart-line" d="M2 7H44"/>${k === "mood" ? '<circle cx="23" cy="7" r="4"/>' : k === "energy" ? '<rect x="19.5" y="3.5" width="7" height="7"/>' : '<path d="M23 2l5 5-5 5-5-5Z"/>'}</svg>${title}</b><small>${note}</small></span><input type="checkbox" data-diary-line="${k}"${diaryStats.visible[k] ? " checked" : ""}><span class="track" aria-hidden="true"></span></label>`).join("")}</div><p class="sh-note">У линий разные шкалы. Совпадение по высоте не означает одинаковые значения.</p><label for="diaryDay">Выбрать день</label><input id="diaryDay" class="diary-day-slider" type="range" min="0" max="${days.length - 1}" value="${days.findIndex((d) => d.key === diaryStats.date)}" step="1" aria-valuetext="${esc(diaryLabel(diaryStats.date, true))}"><section class="diary-day-values" aria-live="polite">${diaryDayHTML(e, active)}</section>${!days.some((d) => d.e) ? '<p class="sh-note">За этот период записей нет.</p>' : ""}`;
    const focusRender = (selector, update) => {
      update();
      diaryRenderStats(host);
      $(selector, host)?.focus({ preventScroll: true });
    };
    $$("[data-diary-period]", target).forEach((b) => b.addEventListener("click", () => focusRender(`[data-diary-period="${b.dataset.diaryPeriod}"]`, () => diaryStats.days = +b.dataset.diaryPeriod)));
    $$("[data-diary-line]", target).forEach((b) => {
      b.checked = diaryStats.visible[b.dataset.diaryLine];
      b.addEventListener("change", () => focusRender(`[data-diary-line="${b.dataset.diaryLine}"]`, () => diaryStats.visible[b.dataset.diaryLine] = b.checked));
    });
    const choose = (index) => {
      const day = days[Math.max(0, Math.min(days.length - 1, index))];
      diaryStats.date = day.key;
      const slider = $("#diaryDay", target);
      slider.value = String(days.indexOf(day));
      slider.setAttribute("aria-valuetext", diaryLabel(day.key, true));
      $(".diary-day-values", target).innerHTML = diaryDayHTML(day.e, active);
      const svg = $(".dchart", target);
      if (svg) {
        const guide = $(".dchart-guide", svg), hit = $("[data-chart-hit]", svg), x = +hit.getAttribute("x") + days.indexOf(day) * +hit.getAttribute("width") / (days.length - 1);
        guide.setAttribute("x1", x);
        guide.setAttribute("x2", x);
      }
    };
    $("#diaryDay", target).addEventListener("input", (e2) => choose(+e2.target.value));
    $("[data-chart-hit]", target)?.addEventListener("click", (e2) => {
      const svg = $(".dchart", target), rect = svg.getBoundingClientRect(), hit = $("[data-chart-hit]", svg), px = (e2.clientX - rect.left) / rect.width * +svg.dataset.chartWidth;
      choose(Math.round((px - +hit.getAttribute("x")) / +hit.getAttribute("width") * (days.length - 1)));
    });
  }
  function diaryRecommendationFilter(e, extra = []) {
    const mapping = { anxious: "anxiety", angry: "anger" };
    const feel = [...new Set([...diaryFeelings(e).map((k) => mapping[k] || k), ...extra].filter((k) => FEEL.some(([id]) => id === k)))];
    if (diaryEnergy(e) === 0 && !feel.includes("tired")) feel.push("tired");
    const needs = diaryHours(e) === null && !diaryLegacySleep(e) || diaryAnswer(e, "foodAnswer") === null || diaryAnswer(e, "waterAnswer") === null;
    return { feel, want: diaryFeelings(e).includes("calm") ? ["calm"] : [], include: needs ? ["needs"] : [] };
  }
  function diaryRecommend() {
    const e = Diary.all()[dayKey()];
    if (!e) return;
    const filter = diaryRecommendationFilter(e), go = (q) => goPraktiki({ pick: q });
    if (filter.feel.length || filter.want.length) {
      go(filter);
      return;
    }
    openPop("Что сейчас ближе?", `<p class="sh-note">Выбери состояние для подбора практик. Запись дневника не изменится.</p><div class="seg">${FEEL.map(([k, label]) => `<button type="button" class="chip" data-diary-rec="${k}" aria-pressed="false">${esc(label)}</button>`).join("")}</div><div class="pop-foot">${mineButton("data-diary-rec-show", "Показать подходящие практики", true)}</div>`, (host) => {
      const chosen = /* @__PURE__ */ new Set();
      $$("[data-diary-rec]", host).forEach((b) => b.addEventListener("click", () => {
        const k = b.dataset.diaryRec;
        if (chosen.has(k)) chosen.delete(k);
        else chosen.add(k);
        b.setAttribute("aria-pressed", chosen.has(k));
      }));
      $("[data-diary-rec-show]", host).addEventListener("click", () => closePop(false, () => go(diaryRecommendationFilter(e, [...chosen]))));
    });
  }

  // app/mine/render.js
  function renderMine(host) {
    const parts = mine.path.replace(/^\/moe\//, "").split("/").filter(Boolean);
    const page = parts[0] || "", group = parts[1], ref = parts[2], mode = parts[3];
    const view = mineViews.get(history.state?.moeId) || {};
    let title = "Моё", lead = "", html = "", back = page ? "/moe/" : "";
    const actions = [];
    const bind = (selector, fn) => actions.push([selector, fn]);
    const empty = (t, d, action) => `<div class="mine-empty"><h2>${t}</h2><p class="sh-lead">${d}</p>${action}</div>`;
    const dated = (x) => `<p class="saved-date">${mineDate(x?.t)}</p>`;
    const add = (pid, text) => mineLaunch(pid, text);
    if (!page) {
      html = `<p class="mine-private"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/></svg>Хранится только на этом устройстве</p><nav aria-label="Личные разделы">` + mineLink("/moe/diary/", "Дневник настроения", "Записи о твоём состоянии", "diary") + mineLink("/moe/history/", "История", "Результаты тестов", "history") + mineLink("/moe/saved/", "Сохранённое", "Письма, планы и находки из практик", "saved") + mineLink("/moe/notes/", "Заметки", "Твои личные записи", "notes") + mineLink("/praktiki/", "Избранное", "Перейти к практикам", "favorites", "", 'data-go-shelf="fav"') + mineLink("/moe/data/", "Управление данными", "Перенос и удаление данных", "data") + "</nav>";
    } else if (page === "diary") {
      title = group === "history" ? "Все записи" : group === "new" ? "Новая запись" : ref === "edit" ? Diary.all()[group] ? "Редактирование записи" : "Новая запись" : diaryValidDate(group) ? `${diaryLabel(group)}, ${diaryWeekday(group)}` : group ? "Запись" : "Дневник";
      back = group ? "/moe/diary/" : "/moe/";
      html = `<div data-diary${!group ? ' class="diary-home"' : ""}>${safe(() => diaryHTML(group, ref, view), BROKEN)}</div>`;
    } else if (page === "history") {
      title = "История";
      const all = Results.all(), keys = Object.keys(all).filter((k) => all[k].length && (Object.hasOwn(TESTS, k) || k === "needs")).sort((a, b) => Math.max(...all[b].map((x) => x.t)) - Math.max(...all[a].map((x) => x.t)));
      const testTitle = (k) => TESTS[k]?.title || "Чекап потребностей";
      const interpretation = (k, x) => TESTS[k] ? levelBy(TESTS[k].levels, x.v) : { title: `${x.v} из 12 в порядке`, text: "Сохранён итоговый балл чекапа потребностей." };
      const result = (k, x) => {
        const level = interpretation(k, x);
        return `<p class="sh-note">${esc(TESTS[k]?.horizon || "На момент прохождения")}</p>${dated(x)}<p class="mine-score">${esc(x.v)} <span>балл</span></p><h2>${esc(level.title)}</h2>${mineText(level.text)}${level.care ? mineText(level.care) : ""}`;
      };
      if (group && Object.hasOwn(all, group) && (Object.hasOwn(TESTS, group) || group === "needs") && all[group]?.length) {
        title = testTitle(group);
        back = "/moe/history/";
        const list = all[group];
        if (ref === "compare" && list.length > 1) {
          title = "Сравнение";
          lead = testTitle(group);
          html = `<p class="sh-note">Сравниваются результаты одного теста. Дата и балл сохранены; расшифровка восстановлена по текущему тексту теста.</p><div class="mine-compare">${[0, 1].map((n) => `<label>${n ? "Позже" : "Раньше"}<select class="field" data-compare="${n}">${list.map((x, i) => `<option value="${i}" ${i === list.length - 2 + n ? "selected" : ""}>${mineDate(x.t)} · ${x.v}</option>`).join("")}</select></label>`).join("")}</div><div data-comparison></div>`;
          bind("[data-compare]", () => {
            const selects = $$("[data-compare]", host), a = +selects[0].value, b = +selects[1].value;
            selects.forEach((s, i) => $$("option", s).forEach((o) => {
              o.disabled = +o.value === +selects[1 - i].value;
            }));
            if (a === b) {
              $("[data-comparison]", host).textContent = "Выбери разные результаты.";
              return;
            }
            const [early, late] = [list[a], list[b]].sort((x, y) => x.t - y.t), diff = late.v - early.v;
            $("[data-comparison]", host).innerHTML = `<div class="mine-compare"><section>${result(group, early)}</section><section>${result(group, late)}</section></div><p class="mine-delta">${diff ? `Балл ${diff > 0 ? "вырос" : "снизился"} на ${Math.abs(diff)}` : "Балл не изменился"}</p><p class="sh-note">Это изменение результатов теста. Оно само по себе не говорит об улучшении или ухудшении здоровья.</p>`;
          });
        } else {
          const x = list.find((x2, i) => mineRecordRef(x2, i) === ref);
          html = x ? result(group, x) + '<p class="sh-note">Расшифровка восстановлена по текущему тексту теста. Ответы на вопросы не сохранены.</p>' + (TESTS[group] ? mineAway(`/testy/${TESTS[group].slug}/`, "Пройти ещё раз") : add("needs", "Пройти ещё раз")) : empty("Результат не найден", "Возможно, он был удалён.", mineAway("/moe/history/", "В историю"));
        }
      } else if (keys.length) {
        html = keys.map((k) => {
          const list = all[k].map((x, i) => ({ x, i })).sort((a, b) => b.x.t - a.x.t);
          return `<section class="mine-history-group"><h2>${esc(testTitle(k))}</h2>${list.slice(0, 3).map(({ x, i }) => mineLink(`/moe/history/${k}/${mineRecordRef(x, i)}/`, interpretation(k, x).title, `${mineDate(x.t)} · ${x.v} балл`, "needs")).join("")}${list.length > 3 ? `<details data-history="${k}" ${view.open?.includes(k) ? "open" : ""}><summary>Все результаты (${list.length})</summary>${list.slice(3).map(({ x, i }) => mineLink(`/moe/history/${k}/${mineRecordRef(x, i)}/`, interpretation(k, x).title, `${mineDate(x.t)} · ${x.v} балл`, "needs")).join("")}</details>` : ""}${list.length > 1 ? mineLink(`/moe/history/${k}/compare/`, "Сравнить результаты", "", "needs") : ""}</section>`;
        }).join("");
      } else html = empty("Пока нет результатов", "Здесь появятся результаты пройденных тестов.", mineAway("/testy/", "Перейти к тестам"));
    } else if (page === "saved") {
      title = "Сохранённое";
      const block = MINE_BLOCKS.find((b) => b.key === group);
      if (!group) {
        const blocks = MINE_BLOCKS.filter((b) => mineCount(b) > 0 || b.key === "wave" && jget("vdoh-fund", 0));
        html = blocks.map((b) => mineLink(`/moe/saved/${b.key}/`, b.key === "letter" ? "Сохранённые письма" : b.key === "plan_" ? "План на трудные дни" : b.t, "", b.pid, mineCount(b))).join("");
        if (jget("vdoh-deferred", []).some((x) => !+x.sum)) html += mineLink("/moe/saved/tasks/", "Отложенные дела", "", "one", jget("vdoh-deferred", []).filter((x) => !+x.sum).length);
        if (!html) html = empty("Пока нет сохранённого", "Материалы из практик будут ждать тебя здесь.", mineAway("/praktiki/", "К практикам"));
      } else if (block || group === "tasks") {
        const b = block ? { ...block, pid: block.pid } : { key: "tasks", pid: "wave", t: "Отложенные дела" }, key = mineKey[group] || "vdoh-deferred";
        title = group === "letter" ? "Сохранённые письма" : group === "plan_" ? "План на трудные дни" : b.t;
        back = "/moe/saved/";
        if (group === "timeout_") {
          const material = jraw(key, null);
          if (material !== null && !validRecord(key, material)) {
            html = BROKEN + mineButton("data-delete-material", "Удалить повреждённый материал");
            bind("[data-delete-material]", () => mineDeleteMaterial(key));
          } else if (material) {
            lead = `Сохранено ${mineDate(material.t)}`;
            html = timeoutPlanHTML(material) + add(b.pid, "Составить заново") + mineButton("data-delete-plan", "Удалить план");
            bind("[data-delete-plan]", () => mineDeleteMaterial(key, "Удалить этот план?"));
          } else html = empty("Пока нет плана", "Составь его в практике «Тайм-аут».", add(b.pid, "Открыть практику"));
        } else if (["plan_", "support_"].includes(group)) {
          const material = jraw(key, null), draft = jget("vdoh-drafts", {})[group];
          if (material !== null && !validRecord(key, material)) {
            html = BROKEN + mineButton("data-delete-material", "Удалить повреждённый материал");
            bind("[data-delete-material]", () => mineDeleteMaterial(key));
          } else if (ref === "edit") {
            title = group === "support_" ? "Изменить карту" : "Изменить план";
            back = `/moe/saved/${group}/`;
            html = draft && !validDraft(group, draft) ? BROKEN + mineButton(`data-discard-draft="${group}"`, "Удалить повреждённый черновик") : mineEditor(group, key, material || {}, draft, actions);
          } else if (material) {
            lead = `Сохранено ${mineDate(material.t)}`;
            if (group === "plan_") html = planHTML(material).replace(/<div class="plan-part"><h3>Если совсем тяжело[\s\S]*?<\/div>/, "") + mineButton("data-share-plan", "Поделиться планом");
            else html = Object.entries(supportGroups).map(([k, t]) => material[k]?.filter(Boolean).length ? `<section class="mine-part"><h2>${t}</h2><ul>${material[k].filter(Boolean).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>` : "").join("");
            html += mineLink(`/moe/saved/${group}/edit/`, group === "support_" ? "Изменить карту" : "Изменить план", "", b.pid);
            if (draft) html += mineDraftBanner(group, `/moe/saved/${group}/edit/`);
            bind("[data-share-plan]", () => sharePlan(material));
          } else html = empty("Пока нет записи", "Создай материал в практике.", add(b.pid, "Открыть практику"));
        } else {
          const list = rawList(key), entries = list.map((x, i) => ({ x, i })).filter(({ x }) => !validRecord(key, x) || (group === "wave" ? +x.sum > 0 : group === "tasks" ? !+x.sum : true));
          entries.sort((a, c) => ["future_", "wave", "tasks"].includes(group) ? (+(a.x?.at || a.x?.until) > Date.now()) - (+(c.x?.at || c.x?.until) > Date.now()) || +(a.x?.at || a.x?.until) - +(c.x?.at || c.x?.until) : +(c.x?.t || 0) - +(a.x?.t || 0));
          const selected = entries.find(({ x, i }) => mineRecordRef(x, i) === ref);
          if (ref) {
            back = `/moe/saved/${group}/`;
            if (!selected) html = '<p class="sh-lead">Запись не найдена.</p>';
            else {
              const { x, i } = selected;
              lead = isObj(x) ? mineDate(x.t) : "";
              if (!validRecord(key, x)) html = BROKEN + mineButton(`data-delete="${i}"`, "Удалить повреждённую запись");
              else if (group === "future_") {
                title = x.at <= Date.now() ? "Письмо себе" : "Запечатанное письмо";
                html = `<p class="sh-lead">Открытие ${mineDate(x.at)}</p>${x.at <= Date.now() ? mineText(x.text) + mineButton(`data-delete="${i}"`, "Удалить письмо") : '<p class="sh-note">До даты открытия текст письма скрыт.</p>'}`;
              } else if (group === "dump_") {
                title = "Выгрузка мыслей";
                const rows = x.items || [], legacy = rows.some((v) => v.q), fi = rows.find((v) => v.first);
                if (legacy) html = DUMP.q.map(([q, name, sub]) => rows.some((v) => v.q === q) ? `<section class="mine-part"><h2>${name} <small>${sub}</small></h2><ol class="ts-list">${rows.filter((v) => v.q === q).map((v) => dumpItem(v)).join("")}</ol></section>` : "").join("");
                else html = (fi ? `<div class="tr-card tr-now dm-first"><h3>Начни с этого · ${esc(dumpLabel(DUMP.w, fi.w).toLowerCase())}</h3><p>${esc(fi.s || fi.t)}</p>${fi.s ? `<small>Из мысли: «${esc(fi.t)}»</small>` : ""}</div>` : "") + DUMP.k.map(([k, name]) => {
                  const list2 = rows.filter((v) => v.k === k);
                  return list2.length ? dumpPlate(k, name, list2) : "";
                }).join("");
                html += (+x.o ? `<p class="sh-note">Отпущено (не сохранено): ${+x.o}.</p>` : "") + mineButton(`data-delete="${i}"`, "Удалить");
              } else if (group === "order_") {
                title = "Список дел";
                const rows = x.items.map(tsFromRecord);
                html = `<h2 class="mini-h">Порядок действий</h2>${tsCards(rows.filter((r) => !r.later))}${rows.some((r) => r.later) ? `<h2 class="mini-h">Можно отложить</h2>${tsCards(rows.filter((r) => r.later))}` : ""}<h2 class="mini-h">Матрица дел</h2>${tsMatrix(rows)}` + mineButton(`data-delete="${i}"`, "Удалить");
              } else if (group === "draw_") html = (typeof x.n === "string" && x.n ? `<h2>${esc(x.n)}</h2>` : "") + mineDrawing(x) + `<a class="btn btn-primary btn-wide" href="${mineImage(x.img)}" download="vdoh-drawing-${+x.t || 0}.jpg">Сохранить на устройство</a>` + mineButton(`data-delete="${i}"`, "Удалить рисунок");
              else if (group === "letter") {
                title = x.to || "Письмо";
                html = `<div class="paper lp paper-mine" data-paper><div class="lp-ruled lp-body">${paperHTML(x.text, x.line)}</div></div>` + mineButton(`data-burn="${i}"`, "Сжечь", true) + mineButton(`data-delete="${i}"`, "Удалить письмо");
              } else if (group === "grief_") {
                title = x.who || "Письмо";
                html = mineText(x.text) + mineButton(`data-delete="${i}"`, "Удалить письмо");
              } else if (group === "thoughts") html = [["sit", "Ситуация"], ["th", "Мысль"], ["feel", "Чувство"], ["before", "Сила чувства до"], ["after", "Сила чувства после"], ["belief", "Вера в мысль до"], ["dist", "Шаблоны мышления"], ["pro", "Факты за"], ["con", "Факты против"], ["bal", "Взвешенный взгляд"], ["belief2", "Вера в мысль после"]].map(([k, t]) => x[k] !== void 0 && x[k] !== "" && !(Array.isArray(x[k]) && !x[k].length) ? `<section class="mine-part"><h2>${t}</h2>${mineText(Array.isArray(x[k]) ? x[k].join("\n") : x[k])}</section>` : "").join("") + mineButton(`data-delete="${i}"`, "Удалить");
              else if (group === "bodymap") html = `<div class="mine-bodymaps">${[false, true].map((back2) => figureSVG({ back: back2, zones: Object.keys(x.m || {}) }).replace(/class="zone"/g, 'class="zone marked"').replace(/ role="button" tabindex="0" aria-label="[^"]*"/g, "")).join("")}</div>` + Object.entries(x.m || {}).map(([z, t]) => mineText(`${ZONES[z]?.n || z} — ${[].concat(t).join(", ")}`)).join("") + mineButton(`data-delete="${i}"`, "Удалить");
              else if (group === "values") html = `<h2>${esc(x.focus || x.sphere || "Без фокуса")}</h2>${x.focus && x.sphere ? `<p class="saved-date">${esc(x.sphere)}</p>` : ""}${mineText(x.step || "Шаг не указан")}${mineRadar(x)}` + mineButton(`data-delete="${i}"`, "Удалить");
              else html = mineText(JSON.stringify(x));
              bind("[data-delete]", () => mineDelete(key, i, true, () => mineBack(back)));
              bind("[data-burn]", () => {
                const paper = $("[data-paper]", host);
                if (!paper) return;
                $$("[data-burn], [data-delete]", host).forEach((b2) => {
                  b2.hidden = true;
                });
                setTimeout(() => {
                  const list2 = rawList(key);
                  if (!isObj(list2[i]) || list2[i].t !== x.t) return;
                  mineDelete(key, i, false, () => mineBack(back));
                }, burnPaper(paper));
              });
            }
          } else {
            if (group === "future_") lead = "Твои письма себе. До даты открытия текст письма скрыт.";
            if (group === "wave") html += `<p class="mine-score">${jget("vdoh-fund", 0).toLocaleString("ru-RU")} ₽</p><p class="sh-note">Сумма покупок, от которых ты отказалась</p>`;
            if (group === "draw_") html += `<div class="mine-gallery">${entries.map(({ x, i }) => `<a href="/moe/saved/${group}/${mineRecordRef(x, i)}/" data-moe="/moe/saved/${group}/${mineRecordRef(x, i)}/">${validRecord(key, x) ? mineDrawing(x) : BROKEN}<small>${validRecord(key, x) && x.n ? esc(x.n) + " · " : ""}${mineDate(x?.t)}</small></a>`).join("")}</div>`;
            else if (["voice", "ifthen_", "decision_", "wave", "tasks", "evening_"].includes(group)) {
              html += `<div data-good-list>${entries.map(({ x, i }) => {
                if (["vdoh-voice", "vdoh-ifthen", "vdoh-decisions"].includes(key) ? typeof x !== "string" : !validRecord(key, x)) return `<section class="mine-part">${BROKEN}${mineButton(`data-remove="${i}"`, "Удалить повреждённую запись")}</section>`;
                if (group === "voice" || group === "ifthen_" || group === "decision_") return `<section class="mine-part">${mineText(x)}<button class="link-btn" data-copy-phrase="${i}">Скопировать</button> <button class="link-btn" data-remove="${i}">Удалить</button></section>`;
                if (group === "evening_") return `<section class="mine-part"><p class="saved-date">${mineDate(x?.t)}${x.day ? " · " + esc(x.day) : ""}</p>${(x.done || []).map(mineText).join("")}${x.tomorrow ? `<h2>Завтра</h2>${mineText(x.tomorrow)}` : ""}${x.morning ? `<h2>Утром</h2>${mineText(x.morning)}` : ""}${x.kind ? `<h2>Доброе слово себе</h2>${mineText(x.kind)}` : ""}<button class="link-btn" data-remove="${i}">Удалить запись</button></section>`;
                return `<section class="mine-part"><h2>${esc(x.what || "Отложенное дело")}</h2>${group === "wave" ? `<p>${+x.sum} ₽</p>` : ""}<p class="saved-date">Окончание паузы ${mineDate(x.until)}</p>${x.until <= Date.now() ? `<div class="mine-equal">${mineButton(`data-purchase="${i}" data-skip="0"`, "Всё ещё нужно")}${mineButton(`data-purchase="${i}" data-skip="1"`, "Уже не нужно")}</div>` : ""}</section>`;
              }).join("")}</div>`;
              bind("[data-copy-phrase]", (el) => {
                navigator.clipboard?.writeText(list[+el.dataset.copyPhrase]).then(() => toast("Скопировано."), () => toast("Не получилось скопировать."));
              });
              bind("[data-remove]", (el) => mineDelete(key, +el.dataset.remove));
              bind("[data-purchase]", (el) => {
                const current = jget(key, []), index = +el.dataset.purchase, item = current[index], fund = jget("vdoh-fund", 0);
                if (!item) return;
                current.splice(index, 1);
                const change = el.dataset.skip === "1" ? +item.sum || 0 : 0;
                if (!mineTransaction({ [key]: JSON.stringify(current), "vdoh-fund": JSON.stringify(fund + change) })) return;
                renderMine(host);
                toast("Отмечено.", { label: "Отменить", run: () => {
                  const now = jget(key, []);
                  now.splice(Math.min(index, now.length), 0, item);
                  if (mineTransaction({ [key]: JSON.stringify(now), "vdoh-fund": JSON.stringify(jget("vdoh-fund", 0) - change) })) renderMine(host);
                } });
              });
            } else html += entries.map(({ x, i }) => validRecord(key, x) ? mineLink(`/moe/saved/${group}/${mineRecordRef(x, i)}/`, group === "future_" ? `Написано ${mineDate(x.t)}` : group === "letter" ? x.to || "Письмо" : group === "grief_" ? x.who || "Письмо" : group === "dump_" ? `Выгрузка · ${x.items.length} ${plural(x.items.length, ["мысль", "мысли", "мыслей"])}` : group === "order_" ? `Список · ${x.items.length} ${plural(x.items.length, ["дело", "дела", "дел"])}` : group === "thoughts" ? x.th : group === "values" ? `${x.focus || x.sphere || "Без фокуса"} · ${x.step || "Шаг не указан"}` : group === "bodymap" ? Object.entries(x.m || {}).map(([z, t]) => `${ZONES[z]?.n || z} — ${[].concat(t).join(", ")}`).join(", ") : "Запись", group === "future_" ? `${x.at <= Date.now() ? "Можно вернуться" : "Открытие"} · ${mineDate(x.at)}` : mineDate(x.t), b.pid) : mineLink(`/moe/saved/${group}/${mineRecordRef(x, i)}/`, "Повреждённая запись", "Открыть для удаления", b.pid)).join("");
            if (!entries.length && group !== "wave") html += '<p class="sh-lead">Пока нет записей. Новая запись появится после сохранения в практике.</p>';
            html += add(b.pid, { future_: "Написать ещё письмо", dump_: "Выгрузить ещё мысли", order_: "Разобрать новые дела", draw_: "Нарисовать ещё", thoughts: "Разобрать новую мысль", voice: "Добавить фразу", ifthen_: "Составить ещё план", decision_: "Решить ещё одну проблему", letter: "Написать ещё письмо", bodymap: "Создать новую карту", values: "Пройти ещё раз", wave: "Отложить ещё покупку" }[group] || "Открыть практику");
          }
        }
      } else html = "<p>Такого раздела нет.</p>";
    } else if (page === "notes") {
      title = "Заметки";
      const list = rawList("vdoh-notes"), note = list.find((x) => validRecord("vdoh-notes", x) && x.id === group), draftId = `note-${group || "new"}`;
      if (group === "new" || ref === "edit") {
        title = group === "new" ? "Новая заметка" : "Изменить заметку";
        back = note ? `/moe/notes/${note.id}/` : "/moe/notes/";
        const draft = jget("vdoh-drafts", {})[draftId];
        html = draft && !validDraft(draftId, draft) ? BROKEN + mineButton(`data-discard-draft="${draftId}"`, "Удалить повреждённый черновик") : mineEditor(draftId, "vdoh-notes", note || {}, draft, actions);
      } else if (note) {
        title = "Заметка";
        lead = `Изменено ${mineDate(note.updated || note.t)}`;
        back = "/moe/notes/";
        html = mineText(note.text) + `<div class="mine-note-actions">${mineButton(`data-moe="/moe/notes/${note.id}/edit/" data-focus-key="/moe/notes/${note.id}/edit/"`, ICON.edit + "Изменить")}${mineButton("data-delete-note", CLOSE_ICO + "Удалить")}</div>`;
        const draft = jget("vdoh-drafts", {})[draftId];
        if (draft) html += mineDraftBanner(draftId, `/moe/notes/${note.id}/edit/`);
        bind("[data-delete-note]", () => mineDelete("vdoh-notes", list.indexOf(note), true, () => mineBack("/moe/notes/")));
      } else {
        html = list.length ? '<div class="mine-notes-list">' + list.slice().sort((a, b) => (b?.updated || b?.t) - (a?.updated || a?.t)).map((x) => validRecord("vdoh-notes", x) ? mineLink(`/moe/notes/${x.id}/`, x.text, mineDate(x.updated || x.t), "notes") : BROKEN + mineButton(`data-remove-note="${list.indexOf(x)}"`, "Удалить повреждённую заметку")).join("") + "</div>" : empty("Пока нет заметок", "Здесь можно записать то, что хочется сохранить.", mineButton("data-new-note", "Новая заметка", true));
        bind("[data-remove-note]", (el) => mineDelete("vdoh-notes", +el.dataset.removeNote, true));
        if (list.length) html += mineButton("data-new-note", "Новая заметка", true);
        if (jget("vdoh-drafts", {})["note-new"]) html += mineDraftBanner("note-new", "/moe/notes/new/");
        bind("[data-new-note]", () => mineGo("/moe/notes/new/"));
      }
    } else if (page === "data") {
      title = "Управление данными";
      html = `<p class="sh-lead">Данные хранятся в этом браузере на этом устройстве. Для переноса сохрани копию в файл. Другой человек с доступом к устройству может увидеть записи. Локальные данные не зашифрованы.</p>${mineButton("data-export", "Сохранить в файл")}${mineButton("data-import", "Загрузить из файла")}<input type="file" accept="application/json,.json" data-file hidden><section class="mine-part"><h2>Скрытые практики</h2>${Hidden.list.map((id) => byId[id] ? `<p>${esc(byId[id].title)} <button class="link-btn" data-unhide="${id}">Вернуть</button></p>` : "").join("") || "<p>Скрытых практик нет.</p>"}</section><section class="mine-part"><h2>Удалить все данные</h2><p class="sh-note">Удалятся записи, черновики, избранное и настройки «Вдоха». Можно сначала сохранить копию. История браузера останется.</p>${mineButton("data-wipe", "Стереть все данные «Вдоха»")}</section>`;
      bind("[data-export]", mineExport);
      bind("[data-import]", () => $("[data-file]", host).click());
      bind("[data-wipe]", async () => {
        if (!await askConfirm("Стереть все данные «Вдоха» навсегда? Если нужна копия, нажми «Отмена» и сохрани в файл.", "Стереть всё")) return;
        try {
          for (const k of vdohKeys()) {
            localStorage.removeItem(k);
            if (localStorage.getItem(k) !== null) throw Error();
          }
          if (typeof sessionStorage !== "undefined") for (let i = sessionStorage.length - 1; i >= 0; i--) {
            const k = sessionStorage.key(i);
            if (k?.startsWith("vdoh-")) sessionStorage.removeItem(k);
          }
          if (window.caches) {
            for (const k of await caches.keys()) if (/^vdoh-/.test(k)) await caches.delete(k);
          }
          if (navigator.serviceWorker) {
            for (const r of await navigator.serviceWorker.getRegistrations()) if (new URL(r.active?.scriptURL || r.waiting?.scriptURL || r.installing?.scriptURL || location.origin).pathname === "/sw.js") await r.unregister();
          }
          toast("Данные «Вдоха» удалены.");
          location.replace("/moe/");
        } catch (e) {
          toast("Не удалось полностью удалить данные. Попробуй ещё раз.");
        }
      });
    } else html = '<p class="sh-lead">Такого раздела нет.</p>';
    const diarySurface = page === "diary" && group && group !== "history";
    host.innerHTML = `<div class="screen mine-screen">${back ? `<button type="button" class="mine-back" data-mine-back="${back}">${ICON.prev}Назад</button>` : ""}${diarySurface ? '<section class="diary-entry-screen">' : ""}<h1 class="sh-h" data-focus>${esc(title)}</h1>${lead ? `<p class="${page === "notes" ? "saved-date" : "sh-lead"}">${esc(lead)}</p>` : ""}${html}${diarySurface ? "</section>" : ""}</div>`;
    $$("button[data-moe]", host).forEach((el) => el.addEventListener("click", () => mineGo(el.dataset.moe)));
    $$("[data-go-shelf]", host).forEach((el) => el.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      goPraktiki({ shelf: el.dataset.goShelf });
    }));
    $$("[data-mine-back]", host).forEach((el) => el.addEventListener("click", () => mineBack(el.dataset.mineBack)));
    $$("[data-discard-draft]", host).forEach((el) => el.addEventListener("click", () => {
      const drafts = jget("vdoh-drafts", {});
      delete drafts[el.dataset.discardDraft];
      if (mineSave("vdoh-drafts", drafts)) renderMine(host);
    }));
    for (const [selector, fn] of actions) $$(selector, host).forEach((el) => el.addEventListener(selector === "[data-compare]" ? "change" : "click", () => fn(el)));
    const diary = $("[data-diary]", host);
    if (diary) bindDiary(diary, group, ref, view);
    if (page === "data") $("[data-file]", host).addEventListener("change", mineImport);
    if ($("[data-compare]", host)) actions.find(([s]) => s === "[data-compare]")[1]();
    if ($("[data-editor]", host)) mineBindEditor(host);
    if (view.y !== void 0) requestAnimationFrame(() => {
      window.scrollTo({ top: view.y, behavior: "instant" });
      if (view.focus) $$("[data-focus-key]", host).find((x) => x.dataset.focusKey === view.focus)?.focus({ preventScroll: true });
    });
  }
  var mineRecordRef = (x, i) => {
    if (isObj(x) && typeof x.id === "string" && /^[a-zA-Z0-9_-]+$/.test(x.id)) return x.id;
    let hash = 2166136261;
    for (const c of JSON.stringify(isObj(x) ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== "seen")) : x)) {
      hash ^= c.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return `r${isObj(x) ? +x.t || +x.at || +x.until || 0 : 0}-${(hash >>> 0).toString(36)}`;
  };
  var VALUE_SPHERES = [["Отношения и близкие", "Близкие"], ["Работа или учёба", "Дело"], ["Забота о себе", "Забота о себе"], ["Отдых и увлечения", "Отдых"], ["Развитие и смыслы", "Смыслы"]];
  var VALUE_SPHERES_OLD = ["Близкие", "Работа и учёба", "Здоровье", "Отдых и радость", "Рост и смыслы"];
  function mineRadar(x) {
    const v = Array.isArray(x.r) ? x.r : Array.isArray(x.v) ? x.v : [], vals = Array.isArray(x.vals) ? x.vals : null, names = vals ? VALUE_SPHERES.map((a) => a[0]) : VALUE_SPHERES_OLD, short = vals ? VALUE_SPHERES.map((a) => a[1]) : VALUE_SPHERES_OLD;
    if (!v.length && !vals) return "";
    const rs = names.map((_, i) => v[i] === null || v[i] === void 0 ? null : Math.max(0, Math.min(10, +v[i] || 0)));
    const rows = names.map((n, i) => `<li>${esc(n)}: ${rs[i] === null ? vals && !(vals[i] || []).length ? "Пропущено" : "Без оценки" : rs[i] + " из 10"}${vals && (vals[i] || []).length ? `<br><small>${esc(vals[i].join(" · "))}</small>` : ""}</li>`).join("");
    return valuesCompass(rs, short, vals ? names.indexOf(x.sphere) : -1, -1, true) + `<ul>${rows}</ul>`;
  }
  var mineDraftBanner = (id, path) => `<aside class="mine-draft"><p>Есть незавершённое редактирование.</p>${mineLink(path, "Продолжить редактирование", "", "letter")}<button class="link-btn" data-discard-draft="${id}">Удалить черновик</button></aside>`;
  function mineEditor(id, key, material, draft, actions) {
    const value = draft?.value || JSON.parse(JSON.stringify(material));
    let fields = "";
    if (key === "vdoh-notes") fields = `<textarea id="mineNote" class="field" aria-label="Текст заметки" data-note-text rows="10">${esc(value.text || "")}</textarea>`;
    else {
      const groups = id === "plan_" ? mineGroups : supportGroups;
      fields = Object.entries(groups).map(([k, t]) => `<section class="mine-part"><h2>${t}</h2>${k === "why" ? `<textarea class="field" data-editor-why rows="4">${esc(value.why || "")}</textarea>` : `<div data-editor-list="${k}">${(value[k] || []).map((x, i) => mineEditorRow(k, x, i)).join("")}</div><button class="link-btn" data-editor-add="${k}">Добавить ${k === "items" ? "дело" : "пункт"}</button>`}</section>`).join("");
    }
    return `<div data-editor data-draft-id="${id}" data-save-key="${key}" data-material-id="${esc(material.id || "")}">${fields}<p class="sh-note" data-draft-status>Материал обновится только после сохранения.</p>${mineButton("data-editor-save", key === "vdoh-notes" ? "Сохранить" : "Сохранить изменения", true)}</div>`;
  }
  var mineEditorRow = (k, x, i) => `<div class="mine-edit-row" data-editor-row data-done="${!!x?.done}" data-original="${i}"><input class="field" aria-label="${esc(k === "items" ? "Дело" : mineGroups[k] || supportGroups[k])}" value="${esc(isObj(x) ? x.t : x)}"><button type="button" class="icon-btn" data-editor-remove aria-label="Удалить пункт">${CLOSE_ICO}</button></div>`;
  function mineBindEditor(host) {
    const editor = $("[data-editor]", host), id = editor.dataset.draftId, key = editor.dataset.saveKey;
    const initial = jget("vdoh-drafts", {})[id]?.value || (key === "vdoh-notes" ? jget(key, []).find((x) => x.id === editor.dataset.materialId) || {} : jget(key, {}));
    const noteField = $("[data-note-text]", editor), whyField = $("[data-editor-why]", editor);
    if (noteField) noteField.value = initial.text || "";
    if (whyField) whyField.value = initial.why || "";
    const read = () => {
      if (key === "vdoh-notes") return { id: editor.dataset.materialId || "", text: $("[data-note-text]", editor).value };
      const material = jget(key, {}), v = { ...material };
      $$("[data-editor-list]", editor).forEach((box) => {
        v[box.dataset.editorList] = $$("[data-editor-row]", box).map((row) => box.dataset.editorList === "items" ? { t: $("input", row).value, done: row.dataset.done === "true" } : $("input", row).value);
      });
      if ($("[data-editor-why]", editor)) v.why = $("[data-editor-why]", editor).value;
      return v;
    };
    const session = { kind: "material", path: location.pathname, state: history.state, dirty: false };
    mine.editor = session;
    let persisted = JSON.stringify(read());
    const saveDraft = () => {
      const value = read(), drafts = jget("vdoh-drafts", {});
      drafts[id] = { v: 1, t: Date.now(), value };
      const ok = mineSave("vdoh-drafts", drafts);
      if (ok) persisted = JSON.stringify(value);
      session.dirty = JSON.stringify(value) !== persisted;
      $("[data-draft-status]", editor).textContent = ok ? "Черновик сохранён на этом устройстве. Материал ещё не изменён." : "Черновик не сохранён. Оставь этот экран открытым и попробуй ещё раз.";
      return ok;
    };
    editor.addEventListener("input", saveDraft);
    editor.addEventListener("click", (e) => {
      const add = e.target.closest("[data-editor-add]"), remove = e.target.closest("[data-editor-remove]");
      if (add) {
        const box = $$("[data-editor-list]", editor).find((x) => x.dataset.editorList === add.dataset.editorAdd);
        box.insertAdjacentHTML("beforeend", mineEditorRow(add.dataset.editorAdd, "", -1));
        $("input", box.lastElementChild).focus();
        saveDraft();
      } else if (remove) {
        remove.closest("[data-editor-row]").remove();
        saveDraft();
      }
    });
    $("[data-editor-save]", editor).addEventListener("click", () => {
      let v = read();
      if (key === "vdoh-notes") {
        if (!v.text.trim()) {
          toast("Добавь текст. Пустая заметка не сохранена.");
          return;
        }
        const notes = jget(key, []), i = notes.findIndex((x) => x.id === v.id), now = Date.now();
        v = { ...i >= 0 ? notes[i] : {}, ...v, id: v.id || `n${now}-${Math.random().toString(36).slice(2, 9)}`, v: 1, source: "note", t: i >= 0 ? notes[i].t : now, updated: now };
        if (i >= 0) notes[i] = v;
        else notes.unshift(v);
        const drafts = jget("vdoh-drafts", {});
        delete drafts[id];
        if (!mineTransaction({ [key]: JSON.stringify(notes), "vdoh-drafts": JSON.stringify(drafts) })) return;
        mine.editor = null;
        mineGo(`/moe/notes/${v.id}/`);
      } else {
        Object.keys(v).forEach((k) => {
          if (Array.isArray(v[k])) v[k] = v[k].filter((x) => isObj(x) ? String(x.t).trim() : String(x).trim());
        });
        v.t = Date.now();
        v.v = 1;
        v.source = id;
        const drafts = jget("vdoh-drafts", {});
        delete drafts[id];
        if (!mineTransaction({ [key]: JSON.stringify(v), "vdoh-drafts": JSON.stringify(drafts) })) return;
        mine.editor = null;
        mineBack(`/moe/saved/${id}/`);
      }
      toast("Сохранено.");
    });
  }
  async function mineExport() {
    const data = { app: "vdoh", v: 1, t: Date.now(), items: {} };
    vdohKeys().filter((k) => k !== "vdoh-focus-run" && k !== "vdoh-install-seen").forEach((k) => data.items[k] = store.get(k));
    const blob = new Blob([JSON.stringify(data)], { type: "application/json" }), name = `vdoh-moe-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
    try {
      if (window.showSaveFilePicker) {
        const handle = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: "JSON", accept: { "application/json": [".json"] } }] });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        toast("Файл сохранён.");
        return;
      }
      const file = typeof File === "function" ? new File([blob], name, { type: "application/json" }) : null;
      if (file && navigator.canShare?.({ files: [file] }) && /android|iphone|ipad/i.test(navigator.userAgent)) {
        await navigator.share({ files: [file], title: "Вдох — мои данные" });
        return;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
      toast("Запрошено скачивание. Проверь файл в загрузках браузера.");
    } catch (e) {
      if (e.name !== "AbortError") toast("Не получилось сохранить файл. Попробуй ещё раз.");
    }
  }
  function sharePlan(m) {
    const t = (h, l) => l && l.filter(Boolean).length ? `${h}:
${l.filter(Boolean).map((x) => "— " + x).join("\n")}

` : "";
    const text = `Мой план на трудные дни

${t("Мои ранние сигналы", m.signs)}${t("Что помогает", m.self)}${t("Кому позвонить", m.people)}${t("Специалисты", m.pros)}${t("Безопасность", m.safe)}${m.why ? "Ради чего держаться:\n" + m.why : ""}`;
    if (navigator.share) navigator.share({ title: "Мой план на трудные дни", text }).catch(() => {
    });
    else navigator.clipboard.writeText(text).then(() => toast("План скопирован — его можно отправить близкому или врачу."), () => toast("Не получилось скопировать."));
  }

  // app/mine/base.js
  var vdohKeys = () => {
    const k = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const x = localStorage.key(i);
        if (x && x.startsWith("vdoh-")) k.push(x);
      }
    } catch (e) {
    }
    return k;
  };
  var MINE_PATH = /^\/moe\/(?:[a-zA-Z0-9_-]+\/)*$/;
  var PRAKTIKI_GO_KEY = "vdoh-praktiki-go";
  var VIEWS_KEY = "vdoh-moe-views";
  var Hidden = idList("vdoh-hidden", { load: () => jget("vdoh-hidden", []), save: (v) => mineSave("vdoh-hidden", v) });
  var practiceHref = (pid) => byId[pid] ? `/praktiki/${byId[pid].slug}/` : "/praktiki/";
  var mineLaunch = (pid, text, primary = true) => `<a class="btn ${primary ? "btn-primary" : "btn-ghost"} btn-wide" href="${practiceHref(pid)}">${text}</a>`;
  var mineAway = (href, text, primary = true) => `<a class="btn ${primary ? "btn-primary" : "btn-ghost"} btn-wide" href="${href}">${text}</a>`;
  function goPraktiki(view) {
    mineSnapshot();
    try {
      sessionStorage.setItem(PRAKTIKI_GO_KEY, JSON.stringify(view));
    } catch (e) {
    }
    location.assign("/praktiki/");
  }
  function stripEveningLet() {
    try {
      const list = jraw("vdoh-evenings", null);
      if (!Array.isArray(list) || !list.some((x) => isObj(x) && "let" in x)) return;
      const raw = JSON.stringify(list.map((x) => {
        if (!isObj(x) || !("let" in x)) return x;
        const { let: _, ...rest } = x;
        return rest;
      }));
      localStorage.setItem("vdoh-evenings", raw);
    } catch (e) {
    }
  }
  function showMine() {
    stripEveningLet();
    mine.shown = history.state?.moeId ?? null;
    renderMine(mine.page);
  }
  function mineMeta() {
    const url = location.origin + mine.path;
    const link = $('link[rel="canonical"]');
    if (link) link.href = url;
    const og = $('meta[property="og:url"]');
    if (og) og.content = url;
  }
  function focusHeading() {
    const h = $("[data-focus]", mine.page);
    if (h) {
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
  }
  function mineRestore() {
    mine.path = location.pathname.replace(/index\.html$/, "");
    if (!history.state?.moeId) history.replaceState({ ...history.state || {}, vdoh: "mine", moeId: ++mine.seq }, "", location.href);
    showMine();
    mineMeta();
    focusHeading();
  }
  var mineText = (t) => `<p class="mine-text">${esc(t || "")}</p>`;
  var mineLink = (url, title, sub = "", pid = "support", count = "", attrs = `data-moe="${url}"`) => `<a class="mine-nav" href="${url}" data-focus-key="${url}" ${attrs}><span class="mine-icon" aria-hidden="true">${glyphSVG(MINE_GLYPH[pid] || GLYPH[pid] || GLYPH.support)}</span><span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>${count !== "" ? `<i>${esc(count)}</i>` : ""}${ICON.next}</a>`;
  var mineGroups = { signs: "Мои ранние сигналы", self: "Что помогает самостоятельно", people: "Кому позвонить или написать", pros: "Специалисты и службы", safe: "Как сделать обстановку безопаснее", why: "Ради чего держаться" };
  var supportGroups = { people: "Люди", places: "Места", acts: "Занятия", things: "Вещи" };
  function mineTransaction(items) {
    const before = Object.fromEntries(Object.keys(items).map((k) => [k, store.get(k)]));
    try {
      for (const [k, v] of Object.entries(items)) {
        localStorage.setItem(k, v);
        if (localStorage.getItem(k) !== v) throw Error();
      }
      return true;
    } catch (e) {
      for (const [k, v] of Object.entries(before)) {
        try {
          if (v === null) localStorage.removeItem(k);
          else localStorage.setItem(k, v);
        } catch (ignore) {
        }
      }
      toast("Не удалось записать данные. Прежние данные оставлены.");
      return false;
    }
  }
  function mineSnapshot() {
    const id = history.state?.moeId;
    if (id && id === mine.shown) mineViews.set(id, { y: window.scrollY || 0, focus: document.activeElement?.getAttribute("data-focus-key") || void 0, open: $$("details[open]", mine.page).map((x) => x.dataset.history).filter(Boolean), diaryLimit: +($("[data-diary-history]", mine.page)?.dataset.limit || 10) });
  }
  function loadViews() {
    try {
      const list = JSON.parse(sessionStorage.getItem(VIEWS_KEY));
      if (!Array.isArray(list)) return;
      for (const [id, v] of list.slice(-50)) {
        if (!Number.isFinite(id) || !isObj(v)) continue;
        mineViews.set(id, {
          y: Number.isFinite(v.y) && v.y > 0 ? v.y : 0,
          focus: typeof v.focus === "string" ? v.focus : void 0,
          open: Array.isArray(v.open) ? v.open.filter((x) => typeof x === "string") : [],
          diaryLimit: Number.isInteger(v.diaryLimit) && v.diaryLimit > 0 ? v.diaryLimit : 10
        });
      }
    } catch (e) {
    }
  }
  function saveViews() {
    mineSnapshot();
    try {
      sessionStorage.setItem(VIEWS_KEY, JSON.stringify([...mineViews].slice(-50)));
    } catch (e) {
    }
  }
  function mineGo(path, replace = false) {
    if (mine.editor?.dirty) {
      diaryAskLeave(() => mineGo(path, replace));
      return;
    }
    mine.editor = null;
    mineSnapshot();
    const state = { vdoh: "mine", moeId: ++mine.seq, moeParent: mine.path, moePosition: (+history.state?.moePosition || 0) + (replace ? 0 : 1) };
    history[replace ? "replaceState" : "pushState"](state, "", path);
    mine.path = path;
    showMine();
    mineMeta();
    window.scrollTo({ top: 0, behavior: "instant" });
    focusHeading();
  }
  function mineBack(path) {
    if (mine.editor?.dirty) {
      diaryAskLeave(() => mineBack(path));
      return;
    }
    mine.editor = null;
    if (history.state?.moeParent === path) history.back();
    else mineGo(path);
  }
  function bindMineLinks() {
    document.addEventListener("click", (e) => {
      const a = e.target.closest?.("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank" || a.hasAttribute("download")) return;
      let u;
      try {
        u = new URL(a.getAttribute("href"), location.href);
      } catch (err) {
        return;
      }
      if (u.origin !== location.origin || u.hash || u.search || !MINE_PATH.test(u.pathname)) return;
      e.preventDefault();
      const menu = $("#menu");
      if (menu?.classList.contains("open")) $("#burger")?.click();
      mineGo(u.pathname, u.pathname === mine.path);
    });
  }
  async function mineDelete(k, index, confirmDelete = false, after2) {
    if (confirmDelete && !await askConfirm("Удалить эту запись?", "Удалить")) return;
    const list = rawList(k), item = list[index];
    if (item === void 0) return;
    let restored = false;
    list.splice(index, 1);
    if (!mineSave(k, list)) return;
    if (after2) after2();
    else renderMine(mine.page);
    toast("Запись удалена.", { label: "Отменить", run: () => {
      if (restored) return;
      const current = rawList(k);
      current.splice(Math.min(index, current.length), 0, item);
      if (mineSave(k, current)) {
        restored = true;
        renderMine(mine.page);
      }
    } });
  }
  async function mineDeleteMaterial(key, ask = "Удалить этот повреждённый материал?") {
    if (!await askConfirm(ask, "Удалить")) return;
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return;
      localStorage.removeItem(key);
      if (localStorage.getItem(key) !== null) throw Error();
      renderMine(mine.page);
      let restored = false;
      toast("Материал удалён.", { label: "Отменить", run: () => {
        if (restored) return;
        try {
          if (localStorage.getItem(key) !== null) {
            toast("Новый материал уже сохранён. Отмена не заменит его.");
            return;
          }
        } catch (error) {
          toast("Не удалось прочитать данные. Попробуй ещё раз.");
          return;
        }
        if (mineTransaction({ [key]: raw })) {
          restored = true;
          renderMine(mine.page);
        }
      } });
    } catch (error) {
      toast("Не удалось удалить материал. Попробуй ещё раз.");
    }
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

  // pages/mine-page.js
  popLayer.push = (close) => pushBack("pop", close);
  popLayer.drop = (then) => dropBack("pop", then);
  $$("[data-mine]").forEach((a) => a.setAttribute("aria-current", "page"));
  loadViews();
  bindMineLinks();
  document.addEventListener("click", (e) => {
    const u = e.target.closest?.("[data-unhide]");
    if (u && mine.page.contains(u)) afterListChange(Hidden.set(u.dataset.unhide, false), () => toast("Снова будем предлагать эту практику."));
  });
  var refresh = () => {
    if (!mine.editor?.dirty) showMine();
  };
  Hidden.on(refresh);
  addEventListener("popstate", (e) => {
    if (diaryGuardPop(e)) return;
    const state = history.state;
    if (state?.vdohPage) return;
    if (state?.moeId && state.moeId === mine.shown && location.pathname === mine.path) return;
    mineRestore();
  });
  addEventListener("pagehide", saveViews);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveViews();
  });
  addEventListener("pageshow", (e) => {
    if (e.persisted) refresh();
  });
  mineRestore();
  setTimeout(() => {
    const due = jget("vdoh-future", []).filter((x) => x.at <= Date.now() && !x.seen);
    if (!due.length) return;
    jset("vdoh-future", jget("vdoh-future", []).map((x) => x.at <= Date.now() ? { ...x, seen: true } : x));
    toast("Пришло письмо из прошлого — от тебя же.", { label: "Прочитать", run: () => mineGo("/moe/saved/future_/") });
  }, 4200);
})();
