import type { IntimacyLevel, TaskCard, TaskPack, TaskType } from '../game/types';

interface Entry {
  text: string;
  level?: IntimacyLevel;
  durationSec?: number;
  tags?: string[];
}

function cardsFor(
  packId: string,
  type: TaskType,
  entries: Entry[],
  defaultLevel: IntimacyLevel
): TaskCard[] {
  return entries.map((entry, index) => ({
    id: `${packId}-${type}-${index + 1}`,
    packId,
    type,
    level: entry.level ?? defaultLevel,
    text: entry.text,
    durationSec: entry.durationSec,
    tags: entry.tags ?? []
  }));
}

function makePack(input: {
  id: string;
  name: string;
  tagline: string;
  level: IntimacyLevel;
  levelLabel: string;
  accent: string;
  cards: TaskCard[];
}): TaskPack {
  return { ...input, builtin: true };
}

const daily = makePack({
  id: 'daily',
  name: '日常甜份',
  tagline: '把普通的一天，过成值得记住的一天',
  level: 1,
  levelLabel: 'L1 温柔',
  accent: '#FF6B81',
  cards: [
    ...cardsFor('daily', 'sweet', [
      { text: '给 TA 一个 20 秒的背后拥抱。', durationSec: 20, tags: ['拥抱'] },
      { text: '看着 TA 的眼睛，认真说一句「今天也很喜欢你」。', durationSec: 10, tags: ['告白'] },
      { text: '说出 TA 今天最好看的一个细节。', tags: ['夸奖'] },
      { text: '模仿 TA 的一个小习惯，让 TA 猜。', tags: ['默契'] },
      { text: '用三个词形容你们的关系。', tags: ['回忆'] },
      { text: '牵起 TA 的手，安静地坐 30 秒。', durationSec: 30, tags: ['牵手'] },
      { text: '给 TA 捏捏肩膀 30 秒。', durationSec: 30, tags: ['照顾'] },
      { text: '说一件今天想到 TA 的瞬间。', tags: ['分享'] },
      { text: '为 TA 倒一杯水，递到手里。', tags: ['照顾'] },
      { text: '用额头碰一下 TA 的额头，停留 5 秒。', durationSec: 5, tags: ['靠近'] },
      { text: '夸 TA 三个优点，不能重复。', tags: ['夸奖'] },
      { text: '给 TA 一个「只属于你们」的暗号。', tags: ['默契'] },
      { text: '和 TA 拍一张此刻的合照。', tags: ['纪念'] },
      { text: '选一首歌，一起听完副歌。', durationSec: 45, tags: ['音乐'] },
      { text: '给 TA 一个额头吻。', tags: ['亲吻'] },
      { text: '说一句你一直想说但没找到时机的话。', tags: ['心里话'] },
      { text: '把手机放下，和 TA 聊 2 分钟今天的事。', durationSec: 120, tags: ['聊天'] }
    ], 1),
    ...cardsFor('daily', 'truth', [
      { text: '第一次见我时，你脑子里冒出的第一个念头是什么？', tags: ['初见'] },
      { text: '我们在一起后，你最容易心动的瞬间是什么？', tags: ['心动'] },
      { text: '如果今晚只能做一件小事，你最想和我做什么？', tags: ['今晚'] },
      { text: '你最想和我一起去哪里？为什么？', tags: ['旅行'] },
      { text: '我做过哪件小事，让你偷偷开心了很久？', tags: ['回忆'] },
      { text: '你觉得我们最像的地方是什么？', tags: ['默契'] }
    ], 1),
    ...cardsFor('daily', 'dare', [
      { text: '用最夸张的语气向 TA 表白一次。', tags: ['表白'] },
      { text: '模仿你们第一次约会时的样子。', tags: ['回忆'] },
      { text: '用三个表情动作逗笑 TA。', tags: ['搞笑'] },
      { text: '闭眼指向房间里的一个东西，讲一个和它有关的小故事。', tags: ['故事'] }
    ], 1),
    ...cardsFor('daily', 'duo', [
      { text: '两个人同时说出「我们第一次约会的地点」，说错的人负责倒水。', tags: ['默契'] }
    ], 1),
    ...cardsFor('daily', 'finale', [
      { text: '对 TA 说一句今晚最想被记住的话。', tags: ['终点'] },
      { text: '给 TA 一个 30 秒的拥抱，然后一起说「明天见」。', durationSec: 30, tags: ['终点', '拥抱'] }
    ], 1)
  ]
});

