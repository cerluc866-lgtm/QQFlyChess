import { useMemo, useState } from 'react';
import { BOARD_LABELS, BOARD_MINUTES } from '../game/board';
import type { BoardSize, GameConfig, IntimacyLevel, TaskPack } from '../game/types';
import type { MiniConfig, MiniMode } from '../minigames/types';
import { cardsAtLevel } from '../game/tasks';
import { Icon } from '../components/Icons';
import { PrivateGate } from '../components/PrivateGate';
import { Toggle } from '../components/Ui';

const BOARD_OPTIONS: BoardSize[] = [24, 36, 48];

type PlayMode = 'board' | MiniMode;

const PLAY_MODES: Array<{
  id: PlayMode;
  name: string;
  tagline: string;
  icon: 'plane' | 'layers' | 'bomb' | 'dice';
  private?: boolean;
}> = [
  { id: 'board', name: '航线飞行棋', tagline: '掷骰走格，抽任务', icon: 'plane' },
  { id: 'cards', name: '心动抽卡', tagline: '轮流抽 10 张任务', icon: 'layers' },
  { id: 'mine', name: '默契扫雷', tagline: '翻格找任务，避开炸弹', icon: 'bomb' },
  { id: 'dice', name: '夜色骰子', tagline: '两颗骰子组合一个夜晚', icon: 'dice', private: true }
];

const MODE_LABELS: Record<PlayMode, string> = {
  board: '航线飞行棋',
  cards: '心动抽卡',
  mine: '默契扫雷',
  dice: '夜色骰子'
};

