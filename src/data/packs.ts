import type { TaskCard, TaskPack, TaskType } from '../game/types';

function cardsFor(packId: string, type: TaskType, texts: string[]): TaskCard[] {
  return texts.map((text, index) => ({
    id: `${packId}-${type}-${index + 1}`,
    packId,
    type,
    text
  }));
}

function makePack(input: {
  id: string;
  name: string;
  tagline: string;
  accent: string;
  cards: TaskCard[];
}): TaskPack {
  return {
    id: input.id,
    name: input.name,
    tagline: input.tagline,
    accent: input.accent,
    builtin: true,
    cards: input.cards
  };
}

const daily = makePack({
  id: 'daily',
  name: '日常温度',
  tagline: '把普通的一天，过成值得记住的一天',
  accent: '#FF6B81',
  cards: [
    ...cardsFor('daily', 'sweet', [
      '说出今天 TA 让你觉得被照顾的一个小细节。',
      '给 TA 一个 20 秒的拥抱。',
      '用三个词形容今天和 TA 在一起的感觉。',
      '给 TA 倒一杯水，递到手里。',
      '夸 TA 今天一个具体的小变化。',
      '和 TA 分享今天最想分享的一件小事。',
      '牵起 TA 的手，安静坐 30 秒。',
      '为 TA 揉一揉肩颈 30 秒。',
      '说一句「今天辛苦了」。',
      '模仿 TA 今天最常说的一句话。',
      '选一首歌，和 TA 一起听副歌。',
      '对 TA 说一个只有你们知道的暗号。'
    ]),
    ...cardsFor('daily', 'truth', [
      '今天什么时候最想我？',
      '最近哪件小事让你觉得我们很像？',
      '你最喜欢我哪种照顾你的方式？',
      '如果今晚多出一小时，你想怎么用？',
      '你最近有什么没说出口的小情绪？',
      '你觉得我们最舒服的相处方式是什么？'
    ]),
    ...cardsFor('daily', 'dare', [
      '用最夸张的语气夸 TA 30 秒。',
      '学一种动物走路，从 TA 面前经过。',
      '闭眼指一个方向，说「我们的下一站在那里」。',
      '给 TA 画一个 30 秒爱心。',
      '用非惯用手和 TA 击掌。',
      '对 TA 做一个你觉得最可爱的表情。'
    ]),
    ...cardsFor('daily', 'duo', [
      '两个人同时说出今天最开心的一件事，说错的人学猫叫。',
      '两个人背靠背，各说一个此刻的感受。',
      '一起用三个词编一句今晚的口号。',
      '两个人同时比一个心，保持 10 秒。',
      '交换一件小物品，戴或拿 1 分钟。'
    ]),
    ...cardsFor('daily', 'finale', [
      '对 TA 说：今天最想留下的是和你在一起的这个晚上。'
    ])
  ]
});

const truth = makePack({
  id: 'truth',
  name: '真心话',
  tagline: '有些答案，只在认真看着对方时才会出现',
  accent: '#B8A1FF',
  cards: [
    ...cardsFor('truth', 'truth', [
      '你第一次觉得我特别，是什么时候？',
      '你最想被我理解的一部分是什么？',
      '你最近一次因为我而开心，是什么事？',
      '你希望我们多做什么，少做什么？',
      '你心里有没有一个还没实现的愿望？',
      '你最害怕在关系里失去什么？',
      '你最喜欢我们之间的哪个习惯？',
      '如果我们可以交换一天生活，你想体验我的哪一天？',
      '你对我有什么好奇但没问过的事？',
      '你觉得我最可爱的瞬间是什么？',
      '你希望我在你难过时怎么做？',
      '你最近有什么压力，愿意告诉我吗？',
      '你觉得我们最像的地方是什么？',
      '你最想和我一起完成的一件事是什么？',
      '你会在什么时候特别需要我？',
      '你对 TA 做过的最让你感动的一件事是什么？',
      '如果给我们的关系加一个关键词，你会选什么？',
      '你有没有什么想改变、但一直没说的相处方式？',
      '你最想听我对你说什么？',
      '你觉得自己在关系里最大的优点是什么？',
      '你最想和我重来一次的是哪个瞬间？',
      '你希望我们老了以后是什么样子？',
      '你最近一次想我，是在做什么？',
      '如果今晚只能问我一个问题，你会问什么？'
    ]),
    ...cardsFor('truth', 'finale', [
      '对 TA 说一句你一直想认真说的话。'
    ])
  ]
});