const questions = makePack({
  id: 'questions',
  name: '心动问答',
  tagline: '有些答案，只有认真看着对方时才说得出来',
  level: 2,
  levelLabel: 'L1–L2 心动',
  accent: '#B8A1FF',
  cards: [
    ...cardsFor('questions', 'sweet', [
      { text: '用一句话描述你理想中的周末，必须有 TA。', tags: ['未来'] },
      { text: '选一个你们未来想一起去的城市，说出理由。', tags: ['旅行'] },
      { text: '告诉 TA 一个你最近的小愿望。', tags: ['愿望'] },
      { text: '说出 TA 让你觉得安心的一个瞬间。', level: 2, tags: ['安心'] },
      { text: '给 TA 起一个只在这个游戏里用的昵称。', level: 2, tags: ['昵称'] },
      { text: '说一件你想和 TA 一起尝试的新鲜事。', level: 2, tags: ['冒险'] },
      { text: '用「如果我们是电影角色」形容你们。', level: 2, tags: ['想象'] },
      { text: '说出你最喜欢 TA 的一种声音。', level: 2, tags: ['细节'] },
      { text: '给 TA 一个 10 秒的拥抱，不许说话。', durationSec: 10, tags: ['拥抱'] },
      { text: '说一句你希望 TA 多对你说的话。', tags: ['需要'] }
    ], 1),
    ...cardsFor('questions', 'truth', [
      { text: '你最容易因为什么事吃醋？', level: 1, tags: ['情绪'] },
      { text: '你在关系里最需要的是什么？', level: 1, tags: ['需要'] },
      { text: '你有没有什么小秘密，是今天愿意说的？', level: 1, tags: ['秘密'] },
      { text: '你最害怕我们之间发生什么？', level: 1, tags: ['不安'] },
      { text: '你觉得我们最需要改进的相处方式是什么？', level: 1, tags: ['相处'] },
      { text: '你第一次觉得「就是 TA 了」是什么时候？', level: 1, tags: ['心动'] },
      { text: '如果给我们的关系打一个分，你会打几分？为什么？', level: 1, tags: ['关系'] },
      { text: '你希望我在什么时候更主动一点？', level: 1, tags: ['期待'] },
      { text: '你最近一次偷偷难过，是因为什么？', level: 2, tags: ['情绪'] },
      { text: '你最想收到我送的什么礼物？不一定贵。', level: 2, tags: ['礼物'] },
      { text: '你觉得我对你了解得够不够？哪一点还不够？', level: 2, tags: ['了解'] },
      { text: '如果我们吵架了，你希望我怎么哄你？', level: 2, tags: ['和解'] }
    ], 1),
    ...cardsFor('questions', 'dare', [
      { text: '用 10 秒眼神向 TA 表白，不许笑场。', durationSec: 10, level: 1, tags: ['对视'] },
      { text: '给 TA 一个公主抱或熊抱，坚持 5 秒。', durationSec: 5, level: 1, tags: ['拥抱'] },
      { text: '用方言说一句「我喜欢你」。', level: 1, tags: ['告白'] },
      { text: '让 TA 在你手心写一个字，猜对才能过关。', level: 1, tags: ['默契'] },
      { text: '学一种小动物叫，向 TA 撒娇。', level: 2, tags: ['撒娇'] },
      { text: '闭眼让 TA 带你走五步，然后说出你的感觉。', level: 2, tags: ['信任'] }
    ], 1),
    ...cardsFor('questions', 'duo', [
      { text: '两个人同时写下「最近最想一起做的一件事」，看看是否一样。', level: 2, tags: ['默契'] }
    ], 2),
    ...cardsFor('questions', 'finale', [
      { text: '问 TA 一个你一直好奇的问题，并认真听完答案。', tags: ['终点'] }
    ], 2)
  ]
});

