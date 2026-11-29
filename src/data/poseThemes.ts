export interface PoseCard {
  id: string;
  themeId: string;
  text: string;
  image: string;
  local?: boolean;
}

export interface PoseTheme {
  id: string;
  name: string;
  desc: string;
  accent: string;
  cards: PoseCard[];
}

const asset = (name: string) => `${import.meta.env.BASE_URL}pose/${name}`;

function card(themeId: string, id: string, text: string, image: string): PoseCard {
  return { id, themeId, text, image };
}

export const POSE_THEMES: PoseTheme[] = [
  {
    id: 'everyday',
    name: '日常合照',
    desc: '不用摆拍，像平时那样靠近就好',
    accent: '#FF9B7A',
    cards: [
      card('everyday', 'pose-hands', '十指相扣，一起看镜头', asset('hold-hands.svg')),
      card('everyday', 'pose-shoulder', '把头轻轻靠在 TA 的肩上', asset('shoulder.svg')),
      card('everyday', 'pose-backhug', '从背后轻轻抱住 TA，笑一下', asset('back-hug.svg')),
      card('everyday', 'pose-pinky', '小指相扣，许一个只有你们知道的愿望', asset('pinky.svg'))
    ]
  },
  {
    id: 'cinema',
    name: '电影感',
    desc: '灯光暗一点，动作慢一点，像一帧电影画面',
    accent: '#B8A1FF',
    cards: [
      card('cinema', 'pose-forehead', '额头相抵，闭上眼睛，停三秒', asset('forehead.svg')),
      card('cinema', 'pose-dance', '牵手，像慢舞一样靠近', asset('dance.svg')),
      card('cinema', 'pose-backhug', '从背后抱住 TA，把下巴放在肩上', asset('back-hug.svg')),
      card('cinema', 'pose-shoulder', '并肩坐着，头靠头，不看镜头', asset('shoulder.svg'))
    ]
  }
];

export const POSE_THEME_MAP = new Map(POSE_THEMES.map((theme) => [theme.id, theme]));
