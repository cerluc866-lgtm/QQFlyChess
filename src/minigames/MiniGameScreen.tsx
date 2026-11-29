import { useState } from 'react';
import type { IntimacyLevel, TaskCard, TaskPack, TaskType } from '../game/types';
import type { MiniConfig, MiniMode } from './types';
import { Icon } from '../components/Icons';
import { playClick, playHeart, playRoll, playSkip, playTask, vibrate } from '../lib/sound';

type PlayerIndex = 0 | 1;
type Scores = [number, number];
type Hearts = [number, number];

const TYPE_LABELS: Record<TaskType, string> = {
  sweet: '甜蜜任务',
  truth: '真心话',
  dare: '大冒险',
  duo: '合拍任务',
  finale: '终点卡'
};

const TYPE_ICONS: Record<TaskType, 'heart' | 'chat' | 'spark' | 'duo' | 'flag'> = {
  sweet: 'heart',
  truth: 'chat',
  dare: 'spark',
  duo: 'duo',
  finale: 'flag'
};

const DICE_ACTIONS = [
  '给 TA 一个拥抱',
  '在 TA 耳边说一句悄悄话',
  '为 TA 按摩肩颈',
  '和 TA 额头相抵',
  '牵着 TA 的手安静坐着',
  '和 TA 慢慢跳一段舞'
];

const DICE_TIMES = ['20 秒', '30 秒', '60 秒', '三个呼吸', '一首歌的时间', '直到你先笑'];

const MODE_TITLES: Record<MiniMode, string> = {
  cards: '心动抽卡',
  mine: '默契扫雷',
  dice: '夜色骰子'
};

const MODE_DESCRIPTIONS: Record<MiniMode, string> = {
  cards: '轮流抽一张，完成任务得分；不想做就跳过。',
  mine: '翻开格子，避开炸弹；任务格会从你们选的题库里抽卡。',
  dice: '两颗骰子组合出一个夜晚的小片段；L3 限定。'
};

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function allCards(packs: TaskPack[], config: MiniConfig): TaskCard[] {
  const selected = new Set(config.packIds);
  return packs
    .filter((pack) => selected.has(pack.id))
    .flatMap((pack) => pack.cards)
    .filter((card) => card.level === config.level && card.type !== 'finale');
}

function fallbackTask(type: TaskType, level: IntimacyLevel): TaskCard {
  return {
    id: `mini-fallback-${type}-${level}`,
    packId: 'system',
    type,
    level,
    text: '这一格暂时没有对应等级的卡。和 TA 聊一分钟今天发生的事吧。',
    durationSec: 60,
    tags: ['留白']
  };
}

function drawForType(
  packs: TaskPack[],
  config: MiniConfig,
  type: TaskType
): TaskCard {
  const pool = allCards(packs, config).filter((card) => card.type === type);
  if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
  const sweet = allCards(packs, config).filter((card) => card.type === 'sweet');
  if (sweet.length) return sweet[Math.floor(Math.random() * sweet.length)];
  return fallbackTask(type, config.level);
}