const adventure = makePack({
  id: 'adventure',
  name: '一起冒险',
  tagline: '不用出门，也能把今晚过成一次小旅行',
  level: 2,
  levelLabel: 'L1–L2 行动',
  accent: '#FFC857',
  cards: [
    ...cardsFor('adventure', 'sweet', [
      { text: '和 TA 交换一件随身小物，戴到游戏结束。', tags: ['交换'] },
      { text: '用 30 秒教 TA 一个你的小技能。', durationSec: 30, tags: ['技能'] },
      { text: '一起做 10 个深蹲，互相计数。', tags: ['运动'] },
      { text: '让 TA 闭眼，你牵着 TA 在房间里走一圈。', level: 2, tags: ['信任'] },
      { text: '用手机拍一张「今晚的我们」的创意合照。', level: 2, tags: ['纪念'] },
      { text: '一起把房间里的灯调暗，点一盏小灯。', level: 2, tags: ['氛围'] }
    ], 1),
    ...cardsFor('adventure', 'truth', [
      { text: '你做过最冒险的一个决定是什么？', level: 1, tags: ['冒险'] },
      { text: '如果可以立刻出发旅行，你会带什么？', level: 1, tags: ['旅行'] },
      { text: '你最想和 TA 一起克服的一个小恐惧是什么？', level: 2, tags: ['恐惧'] },
      { text: '你小时候最想成为什么样的人？', level: 1, tags: ['童年'] }
    ], 1),
    ...cardsFor('adventure', 'dare', [
      { text: '单脚站立 20 秒，让 TA 计时。', durationSec: 20, level: 1, tags: ['挑战'] },
      { text: '用非惯用手写 TA 的名字，给 TA 看。', level: 1, tags: ['挑战'] },
      { text: '模仿一个电影角色说一句台词。', level: 1, tags: ['表演'] },
      { text: '让 TA 出三个词，你即兴编一个 30 秒小故事。', durationSec: 30, level: 1, tags: ['故事'] },
      { text: '做 10 个开合跳，动作要标准。', level: 1, tags: ['运动'] },
      { text: '用身体语言演一个你们共同的日常场景，让 TA 猜。', level: 2, tags: ['表演'] },
      { text: '和 TA 面对面学对方走路 10 秒。', durationSec: 10, level: 2, tags: ['模仿'] },
      { text: '闭眼从 10 倒数到 1，不能出错。', level: 2, tags: ['挑战'] }
    ], 1),
    ...cardsFor('adventure', 'duo', [
      { text: '两个人用同一张纸，各画一半，拼成一张「我们的房间」。', level: 2, tags: ['合作'] }
    ], 2),
    ...cardsFor('adventure', 'finale', [
      { text: '一起完成一个 10 秒的「胜利姿势」，并拍下来。', durationSec: 10, tags: ['终点'] }
    ], 2)
  ]
});

const distance = makePack({
  id: 'distance',
  name: '异地恋指南',
  tagline: '隔着屏幕，也能把今天过成两个人的',
  level: 1,
  levelLabel: 'L1 陪伴',
  accent: '#7BE0C3',
  cards: [
    ...cardsFor('distance', 'sweet', [
      { text: '给 TA 发一条 20 秒的语音，说一句今天最想说的话。', durationSec: 20, tags: ['语音'] },
      { text: '和 TA 视频，面对面安静看 15 秒。', durationSec: 15, tags: ['对视'] },
      { text: '截图你们此刻的视频画面，留作纪念。', tags: ['纪念'] },
      { text: '说一件今天发生的小事，让 TA 参与你的生活。', tags: ['分享'] },
      { text: '和 TA 约定下次见面的第一件事。', tags: ['见面'] },
      { text: '给 TA 看一件你身边的小东西，讲它的故事。', tags: ['分享'] },
      { text: '用文字描述你现在所在房间的一个角落。', tags: ['分享'] },
      { text: '和 TA 同时比一个心，截图。', tags: ['合照'] },
      { text: '说一句「虽然不在身边，但我在这里」。', tags: ['陪伴'] },
      { text: '让 TA 选一首歌，你们同时播放。', tags: ['音乐'] }
    ], 1),
    ...cardsFor('distance', 'truth', [
      { text: '异地时，你最想我的哪个瞬间？', tags: ['想念'] },
      { text: '你觉得我们维持联系最好的方式是什么？', tags: ['相处'] },
      { text: '下次见面，你最想先做什么？', tags: ['见面'] },
      { text: '距离让你最不安的是什么？', tags: ['不安'] },
      { text: '你希望我多分享哪一类日常？', tags: ['分享'] },
      { text: '你觉得我们下一次旅行的目的地是哪里？', tags: ['旅行'] }
    ], 1),
    ...cardsFor('distance', 'dare', [
      { text: '用最夸张的方式在视频里向 TA 飞吻。', tags: ['飞吻'] },
      { text: '给 TA 表演一个 15 秒的无声短剧。', durationSec: 15, tags: ['表演'] }
    ], 1),
    ...cardsFor('distance', 'duo', [
      { text: '两个人同时点一份一样的外卖或饮料，视频里碰杯。', tags: ['同步'] }
    ], 1),
    ...cardsFor('distance', 'finale', [
      { text: '约定一个下次见面的具体时间，并一起倒数。', tags: ['终点'] }
    ], 1)
  ]
});