const dare = makePack({
  id: 'dare',
  name: '大冒险',
  tagline: '把不好意思，变成一起笑出声',
  accent: '#FFC857',
  cards: [
    ...cardsFor('dare', 'dare', [
      '用最夸张的表情对 TA 说「我最喜欢你了」。',
      '学一声小猫叫，叫到 TA 笑。',
      '闭眼转三圈，指一个方向说「那边有宝藏」。',
      '用屁股写 TA 的名字。',
      '单脚站立 20 秒，让 TA 计时。',
      '模仿一个卡通人物说话。',
      '用三个词编一首关于 TA 的儿歌。',
      '做 10 个开合跳，边做边数。',
      '给 TA 画一张 30 秒速写，不许擦。',
      '用非惯用手给 TA 画一个爱心。',
      '和 TA 交换一件外套或配饰，穿 1 分钟。',
      '用鼻子碰一下 TA 的鼻子。',
      '给 TA 起一个幼稚园外号，叫到游戏结束。',
      '用最轻的声音在 TA 耳边说「我想你」。',
      '给 TA 一个额头吻。',
      '牵起 TA 的手，十指相扣 30 秒。',
      '让 TA 选一首歌，你跟着歌词对 TA 说一句。',
      '为 TA 按摩肩颈 1 分钟。',
      '用指尖在 TA 手心写一个词，让 TA 猜。',
      '和 TA 额头相抵，安静呼吸 10 秒。',
      '让 TA 选一个位置（手背 / 额头 / 脸颊），轻轻亲一下。',
      '和 TA 慢慢跳完一段副歌。',
      '用一条毯子把两个人盖住，肩靠肩听一首歌。',
      '对 TA 做一个你觉得最可爱的表情，保持 10 秒。'
    ]),
    ...cardsFor('dare', 'finale', [
      '和 TA 一起摆一个最幼稚的胜利姿势。'
    ])
  ]
});

const night = makePack({
  id: 'night',
  name: '慢热夜晚',
  tagline: '灯暗下来以后，慢一点，再靠近一点',
  accent: '#9B6A8F',
  cards: [
    ...cardsFor('night', 'sweet', [
      '关掉主灯，只开一盏小灯，和 TA 面对面坐 60 秒，不说话。',
      '用一条毯子盖住两个人，肩靠肩听一首慢歌。',
      '在 TA 耳边用最轻的声音说「今晚只想和你待着」。',
      '为 TA 按摩肩颈 1 分钟，灯光调暗。',
      '让 TA 闭上眼睛，你牵着 TA 的手慢慢走几步。',
      '和 TA 额头相抵，一起数 10 次呼吸。',
      '选一首歌，和 TA 慢慢跳完副歌。',
      '让 TA 选一个位置（手背 / 额头 / 耳边），落下一个吻。',
      '用手指在 TA 手心写下「今晚」两个字，让 TA 猜。',
      '和 TA 坐在床边或沙发上，靠在一起安静待 30 秒。'
    ]),
    ...cardsFor('night', 'truth', [
      '你最喜欢我在什么时候靠近你？',
      '哪种触碰会让你觉得安心？',
      '你希望我更主动，还是更慢一点？',
      '今晚哪一个瞬间让你觉得「被爱着」？',
      '你有什么想被我问、但一直没开口的问题？',
      '如果今晚只保留一个动作，你会选什么？'
    ]),
    ...cardsFor('night', 'dare', [
      '在 TA 允许的范围内，给一个 20 秒的拥抱，不松手。',
      '用最轻的声音对 TA 说「我想要你陪着我」。',
      '为 TA 涂一点护手霜，慢慢按摩到手腕。',
      '让 TA 选一首歌，你跟着歌词对 TA 说一句。',
      '关掉一盏灯，只留一点光，和 TA 对视 15 秒。',
      '让 TA 闭上眼睛，你在 TA 手心画一个心。'
    ]),
    ...cardsFor('night', 'duo', [
      '两个人背靠背坐着，各说一个此刻的身体感受。',
      '两个人同时伸手，握住对方，安静 20 秒。',
      '两个人同时说一句「今晚谢谢你」。',
      '一起选一个灯光颜色，把房间调成那个氛围。',
      '两个人各说一个明天想为对方做的小事。'
    ]),
    ...cardsFor('night', 'finale', [
      '今晚的最后一件事：由你决定一个 10 分钟的二人时刻，并告诉 TA。'
    ])
  ]
});