function MiniPlayers({
  names,
  scores,
  hearts,
  turn
}: {
  names: [string, string];
  scores: Scores;
  hearts: Hearts;
  turn: PlayerIndex;
}) {
  return (
    <div className="mini-players">
      {([0, 1] as PlayerIndex[]).map((index) => (
        <div key={index} className={`mini-player ${turn === index ? 'is-active' : ''}`}>
          <span className={`avatar avatar-${index === 0 ? 'a' : 'b'}`}>{names[index].slice(0, 1)}</span>
          <span className="mini-player-copy">
            <b>{names[index]}</b>
            <small>{scores[index]} 个任务</small>
          </span>
          <span className="mini-hearts" aria-label={`${hearts[index]} 枚心动徽章`}>
            {Array.from({ length: 3 }, (_, heart) => (
              <Icon key={heart} name={heart < hearts[index] ? 'heartFill' : 'heart'} size={11} />
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

function MiniTaskModal({
  card,
  playerName,
  onComplete,
  onSkip
}: {
  card: TaskCard;
  playerName: string;
  onComplete: () => void;
  onSkip: () => void;
}) {
  const isPrivate = card.level === 3;
  return (
    <div className="task-overlay" role="presentation">
      <div className="task-backdrop" />
      <section
        className={`task-sheet mini-task-sheet ${isPrivate ? 'is-private' : ''} type-${card.type}`}
        role="dialog"
        aria-modal="true"
        aria-label={`${TYPE_LABELS[card.type]}，${playerName}`}
      >
        <div className="task-tape" aria-hidden="true" />
        <div className="task-head">
          <span className="task-kind">
            <Icon name={TYPE_ICONS[card.type]} size={15} />
            {TYPE_LABELS[card.type]}
          </span>
          <span className="task-player">{playerName}</span>
          {isPrivate && (
            <span className="task-private">
              <Icon name="lock" size={12} />
              仅本机
            </span>
          )}
        </div>
        <p className="task-text">{card.text}</p>
        <div className="task-meta">
          <span>L{card.level}</span>
          {card.durationSec ? <span>{card.durationSec} 秒</span> : null}
          {card.tags?.slice(0, 2).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <div className="task-actions">
          <button className="btn btn-dark btn-task-primary" onClick={onComplete}>
            完成啦
            <Icon name="check" size={17} />
          </button>
          <button className="text-button task-skip" onClick={onSkip}>
            跳过
          </button>
        </div>
        <p className="task-footnote">跳过不会得分，换对方继续；不想做也没关系。</p>
      </section>
    </div>
  );
}

function MiniResult({
  mode,
  names,
  scores,
  hearts,
  onRestart,
  onExit
}: {
  mode: MiniMode;
  names: [string, string];
  scores: Scores;
  hearts: Hearts;
  onRestart: () => void;
  onExit: () => void;
}) {
  let winner: PlayerIndex | null = null;
  if (scores[0] !== scores[1]) winner = scores[0] > scores[1] ? 0 : 1;
  else if (hearts[0] !== hearts[1]) winner = hearts[0] > hearts[1] ? 0 : 1;

  return (
    <section className="mini-result">
      <span className="mini-result-icon">
        <Icon name={mode === 'dice' ? 'moon' : 'flag'} size={28} />
      </span>
      <p className="eyebrow">{mode === 'dice' ? 'NIGHT ENDED' : 'ROUND COMPLETE'}</p>
      <h1>{winner === null ? '今晚打成平手' : `${names[winner]} 更靠近一点`}</h1>
      <p className="mini-result-lede">
        完成任务不是目的，愿意陪对方玩完这一局才是。
      </p>
      <div className="mini-result-scores">
        {([0, 1] as PlayerIndex[]).map((index) => (
          <div key={index} className="mini-result-score">
            <span className={`avatar avatar-${index === 0 ? 'a' : 'b'}`}>{names[index].slice(0, 1)}</span>
            <b>{names[index]}</b>
            <strong>{scores[index]}</strong>
            <small>个任务 · {hearts[index]} 枚徽章</small>
          </div>
        ))}
      </div>
      <div className="mini-result-actions">
        <button className="btn btn-primary btn-large" onClick={onRestart}>
          <Icon name="refresh" size={17} />
          再来一局
        </button>
        <button className="btn btn-secondary" onClick={onExit}>
          <Icon name="home" size={16} />
          回到首页
        </button>
      </div>
    </section>
  );
}

function CardsMode({
  config,
  packs,
  sound,
  haptics,
  onRestart,
  onExit
}: {
  config: MiniConfig;
  packs: TaskPack[];
  sound: boolean;
  haptics: boolean;
  onRestart: () => void;
  onExit: () => void;
}) {
  const [deck] = useState(() => shuffle(allCards(packs, config)).slice(0, 10));
  const [drawn, setDrawn] = useState(0);
  const [turn, setTurn] = useState<PlayerIndex>(0);
  const [card, setCard] = useState<TaskCard | null>(null);
  const [scores, setScores] = useState<Scores>([0, 0]);
  const [hearts, setHearts] = useState<Hearts>([3, 3]);
  const [done, setDone] = useState(false);

  const draw = () => {
    if (card || done || drawn >= deck.length) return;
    setCard(deck[drawn]);
    setDrawn((value) => value + 1);
    playTask(sound);
    vibrate(haptics, 16);
  };

  const resolve = (completed: boolean) => {
    if (!card) return;
    const nextScores: Scores = [...scores];
    const nextHearts: Hearts = [...hearts];
    if (completed) {
      nextScores[turn] += 1;
      playHeart(sound);
    } else {
      nextHearts[turn] = Math.max(0, nextHearts[turn] - 1);
      playSkip(sound);
    }
    setScores(nextScores);
    setHearts(nextHearts);
    setCard(null);
    if (drawn >= deck.length) {
      setDone(true);
    } else {
      setTurn(turn === 0 ? 1 : 0);
    }
  };

  if (done) {
    return (
      <MiniResult
        mode="cards"
        names={config.playerNames}
        scores={scores}
        hearts={hearts}
        onRestart={onRestart}
        onExit={onExit}
      />
    );
  }

  const currentName = config.playerNames[turn];

  return (
    <>
      <MiniPlayers names={config.playerNames} scores={scores} hearts={hearts} turn={turn} />
      <section className="mini-stage">
        <span className="mini-stage-icon">
          <Icon name="layers" size={34} />
        </span>
        <p className="eyebrow">CARD {Math.min(drawn + 1, deck.length)} / {deck.length}</p>
        <h1>轮到 {currentName}</h1>
        <p className="mini-stage-lede">
          {deck.length
            ? '抽一张卡，完成它，或者跳过。每次抽卡后换对方。'
            : '当前题库没有这个等级的卡，换一套题库再开始。'}
        </p>
        <button
          className="mini-primary"
          onClick={draw}
          disabled={!!card || done || deck.length === 0}
        >
          <Icon name="layers" size={20} />
          抽一张
        </button>
      </section>
      <p className="mini-note">
        <Icon name="heart" size={12} />
        跳过只失去一枚心动徽章，不扣其他进度。
      </p>
      {card && (
        <MiniTaskModal
          card={card}
          playerName={currentName}
          onComplete={() => resolve(true)}
          onSkip={() => resolve(false)}
        />
      )}
    </>
  );
}

type MineKind = 'bomb' | 'blank' | 'sweet' | 'truth' | 'dare' | 'duo';

function makeMineBoard(): MineKind[] {
  const kinds: MineKind[] = [
    ...Array<MineKind>(3).fill('bomb'),
    ...Array<MineKind>(6).fill('truth'),
    ...Array<MineKind>(6).fill('dare'),
    ...Array<MineKind>(5).fill('sweet'),
    ...Array<MineKind>(3).fill('duo'),
    ...Array<MineKind>(2).fill('blank')
  ];
  return shuffle(kinds);
}

const MINE_META: Record<MineKind, { label: string; icon: 'bomb' | 'check' | 'heart' | 'chat' | 'spark' | 'duo' }> = {
  bomb: { label: '炸弹', icon: 'bomb' },
  blank: { label: '空白', icon: 'check' },
  sweet: { label: '甜蜜', icon: 'heart' },
  truth: { label: '真心话', icon: 'chat' },
  dare: { label: '大冒险', icon: 'spark' },
  duo: { label: '合拍', icon: 'duo' }
};

function MineMode({
  config,
  packs,
  sound,
  haptics,
  onRestart,
  onExit
}: {
  config: MiniConfig;
  packs: TaskPack[];
  sound: boolean;
  haptics: boolean;
  onRestart: () => void;
  onExit: () => void;
}) {
  const [board] = useState<MineKind[]>(makeMineBoard);
  const [revealed, setRevealed] = useState<boolean[]>(() => Array(25).fill(false));
  const [turn, setTurn] = useState<PlayerIndex>(0);
  const [scores, setScores] = useState<Scores>([0, 0]);
  const [hearts, setHearts] = useState<Hearts>([3, 3]);
  const [card, setCard] = useState<TaskCard | null>(null);
  const [done, setDone] = useState(false);

  const advance = (nextRevealed: boolean[]) => {
    if (nextRevealed.every(Boolean)) {
      setDone(true);
      return;
    }
    setTurn(turn === 0 ? 1 : 0);
  };

  const reveal = (index: number) => {
    if (done || card || revealed[index]) return;
    const nextRevealed = [...revealed];
    nextRevealed[index] = true;
    setRevealed(nextRevealed);
    const kind = board[index];
    playClick(sound);
    vibrate(haptics, 12);

    if (kind === 'bomb') {
      const nextHearts: Hearts = [...hearts];
      nextHearts[turn] = Math.max(0, nextHearts[turn] - 1);
      setHearts(nextHearts);
      playSkip(sound);
      vibrate(haptics, [20, 40, 20]);
      advance(nextRevealed);
      return;
    }
    if (kind === 'blank') {
      advance(nextRevealed);
      return;
    }
    setCard(drawForType(packs, config, kind));
    playTask(sound);
  };

  const resolveTask = (completed: boolean) => {
    if (!card) return;
    const nextScores: Scores = [...scores];
    const nextHearts: Hearts = [...hearts];
    if (completed) {
      nextScores[turn] += 1;
      playHeart(sound);
    } else {
      nextHearts[turn] = Math.max(0, nextHearts[turn] - 1);
      playSkip(sound);
    }
    setScores(nextScores);
    setHearts(nextHearts);
    setCard(null);
    advance(revealed);
  };

  if (done) {
    return (
      <MiniResult
        mode="mine"
        names={config.playerNames}
        scores={scores}
        hearts={hearts}
        onRestart={onRestart}
        onExit={onExit}
      />
    );
  }

  const opened = revealed.filter(Boolean).length;
  const currentName = config.playerNames[turn];

  return (
    <>
      <MiniPlayers names={config.playerNames} scores={scores} hearts={hearts} turn={turn} />
      <section className="mini-panel">
        <div className="mini-panel-head">
          <div>
            <p className="eyebrow">TURN {opened + 1}</p>
            <h1>轮到 {currentName}</h1>
            <p>翻开一格。炸弹只扣徽章，不淘汰。</p>
          </div>
          <span className="mini-remaining">{25 - opened} 格</span>
        </div>
        <div className="mine-grid">
          {board.map((kind, index) => {
            const isRevealed = revealed[index];
            const meta = MINE_META[kind];
            return (
              <button
                key={index}
                type="button"
                className={`mine-tile ${isRevealed ? `is-revealed is-${kind}` : ''}`}
                onClick={() => reveal(index)}
                disabled={isRevealed || !!card || done}
                aria-label={isRevealed ? `第${index + 1}格，${meta.label}` : `翻开第${index + 1}格`}
              >
                {isRevealed ? (
                  <>
                    <Icon name={meta.icon} size={18} />
                    <span>{meta.label}</span>
                  </>
                ) : (
                  <span className="mine-number">{String(index + 1).padStart(2, '0')}</span>
                )}
              </button>
            );
          })}
        </div>
        <div className="mine-legend">
          {(['sweet', 'truth', 'dare', 'duo', 'bomb'] as MineKind[]).map((kind) => (
            <span key={kind}>
              <Icon name={MINE_META[kind].icon} size={12} />
              {MINE_META[kind].label}
            </span>
          ))}
        </div>
      </section>
      {card && (
        <MiniTaskModal
          card={card}
          playerName={currentName}
          onComplete={() => resolveTask(true)}
          onSkip={() => resolveTask(false)}
        />
      )}
    </>
  );
}

function Die({ value }: { value: number }) {
  const dots = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  }[value] ?? [4];
  return (
    <span className="mini-die" aria-label={`骰子 ${value} 点`}>
      {Array.from({ length: 9 }, (_, index) => (
        <i key={index} className={dots.includes(index) ? 'is-on' : ''} />
      ))}
    </span>
  );
}

function DiceMode({
  config,
  sound,
  haptics,
  onRestart,
  onExit
}: {
  config: MiniConfig;
  sound: boolean;
  haptics: boolean;
  onRestart: () => void;
  onExit: () => void;
}) {
  const [round, setRound] = useState(1);
  const [turn, setTurn] = useState<PlayerIndex>(0);
  const [scores, setScores] = useState<Scores>([0, 0]);
  const [hearts, setHearts] = useState<Hearts>([3, 3]);
  const [values, setValues] = useState<[number, number] | null>(null);
  const [done, setDone] = useState(false);

  const roll = () => {
    if (values || done) return;
    setValues([1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]);
    playRoll(sound);
    vibrate(haptics, 18);
  };

  const resolve = (completed: boolean) => {
    if (!values) return;
    const nextScores: Scores = [...scores];
    const nextHearts: Hearts = [...hearts];
    if (completed) {
      nextScores[turn] += 1;
      playHeart(sound);
    } else {
      nextHearts[turn] = Math.max(0, nextHearts[turn] - 1);
      playSkip(sound);
    }
    setScores(nextScores);
    setHearts(nextHearts);
    setValues(null);
    if (round >= 8) {
      setDone(true);
    } else {
      setRound((value) => value + 1);
      setTurn(turn === 0 ? 1 : 0);
    }
  };

  if (done) {
    return (
      <MiniResult
        mode="dice"
        names={config.playerNames}
        scores={scores}
        hearts={hearts}
        onRestart={onRestart}
        onExit={onExit}
      />
    );
  }

  const action = values ? DICE_ACTIONS[values[0] - 1] : null;
  const time = values ? DICE_TIMES[values[1] - 1] : null;
  const currentName = config.playerNames[turn];

  return (
    <>
      <MiniPlayers names={config.playerNames} scores={scores} hearts={hearts} turn={turn} />
      <section className="mini-panel dice-panel">
        <div className="mini-panel-head">
          <div>
            <p className="eyebrow">NIGHT ROUND {round} / 8</p>
            <h1>轮到 {currentName}</h1>
            <p>两颗骰子，组合出一个今晚的小片段。</p>
          </div>
          <span className="mini-level-badge">L3</span>
        </div>
        <div className="mini-dice-row">
          <Die value={values?.[0] ?? 1} />
          <Die value={values?.[1] ?? 1} />
        </div>
        {values && action && time ? (
          <div className="mini-prompt is-private">
            <p className="eyebrow">YOUR PROMPT</p>
            <h2>{action}</h2>
            <p>{time}。不想做可以跳过，边界优先。</p>
            <div className="mini-prompt-actions">
              <button className="btn btn-primary" onClick={() => resolve(true)}>
                完成啦
              </button>
              <button className="text-button" onClick={() => resolve(false)}>
                跳过
              </button>
            </div>
          </div>
        ) : (
          <button className="mini-primary" onClick={roll}>
            <Icon name="dice" size={20} />
            掷两颗骰子
          </button>
        )}
        <p className="mini-private-note">
          <Icon name="shield" size={12} />
          私密模式 · 双方同意 · 随时可以停
        </p>
      </section>
    </>
  );
}

export function MiniGameScreen({
  mode,
  config,
  packs,
  sound,
  haptics,
  onExit
}: {
  mode: MiniMode;
  config: MiniConfig;
  packs: TaskPack[];
  sound: boolean;
  haptics: boolean;
  onExit: () => void;
}) {
  const [run, setRun] = useState(0);
  const restart = () => {
    playClick(sound);
    setRun((value) => value + 1);
  };

  return (
    <main className="mini screen">
      <header className="topbar">
        <button className="icon-button" onClick={onExit} aria-label="返回首页">
          <Icon name="back" size={19} />
        </button>
        <div className="topbar-title">
          <small>MINI GAME</small>
          <strong>{MODE_TITLES[mode]}</strong>
        </div>
        <span className={`mini-level-badge ${mode === 'dice' ? 'is-private' : ''}`}>
          {mode === 'dice' ? 'L3 夜色' : `L${config.level}`}
        </span>
      </header>
      <p className="mini-mode-desc">{MODE_DESCRIPTIONS[mode]}</p>
      {mode === 'cards' && (
        <CardsMode
          key={run}
          config={config}
          packs={packs}
          sound={sound}
          haptics={haptics}
          onRestart={restart}
          onExit={onExit}
        />
      )}
      {mode === 'mine' && (
        <MineMode
          key={run}
          config={config}
          packs={packs}
          sound={sound}
          haptics={haptics}
          onRestart={restart}
          onExit={onExit}
        />
      )}
      {mode === 'dice' && (
        <DiceMode
          key={run}
          config={config}
          sound={sound}
          haptics={haptics}
          onRestart={restart}
          onExit={onExit}
        />
      )}
    </main>
  );
}