const night = makePack({
  id: 'night',
  name: '夜色私语',
  tagline: '只属于两个人的夜晚，慢一点，靠近一点',
  level: 3,
  levelLabel: 'L3 私密',
  accent: '#8E3A55',
  cards: [
    ...cardsFor('night', 'sweet', [
      { text: '关掉主灯，只留一盏小灯，和 TA 牵手坐 60 秒。', durationSec: 60, tags: ['氛围'] },
      { text: '用一条毯子把两个人裹在一起，安静待 30 秒。', durationSec: 30, tags: ['依偎'] },
      { text: '在 TA 耳边说一句只有你们懂的暗号。', tags: ['耳语'] },
      { text: '为 TA 按摩肩颈 60 秒，全程不说话。', durationSec: 60, tags: ['触碰'] },
      { text: '闭上眼，让 TA 牵着你的手走几步。', tags: ['信任'] },
      { text: '用额头轻轻抵住 TA 的额头，一起呼吸 20 秒。', durationSec: 20, tags: ['呼吸'] },
      { text: '选一首歌，和 TA 慢慢跳 60 秒。', durationSec: 60, tags: ['共舞'] },
      { text: '让 TA 选一个位置（肩膀、手或额头），落下一个吻。', tags: ['亲吻'] }
    ], 3),
    ...cardsFor('night', 'truth', [
      { text: '你最喜欢我靠近你时的哪个细节？', tags: ['靠近'] },
      { text: '哪种触碰会让你觉得被爱？', tags: ['触碰'] },
      { text: '你希望我在什么时候更靠近你一点？', tags: ['期待'] },
      { text: '今晚你最想被记住的一个瞬间是什么？', tags: ['今晚'] }
    ], 3),
    ...cardsFor('night', 'dare', [
      { text: '用最轻的声音对 TA 说一句「我想你陪着我」。', tags: ['耳语'] },
      { text: '用手指在 TA 手心写三个字，让 TA 猜。', tags: ['触碰'] },
      { text: '为 TA 涂一点护手霜，慢慢按摩到手腕。', tags: ['触碰'] },
      { text: '在 TA 允许的范围内，给一个 20 秒的拥抱。', durationSec: 20, tags: ['拥抱'] }
    ], 3),
    ...cardsFor('night', 'duo', [
      { text: '两个人背靠背坐着，各自说一个此刻的感受。', tags: ['感受'] }
    ], 3),
    ...cardsFor('night', 'finale', [
      { text: '今晚的最后一件事：由你决定一个 10 分钟的二人时刻，并告诉 TA。', tags: ['终点'] }
    ], 3)
  ]
});