export function SetupScreen({
  names,
  onNames,
  packs,
  privateUnlocked,
  onUnlockPrivate,
  onStart,
  onStartMini,
  onBack
}: {
  names: [string, string];
  onNames: (names: [string, string]) => void;
  packs: TaskPack[];
  privateUnlocked: boolean;
  onUnlockPrivate: () => void;
  onStart: (config: GameConfig) => void;
  onStartMini: (mode: MiniMode, config: MiniConfig) => void;
  onBack: () => void;
}) {
  const [mode, setMode] = useState<PlayMode>('board');
  const [boardSize, setBoardSize] = useState<BoardSize>(36);
  const [selectedPacks, setSelectedPacks] = useState<string[]>(['daily', 'questions']);
  const [level, setLevel] = useState<IntimacyLevel>(1);
  const [timer, setTimer] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [pendingMode, setPendingMode] = useState<MiniMode | null>(null);
  const [hint, setHint] = useState('');

  const selected = useMemo(
    () => packs.filter((pack) => selectedPacks.includes(pack.id)),
    [packs, selectedPacks]
  );
  const levelCardCount = cardsAtLevel(packs, selectedPacks, level);
  const canStart =
    names[0].trim().length > 0 &&
    names[1].trim().length > 0 &&
    (mode === 'dice' ? privateUnlocked : selectedPacks.length > 0 && levelCardCount > 0);

  const togglePack = (pack: TaskPack) => {
    if (pack.level === 3 && !privateUnlocked) {
      setGateOpen(true);
      return;
    }
    if (selectedPacks.includes(pack.id)) {
      if (selectedPacks.length === 1) {
        setHint('至少留一套题库，不然今晚没有题目可抽。');
        return;
      }
      setSelectedPacks(selectedPacks.filter((id) => id !== pack.id));
      setHint('');
      return;
    }
    if (selectedPacks.length >= 2) {
      setHint('最多同时使用 2 套题库，先取消一套再选。');
      return;
    }
    setSelectedPacks([...selectedPacks, pack.id]);
    if (pack.level === 3) setLevel(3);
    setHint('');
  };

  const chooseMode = (nextMode: PlayMode) => {
    if (nextMode === 'dice' && !privateUnlocked) {
      setPendingMode('dice');
      setGateOpen(true);
      return;
    }
    setMode(nextMode);
    if (nextMode === 'dice') setLevel(3);
    if (nextMode !== 'dice' && mode === 'dice') setLevel(1);
    if (nextMode !== 'board') setTimer(false);
    setHint('');
  };

  const chooseLevel = (nextLevel: IntimacyLevel) => {
    if (nextLevel === 3 && !privateUnlocked) {
      setGateOpen(true);
      return;
    }
    setLevel(nextLevel);
    let nextPacks = selectedPacks;
    if (nextLevel === 3 && !selectedPacks.includes('night')) {
      const withoutLast = selectedPacks.length >= 2 ? selectedPacks.slice(1) : selectedPacks;
      nextPacks = [...withoutLast, 'night'];
      setSelectedPacks(nextPacks);
    }
    if (nextLevel < 3 && selectedPacks.includes('night')) {
      nextPacks = selectedPacks.filter((id) => id !== 'night');
      setSelectedPacks(nextPacks);
    }
    const count = cardsAtLevel(packs, nextPacks, nextLevel);
    setHint(
      count > 0
        ? ''
        : `当前题库没有 L${nextLevel} 的卡，换一套题库或调整等级。`
    );
  };

  const handleUnlocked = () => {
    onUnlockPrivate();
    setLevel(3);
    if (pendingMode === 'dice') {
      setMode('dice');
      setPendingMode(null);
      return;
    }
    const withoutLast = selectedPacks.length >= 2 ? selectedPacks.slice(1) : selectedPacks;
    if (!withoutLast.includes('night')) setSelectedPacks([...withoutLast, 'night']);
  };

  const startNow = () => {
    const playerNames: [string, string] = [names[0].trim(), names[1].trim()];
    if (mode === 'board') {
      onStart({
        boardSize,
        packIds: selectedPacks,
        level,
        playerNames,
        timer
      });
      return;
    }
    onStartMini(mode, {
      packIds: selectedPacks,
      level: mode === 'dice' ? 3 : level,
      playerNames
    });
  };

  return (
    <main className="setup screen">
      <header className="topbar">
        <button className="icon-button" onClick={onBack} aria-label="返回首页">
          <Icon name="back" size={19} />
        </button>
        <div className="topbar-title">
          <small>GAME PLAN</small>
          <strong>准备开始</strong>
        </div>
        <span className="topbar-spacer" />
      </header>

      <section className="setup-hero">
        <p className="eyebrow">BEFORE WE BEGIN</p>
        <h1>今晚，想怎么玩？</h1>
        <p>选一种玩法、一套题目，剩下的交给骰子或卡牌。</p>
      </section>

      <section className="setup-section names-section">
        <div className="section-title">
          <span className="section-index">01</span>
          <div>
            <h2>登机人</h2>
            <p>待会儿会这样称呼你们。</p>
          </div>
        </div>
        <div className="name-row name-row-compact">
          <label className="name-card">
            <span className="avatar avatar-a">{names[0].slice(0, 1) || 'A'}</span>
            <span className="name-field">
              <small>你的名字</small>
              <input
                value={names[0]}
                maxLength={8}
                placeholder="小满"
                onChange={(event) => onNames([event.target.value, names[1]])}
                aria-label="你的名字"
              />
            </span>
          </label>
          <span className="name-bridge" aria-hidden="true">
            <Icon name="heart" size={15} />
          </span>
          <label className="name-card">
            <span className="avatar avatar-b">{names[1].slice(0, 1) || 'B'}</span>
            <span className="name-field">
              <small>TA 的名字</small>
              <input
                value={names[1]}
                maxLength={8}
                placeholder="阿澈"
                onChange={(event) => onNames([names[0], event.target.value])}
                aria-label="TA 的名字"
              />
            </span>
          </label>
        </div>
      </section>

      <section className="setup-section mode-section">
        <div className="section-title">
          <span className="section-index">02</span>
          <div>
            <h2>今晚的玩法</h2>
            <p>四种都可以；想轻松一点，就抽卡或扫雷。</p>
          </div>
        </div>
        <div className="mode-grid">
          {PLAY_MODES.map((option) => {
            const active = mode === option.id;
            const locked = option.private && !privateUnlocked;
            return (
              <button
                key={option.id}
                className={`mode-card ${active ? 'is-selected' : ''} ${locked ? 'is-locked' : ''}`}
                onClick={() => chooseMode(option.id)}
                aria-pressed={active}
              >
                <span className="mode-card-icon">
                  <Icon name={option.icon} size={18} />
                </span>
                <b>{option.name}</b>
                <small>{option.tagline}</small>
                {locked ? (
                  <span className="mode-lock">
                    <Icon name="lock" size={11} />
                    L3
                  </span>
                ) : active ? (
                  <span className="mode-check">
                    <Icon name="check" size={13} />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      {mode === 'board' && (
        <section className="setup-section">
          <div className="section-title">
            <span className="section-index">03</span>
            <div>
              <h2>航线长度</h2>
              <p>第一次玩，建议标准局。</p>
            </div>
          </div>
          <div className="board-options">
            {BOARD_OPTIONS.map((size) => (
              <button
                key={size}
                className={`board-option ${boardSize === size ? 'is-selected' : ''}`}
                onClick={() => setBoardSize(size)}
              >
                <span className="board-option-dots" aria-hidden="true">
                  {Array.from({ length: size === 24 ? 12 : size === 36 ? 16 : 20 }, (_, index) => (
                    <i key={index} />
                  ))}
                </span>
                <b>{size} 格</b>
                <strong>{BOARD_LABELS[size]}</strong>
                <small>{BOARD_MINUTES[size]}</small>
              </button>
            ))}
          </div>
        </section>
      )}

      {mode !== 'dice' && (
        <section className="setup-section">
          <div className="section-title">
            <span className="section-index">{mode === 'board' ? '04' : '03'}</span>
            <div>
              <h2>今晚的题库</h2>
              <p>最多选 2 套。先选轻松的，也可以加一点心跳。</p>
            </div>
          </div>
          <div className="pack-grid">
            {packs.map((pack) => {
              const active = selectedPacks.includes(pack.id);
              const locked = pack.level === 3 && !privateUnlocked;
              const packLevelCount = pack.cards.filter((card) => card.level === level).length;
              return (
                <button
                  key={pack.id}
                  className={`pack-card ${active ? 'is-selected' : ''} ${locked ? 'is-locked' : ''}`}
                  style={{ '--pack-accent': pack.accent } as React.CSSProperties}
                  onClick={() => togglePack(pack)}
                  aria-pressed={active}
                >
                  <span className="pack-top">
                    <span className="pack-swatch" />
                    <span className="pack-level">{pack.levelLabel}</span>
                    {locked ? <Icon name="lock" size={14} /> : active ? <Icon name="check" size={15} /> : null}
                  </span>
                  <b>{pack.name}</b>
                  <small>{pack.tagline}</small>
                  <span className="pack-bottom">
                    <span className={packLevelCount === 0 ? 'is-empty-level' : ''}>
                      本档 {packLevelCount} 张
                    </span>
                    {pack.builtin ? (
                      <span>{packLevelCount === pack.cards.length ? '内置' : `共 ${pack.cards.length} 张`}</span>
                    ) : (
                      <span>我的</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          {hint && <p className="inline-hint">{hint}</p>}
        </section>
      )}

      {mode !== 'dice' && (
        <section className="setup-section">
          <div className="section-title">
            <span className="section-index">{mode === 'board' ? '05' : '04'}</span>
            <div>
              <h2>亲密度</h2>
              <p>只抽到这一档的卡；不想做随时可以跳过。</p>
            </div>
          </div>
          <div className="level-options">
            {([1, 2, 3] as IntimacyLevel[]).map((option) => (
              <button
                key={option}
                className={`level-option ${level === option ? 'is-selected' : ''} ${
                  option === 3 ? 'level-private' : ''
                }`}
                onClick={() => chooseLevel(option)}
              >
                <span className="level-dot" />
                <b>{option === 1 ? '温柔' : option === 2 ? '心动' : '夜色'}</b>
                <small>
                  {option === 1 ? '日常、聊天、拥抱' : option === 2 ? '更深一点的问答' : '年龄确认后解锁'}
                </small>
                {option === 3 && !privateUnlocked ? <Icon name="lock" size={14} /> : null}
              </button>
            ))}
          </div>
        </section>
      )}

      {mode === 'board' && (
        <section className="setup-section setup-timer">
          <div className="toggle-row">
            <div>
              <h3>建议计时</h3>
              <p>给需要时间的任务一个温柔提醒，不强制，也不会判负。</p>
            </div>
            <Toggle checked={timer} onChange={setTimer} label="建议计时" />
          </div>
        </section>
      )}

      <div className="setup-footer">
        <div className="setup-summary">
          <span>{MODE_LABELS[mode]}</span>
          {mode === 'board' ? <span>{boardSize} 格</span> : null}
          {mode !== 'dice' ? (
            <>
              <span>{selected.length} 套题库</span>
              <span>L{level}</span>
              <span>{levelCardCount} 张本档卡</span>
            </>
          ) : (
            <span>L3 · 8 轮</span>
          )}
        </div>
        <button className="btn btn-primary btn-large" disabled={!canStart} onClick={startNow}>
          <Icon name={mode === 'board' ? 'plane' : mode === 'dice' ? 'dice' : mode === 'cards' ? 'layers' : 'bomb'} size={18} />
          {mode === 'board' ? '起飞' : mode === 'dice' ? '掷骰子' : mode === 'cards' ? '开始抽卡' : '开始扫雷'}
        </button>
        {!canStart && (
          <p className="inline-hint">
            {mode === 'dice' && !privateUnlocked
              ? '夜色骰子需要先解锁私密模式。'
              : levelCardCount === 0 && mode !== 'dice'
                ? `当前题库没有 L${level} 的卡，换一套题库或调整等级。`
                : '先给两个人都起个名字，再选一套题库。'}
          </p>
        )}
      </div>

      <PrivateGate
        open={gateOpen}
        onClose={() => {
          setGateOpen(false);
          setPendingMode(null);
        }}
        onConfirm={handleUnlocked}
      />
    </main>
  );
}
