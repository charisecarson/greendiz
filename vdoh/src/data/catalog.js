export const ALL_PREVIEW_COUNT = 8;

export const FEEL = [
  ['anxiety', 'Тревога', 'тревога'], ['thoughts', 'Мысли по кругу', 'мысли по кругу'],
  ['tension', 'Напряжение в теле', 'напряжение'], ['tired', 'Нет сил', 'нет сил'],
  ['sleep', 'Не могу уснуть', 'бессонница'], ['anger', 'Злость', 'злость'],
  ['overload', 'Слишком много всего', 'перегруз'], ['focus', 'Трудно сосредоточиться', 'рассеянность'],
  ['procrast', 'Откладываю дела', 'откладываю'], ['selfcrit', 'Ругаю себя', 'самокритика'],
  ['guilt', 'Виновато или стыдно', 'вина, стыд'], ['hurt', 'Обидно', 'обида'],
  ['sad', 'Грустно, тяжело', 'грусть'], ['lonely', 'Одиноко', 'одиночество'],
  ['fog', 'Как в тумане', 'туман'], ['unclear', 'Не понимаю', 'непонятно, что со мной'],
  ['impulse', 'Импульсивность', 'импульсивность']
];
export const WANT = [
  ['calm', 'Спокойствие'], ['confident', 'Уверенность'], ['relax', 'Расслабление'], ['sleep', 'Сон'],
  ['clear', 'Ясная голова'], ['focus', 'Сосредоточенность'], ['energy', 'Бодрость'],
  ['understand', 'Понять, что со мной'], ['todo', 'Понять, что делать']
];
export const DO = [
  ['cbt', 'Разобраться с мыслями', 'КПТ'], ['dbt', 'Сильные эмоции', 'ДБТ'],
  ['observe', 'Наблюдать за собой', 'осознанность, ACT'], ['body', 'Тело и движение'], ['senses', 'Органы чувств'],
  ['rel', 'Отношения'], ['self', 'Поддержка себя', 'подход сострадания'],
  ['steps', 'Маленькие шаги', 'поведенческая активация'], ['write', 'Письмо и рисование'], ['breath', 'Дыхание']
];
export const SHELF_ORDER = ['tests', 'cbt', 'dbt', 'observe', 'body', 'senses', 'rel', 'self', 'steps', 'write', 'breath', 'sleep'];
export const PICKER_GROUPS = {
  feel: [
    ['Тревога и напряжение', ['anxiety', 'thoughts', 'tension', 'overload']],
    ['Силы, сон и внимание', ['tired', 'sleep', 'focus', 'procrast', 'fog']],
    ['Чувства и реакции', ['anger', 'selfcrit', 'guilt', 'hurt', 'sad', 'lonely', 'unclear', 'impulse']]
  ],
  want: [
    ['Отдых', ['calm', 'relax', 'sleep']],
    ['Силы и опора', ['confident', 'energy', 'focus']],
    ['Ясность', ['clear', 'understand', 'todo']]
  ],
  kinds: [
    ['Через тело', ['breath', 'body', 'senses']],
    ['Через внимание к себе', ['observe', 'cbt', 'dbt', 'self']],
    ['Через действие', ['steps', 'write', 'rel']]
  ]
};

export const GLYPH = {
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
