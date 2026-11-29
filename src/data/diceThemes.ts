export interface DiceActionTheme {
  id: string;
  name: string;
  desc: string;
  accent: string;
  actions: string[];
}

export interface DiceBodyTheme {
  id: string;
  name: string;
  desc: string;
  accent: string;
  parts: string[];
}

export const DICE_ACTION_THEMES: DiceActionTheme[] = [
  {
    id: 'gentle',
    name: '温柔动作',
    desc: '轻一点、慢一点，把注意力放在对方身上',
    accent: '#FF9B7A',
    actions: [
      '轻轻抱住 TA 的{part}',
      '在 TA 的{part}落下一个吻',
      '用指尖在 TA 的{part}慢慢画圈',
      '为 TA 的{part}轻轻按摩',
      '用额头轻轻碰一下 TA 的{part}',
      '握住 TA 的{part}，安静十秒'
    ]
  },
  {
    id: 'playful',
    name: '顽皮动作',
    desc: '带一点笑意和小心思，不认真也可以',
    accent: '#7BE0C3',
    actions: [
      '用鼻尖碰一下 TA 的{part}',
      '在 TA 的{part}写下一个字',
      '轻轻挠一下 TA 的{part}',
      '用头发蹭一蹭 TA 的{part}',
      '对 TA 的{part}吹一口气',
      '隔着衣服拍拍 TA 的{part}'
    ]
  },
  {
    id: 'slow',
    name: '慢热动作',
    desc: '不赶时间，让靠近发生得慢一点',
    accent: '#B8A1FF',
    actions: [
      '把手放在 TA 的{part}上停留 30 秒',
      '用指腹沿着 TA 的{part}慢慢滑过',
      '靠近 TA 的{part}，呼吸放慢',
      '让 TA 的{part}靠在你的手心',
      '用额头轻轻碰 TA 的{part}',
      '牵起 TA 的{part}，十指相扣'
    ]
  }
];

export const DICE_BODY_THEMES: DiceBodyTheme[] = [
  {
    id: 'safe',
    name: '安全区',
    desc: '肩膀、手心、额头，先从最安心的地方开始',
    accent: '#FFC857',
    parts: ['肩膀', '手心', '额头', '耳边', '后背', '发梢']
  },
  {
    id: 'closer',
    name: '靠近一点',
    desc: '手腕、指节、脸颊，比日常再靠近半步',
    accent: '#FF7A9A',
    parts: ['手腕', '指节', '脸颊', '颈侧', '肩胛', '手臂']
  },
  {
    id: 'tonight',
    name: '只属于今晚',
    desc: '耳后、眉心、指尖，留一点只给对方的小心思',
    accent: '#9B6A8F',
    parts: ['耳后', '眉心', '指尖', '掌心', '肩窝', '手背']
  }
];

export function makeDicePrompt(action: string, part: string): string {
  return action.replace('{part}', part);
}