const memory = makePack({
  id: 'memory',
  name: '旧时光',
  tagline: '把你们走过的路，重新走一遍',
  level: 1,
  levelLabel: 'L1 温柔',
  accent: '#D9A45B',
  cards: [
    ...cardsFor('memory', 'sweet', [
      { text: '找出手机里你们最早的一张合照，一起看 30 秒。', durationSec: 30, tags: ['回忆'] },
      { text: '说出第一次见面时 TA 穿的颜色。', tags: ['初见'] },
      { text: '模仿你们第一次约会时的开场白。', tags: ['回忆'] },
      { text: '给 TA 看一件你保留很久的小东西，讲它的来历。', tags: ['旧物'] },
      { text: '说出你们第一次一起吃饭点的菜。', tags: ['日常'] },
      { text: '用一句话概括你们认识的第一周。', tags: ['回忆'] },
      { text: '找出一条你们最早的聊天记录，读给 TA 听。', tags: ['聊天'] },
      { text: '说一件你们一起做过、现在想起来会笑的事。', tags: ['故事'] },
      { text: '为你们的下一次见面设计一个小仪式。', tags: ['见面'] },
      { text: '给 TA 一个 20 秒的拥抱，像第一次拥抱那样。', durationSec: 20, tags: ['拥抱'] },
      { text: '说出你第一次觉得 TA 很可爱的瞬间。', tags: ['心动'] },
      { text: '一起听一首你们刚认识时常听的歌。', tags: ['音乐'] },
      { text: '说一个只有你们知道的旧梗。', tags: ['默契'] },
      { text: '在 TA 手心里写一个你们第一次见面的季节。', tags: ['触碰'] }
    ], 1),
    ...cardsFor('memory', 'truth', [
      { text: '你第一次见我时，最紧张的一个瞬间是什么？', tags: ['初见'] },
      { text: '我们认识以来，你印象最深的一次和好是什么？', tags: ['和解'] },
      { text: '你什么时候开始觉得我们也许会在一起？', tags: ['心动'] },
      { text: '你最想重来一次的是哪个瞬间？', tags: ['回忆'] },
      { text: '我做过哪件事，让你觉得「这个人不一样」？', tags: ['特别'] },
      { text: '如果给我们的故事起一个名字，你会叫什么？', tags: ['故事'] }
    ], 1),
    ...cardsFor('memory', 'dare', [
      { text: '用三个词演一遍你们第一次见面的场景。', tags: ['表演'] },
      { text: '给 TA 发一条「回到第一天」的语音。', tags: ['语音'] }
    ], 1),
    ...cardsFor('memory', 'duo', [
      { text: '两个人同时说出第一次约会去的地方，说错的人讲一个秘密。', tags: ['默契'] }
    ], 1),
    ...cardsFor('memory', 'finale', [
      { text: '对 TA 说一句「如果再来一次，我还是会走向你」。', tags: ['终点'] }
    ], 1)
  ]
});

const flirt = makePack({
  id: 'flirt',
  name: '暧昧频道',
  tagline: '把没说出口的那句话，轻轻递过去',
  level: 2,
  levelLabel: 'L2 心动',
  accent: '#FF7A9A',
  cards: [
    ...cardsFor('flirt', 'sweet', [
      { text: '用你最撩人的语气叫一次 TA 的名字。', tags: ['称呼'] },
      { text: '靠近 TA 耳边，说一句只有你们听得见的「晚安」。', tags: ['耳语'] },
      { text: '和 TA 对视 15 秒，先笑的人亲一下对方手背。', durationSec: 15, tags: ['对视'] },
      { text: '给 TA 一个 10 秒的拥抱，然后说「今天有点想你」。', durationSec: 10, tags: ['拥抱'] },
      { text: '用手指在 TA 手背上写一个词，让 TA 猜。', tags: ['触碰'] },
      { text: '选一个 TA 今天最迷人的地方，认真夸一次。', tags: ['夸奖'] },
      { text: '和 TA 额头相抵，安静呼吸 10 秒。', durationSec: 10, tags: ['靠近'] },
      { text: '说一句你平时不好意思说出口的撒娇话。', tags: ['撒娇'] }
    ], 2),
    ...cardsFor('flirt', 'truth', [
      { text: '你最想被我怎样称呼？', tags: ['称呼'] },
      { text: '我做什么小动作会让你心动？', tags: ['心动'] },
      { text: '你最喜欢我靠近你时的哪个距离？', tags: ['靠近'] },
      { text: '你会在什么时候特别想牵我的手？', tags: ['牵手'] },
      { text: '你最想和我尝试哪一种约会？', tags: ['约会'] },
      { text: '你心里有没有一个「想被我发现」的小心思？', tags: ['心思'] },
      { text: '你觉得我们之间最暧昧的一个瞬间是什么？', tags: ['暧昧'] },
      { text: '如果我今晚只做一件事，你希望是什么？', tags: ['今晚'] }
    ], 2),
    ...cardsFor('flirt', 'dare', [
      { text: '用眼神向 TA 表白 10 秒，不许说话。', durationSec: 10, tags: ['对视'] },
      { text: '给 TA 一个额头吻。', tags: ['亲吻'] },
      { text: '让 TA 选一个位置（手背 / 额头 / 脸颊），你轻轻亲一下。', tags: ['亲吻'] },
      { text: '用最轻的声音在 TA 耳边说「我想你」。', tags: ['耳语'] },
      { text: '牵起 TA 的手，十指相扣 30 秒。', durationSec: 30, tags: ['牵手'] }
    ], 2),
    ...cardsFor('flirt', 'duo', [
      { text: '两个人同时比一个心，保持 10 秒。', durationSec: 10, tags: ['合照'] },
      { text: '两个人背靠背，各自说一句「我最喜欢你……」。', tags: ['告白'] }
    ], 2),
    ...cardsFor('flirt', 'finale', [
      { text: '问 TA：「今晚，你最想记住我什么？」', tags: ['终点'] }
    ], 2)
  ]
});