const play = makePack({
  id: 'play',
  name: '幼稚鬼',
  tagline: '在喜欢的人面前，幼稚一点也没关系',
  accent: '#7BE0C3',
  cards: [
    ...cardsFor('play', 'sweet', [
      '给 TA 起一个水果外号，叫到游戏结束。',
      '用最夸张的表情说「你是我的」。',
      '和 TA 石头剪刀布，输的人学小狗叫。',
      '用抱枕搭一个城堡，拍照。',
      '给 TA 画一张 30 秒速写，不许擦。',
      '用鼻子碰一下 TA 的鼻子。',
      '和 TA 交换一件配饰，戴 1 分钟。',
      '说一件你小时候最傻的事。'
    ]),
    ...cardsFor('play', 'truth', [
      '你小时候最怕什么？',
      '如果能变成一种动物陪着我，你想当什么？',
      '你做过最幼稚但最开心的事是什么？',
      '你最想和我一起重温哪个童年游戏？'
    ]),
    ...cardsFor('play', 'dare', [
      '用屁股写 TA 的名字。',
      '单脚站立 20 秒，让 TA 计时。',
      '模仿一个卡通人物说话。',
      '用三个词编一首关于 TA 的儿歌。',
      '做 10 个开合跳，边做边数。',
      '学一种动物走路，从房间一头走到另一头。',
      '闭眼转三圈，指一个方向说「那边有宝藏」。',
      '用非惯用手给 TA 画一个爱心。'
    ]),
    ...cardsFor('play', 'duo', [
      '两个人用同一张纸画一只「我们的宠物」，各画一半。',
      '两个人同时做一个鬼脸，拍照。',
      '两个人用三个词编一句「我们的口号」。'
    ]),
    ...cardsFor('play', 'finale', [
      '一起摆一个最幼稚的胜利姿势，拍照。'
    ])
  ]
});

export const BUILTIN_PACKS: TaskPack[] = [daily, truth, dare, night, play];

export const PACK_MAP = new Map(BUILTIN_PACKS.map((pack) => [pack.id, pack]));

export const SWEET_FALLBACK: TaskCard = {
  id: 'fallback-sweet',
  packId: 'system',
  type: 'sweet',
  text: '和 TA 聊一分钟今天发生的事，再给对方一个拥抱。'
};

export const FINALE_FALLBACK: TaskCard = {
  id: 'fallback-finale',
  packId: 'system',
  type: 'finale',
  text: '对 TA 说一句此刻最想说的话。'
};

export function makeCustomPack(input: {
  name: string;
  type: TaskType;
  lines: string[];
}): TaskPack {
  const id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    id,
    name: input.name,
    tagline: '我自己写的题目',
    accent: '#FF9B7A',
    builtin: false,
    cards: input.lines.map((text, index) => ({
      id: `${id}-${index + 1}`,
      packId: id,
      type: input.type,
      text
    }))
  };
}