const midnight = makePack({
  id: 'midnight',
  name: '午夜剧场',
  tagline: '灯暗下来以后，慢一点，再靠近一点',
  level: 3,
  levelLabel: 'L3 私密',
  accent: '#9B4A66',
  cards: [
    ...cardsFor('midnight', 'sweet', [
      { text: '关掉主灯，只开一盏小灯，和 TA 面对面坐 60 秒，不说话。', durationSec: 60, tags: ['氛围'] },
      { text: '用一条毯子把两个人盖住，肩靠肩听一首慢歌。', tags: ['依偎'] },
      { text: '在 TA 耳边用最轻的声音说一句「今晚只想和你待着」。', tags: ['耳语'] },
      { text: '为 TA 按摩肩颈 1 分钟，灯光调暗。', durationSec: 60, tags: ['触碰'] },
      { text: '让 TA 闭上眼睛，你牵着 TA 的手慢慢走几步。', tags: ['信任'] },
      { text: '和 TA 额头相抵，一起数 10 次呼吸。', tags: ['呼吸'] },
      { text: '选一首歌，和 TA 慢慢跳完副歌。', tags: ['共舞'] },
      { text: '让 TA 选一个位置（手背 / 额头 / 耳边），落下一个吻。', tags: ['亲吻'] },
      { text: '用手指在 TA 手心写下「今晚」两个字，让 TA 猜。', tags: ['触碰'] },
      { text: '和 TA 坐在床边或沙发上，靠在一起安静待 30 秒。', durationSec: 30, tags: ['安静'] }
    ], 3),
    ...cardsFor('midnight', 'truth', [
      { text: '你最喜欢我在什么时候靠近你？', tags: ['靠近'] },
      { text: '哪种触碰会让你觉得安心？', tags: ['安心'] },
      { text: '你希望我更主动，还是更慢一点？', tags: ['节奏'] },
      { text: '今晚哪一个瞬间让你觉得「被爱着」？', tags: ['被爱'] },
      { text: '你有什么想被我问、但一直没开口的问题？', tags: ['问题'] },
      { text: '如果今晚只保留一个动作，你会选什么？', tags: ['选择'] }
    ], 3),
    ...cardsFor('midnight', 'dare', [
      { text: '在 TA 允许的范围内，给一个 20 秒的拥抱，不松手。', durationSec: 20, tags: ['拥抱'] },
      { text: '用最轻的声音对 TA 说「我想要你陪着我」。', tags: ['耳语'] },
      { text: '为 TA 涂一点护手霜，慢慢按摩到手腕。', tags: ['触碰'] },
      { text: '让 TA 选一首歌，你跟着歌词对 TA 说一句。', tags: ['音乐'] },
      { text: '关掉一盏灯，只留一点光，和 TA 对视 15 秒。', durationSec: 15, tags: ['对视'] }
    ], 3),
    ...cardsFor('midnight', 'duo', [
      { text: '两个人背靠背坐着，各说一个此刻的身体感受。', tags: ['感受'] },
      { text: '两个人同时伸手，握住对方，安静 20 秒。', durationSec: 20, tags: ['牵手'] }
    ], 3),
    ...cardsFor('midnight', 'finale', [
      { text: '今晚的最后一件事：由你决定一个 10 分钟的二人时刻，并告诉 TA。', tags: ['终点'] }
    ], 3)
  ]
});

const play = makePack({
  id: 'play',
  name: '幼稚鬼',
  tagline: '在喜欢的人面前，幼稚一点也没关系',
  level: 1,
  levelLabel: 'L1 温柔',
  accent: '#7BE0C3',
  cards: [
    ...cardsFor('play', 'sweet', [
      { text: '给 TA 起一个幼稚园外号，叫到游戏结束。', tags: ['昵称'] },
      { text: '用最夸张的表情说「我最喜欢你了」。', tags: ['搞笑'] },
      { text: '和 TA 石头剪刀布，输的人学一声小猫叫。', tags: ['游戏'] },
      { text: '一起用抱枕搭一个「城堡」，拍照。', tags: ['合作'] },
      { text: '给 TA 画一张 30 秒速写，不许擦。', durationSec: 30, tags: ['画画'] },
      { text: '用鼻子碰一下 TA 的鼻子。', tags: ['靠近'] },
      { text: '和 TA 交换一件外套或配饰，穿 1 分钟。', tags: ['交换'] },
      { text: '说一件你小时候干过最傻的事。', tags: ['童年'] }
    ], 1),
    ...cardsFor('play', 'truth', [
      { text: '你小时候最怕什么？', tags: ['童年'] },
      { text: '如果能变成一种动物陪着我，你想当什么？', tags: ['想象'] }
    ], 1),
    ...cardsFor('play', 'dare', [
      { text: '用屁股写 TA 的名字。', tags: ['搞笑'] },
      { text: '单脚站立 20 秒，让 TA 计时。', durationSec: 20, tags: ['挑战'] },
      { text: '模仿一个卡通人物说话。', tags: ['模仿'] },
      { text: '用三个词编一首关于 TA 的儿歌。', tags: ['创作'] },
      { text: '做 10 个开合跳，边做边数。', tags: ['运动'] },
      { text: '学一种动物走路，从房间一头走到另一头。', tags: ['表演'] },
      { text: '闭眼转三圈，然后指一个方向说「那边有宝藏」。', tags: ['搞笑'] },
      { text: '用非惯用手给 TA 画一个爱心。', tags: ['画画'] }
    ], 1),
    ...cardsFor('play', 'duo', [
      { text: '两个人用同一张纸画一只「我们的宠物」，各画一半。', tags: ['合作'] }
    ], 1),
    ...cardsFor('play', 'finale', [
      { text: '一起摆一个最幼稚的胜利姿势，拍照。', tags: ['终点'] }
    ], 1)
  ]
});

export const BUILTIN_PACKS: TaskPack[] = [daily, questions, adventure, distance, night, memory, flirt, midnight, play];

export const PACK_MAP = new Map(BUILTIN_PACKS.map((pack) => [pack.id, pack]));

export const DEFAULT_PACK_IDS = ['daily', 'questions'];

export const FINALE_FALLBACK: TaskCard = {
  id: 'fallback-finale',
  packId: 'system',
  type: 'finale',
  level: 1,
  text: '抵达终点了。对 TA 说一句今晚最想被记住的话，然后一起收下这一刻。',
  tags: ['终点']
};

export const SWEET_FALLBACK: TaskCard = {
  id: 'fallback-sweet',
  packId: 'system',
  type: 'sweet',
  level: 1,
  text: '这一格没有准备任务。那就停下来，和 TA 牵着手聊 30 秒吧。',
  durationSec: 30,
  tags: ['留白']
};

export function packById(packs: TaskPack[], id: string): TaskPack | undefined {
  return packs.find((pack) => pack.id === id);
}

export function makeCustomPack(input: {
  name: string;
  level: IntimacyLevel;
  type: TaskType;
  lines: string[];
}): TaskPack {
  const id = `custom-${Date.now().toString(36)}`;
  const levelLabel = input.level === 1 ? 'L1 温柔' : input.level === 2 ? 'L2 心动' : 'L3 私密';
  const cards: TaskCard[] = input.lines.map((text, index) => ({
    id: `${id}-${index + 1}`,
    packId: id,
    type: input.type,
    level: input.level,
    text,
    tags: ['自定义']
  }));
  return {
    id,
    name: input.name,
    tagline: '你们自己写下的题目',
    level: input.level,
    levelLabel,
    builtin: false,
    accent: input.level === 3 ? '#8E3A55' : '#FF9B7A',
    cards
  };
}
