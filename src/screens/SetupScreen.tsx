import { useMemo, useState } from 'react';
import { BOARD_LABELS, BOARD_MINUTES } from '../game/board';
import type { BoardSize, GameConfig, TaskPack } from '../game/types';
import type { MiniConfig, MiniMode } from '../minigames/types';
import { DICE_ACTION_THEMES, DICE_BODY_THEMES } from '../data/diceThemes';
import { POSE_CATEGORIES, POSE_IMAGES } from '../data/poseImages';
import { cardCount } from '../game/tasks';
import { Icon } from '../components/Icons';
import { Toggle } from '../components/Ui';

const BOARD_OPTIONS: BoardSize[] = [24, 36, 48];

type PlayMode = 'board' | MiniMode;

const PLAY_MODES: Array<{
  id: PlayMode;
  name: string;
  tagline: string;
  icon: 'plane' | 'layers' | 'bomb' | 'dice' | 'image';
}> = [
  { id: 'board', name: '航线飞行棋', tagline: '掷骰走格，抽任务', icon: 'plane' },
  { id: 'cards', name: '心动抽卡', tagline: '轮流抽 10 张任务', icon: 'layers' },
  { id: 'mine', name: '默契扫雷', tagline: '翻格找任务，避开炸弹', icon: 'bomb' },
  { id: 'dice', name: '主题骰子', tagline: '选动作与部位主题', icon: 'dice' },
  { id: 'pose', name: '姿势模式', tagline: '男方女方轮流抽姿势卡', icon: 'image' }
];

const MODE_LABELS: Record<PlayMode, string> = {
  board: '航线飞行棋',
  cards: '心动抽卡',
  mine: '默契扫雷',
  dice: '主题骰子',
  pose: '姿势模式'
};

export function SetupScreen({
  names,
  onNames,
  packs,
  onStart,
  onStartMini,
  onBack
}: {
  names: [string, string];
  onNames: (names: [string, string]) => void;
  packs: TaskPack[];
  onStart: (config: GameConfig) => void;
  onStartMini: (mode: MiniMode, config: MiniConfig) => void;
  onBack: () => void;
}) {
  const [mode, setMode] = useState<PlayMode>('board');
  const [boardSize, setBoardSize] = useState<BoardSize>(36);
  const [selectedPacks, setSelectedPacks] = useState<string[]>(['sweet', 'love']);
  const [timer, setTimer] = useState(false);
  const [actionThemeId, setActionThemeId] = useState(DICE_ACTION_THEMES[0]?.id ?? '');
  const [bodyThemeId, setBodyThemeId] = useState(DICE_BODY_THEMES[0]?.id ?? '');
  const [hint, setHint] = useState('');

  const selected = useMemo(
    () => packs.filter((pack) => selectedPacks.includes(pack.id)),
    [packs, selectedPacks]
  );
  const selectedCardCount = cardCount(packs, selectedPacks);
  const actionTheme = DICE_ACTION_THEMES.find((theme) => theme.id === actionThemeId);
  const bodyTheme = DICE_BODY_THEMES.find((theme) => theme.id === bodyThemeId);
  const canStart =
    names[0].trim().length > 0 &&
    names[1].trim().length > 0 &&
    (mode === 'dice'
      ? !!actionTheme && !!bodyTheme
      : mode === 'pose'
        ? POSE_IMAGES.length > 0
        : selectedPacks.length > 0 && selectedCardCount > 0);

  const togglePack = (pack: TaskPack) => {
    if (selectedPacks.includes(pack.id)) {
      if (selectedPacks.length === 1) {
        setHint('至少留一套主题，不然今晚没有题目可抽。');
        return;
      }
      setSelectedPacks(selectedPacks.filter((id) => id !== pack.id));
      setHint('');
      return;
    }
    if (selectedPacks.length >= 2) {
      setHint('最多同时使用 2 套主题，先取消一套再选。');
      return;
    }
    setSelectedPacks([...selectedPacks, pack.id]);
    setHint('');
  };

  const startNow = () => {
    const playerNames: [string, string] = [names[0].trim(), names[1].trim()];
    if (mode === 'board') {
      onStart({
        boardSize,
        packIds: selectedPacks,
        playerNames,
        timer
      });
      return;
    }
    onStartMini(mode, {
      packIds: selectedPacks,
      playerNames,
      actionThemeId,
      bodyThemeId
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
        <p>选一种玩法、最多两套主题，剩下的交给骰子、卡牌或姿势牌。</p>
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
            <p>五种都可以；想轻松一点，就抽卡、扫雷或抽姿势。</p>
          </div>
        </div>
        <div className="mode-grid">
          {PLAY_MODES.map((option) => {
            const active = mode === option.id;
            return (
              <button
                key={option.id}
                className={`mode-card ${active ? 'is-selected' : ''}`}
                onClick={() => {
                  setMode(option.id);
                  setHint('');
                }}
                aria-pressed={active}
              >
                <span className="mode-card-icon">
                  <Icon name={option.icon} size={18} />
                </span>
                <b>{option.name}</b>
                <small>{option.tagline}</small>
                {active ? (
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

      {(mode === 'board' || mode === 'cards' || mode === 'mine') && (
        <section className="setup-section">
          <div className="section-title">
            <span className="section-index">{mode === 'board' ? '04' : '03'}</span>
            <div>
              <h2>今晚的主题</h2>
              <p>最多选 2 套。题库不再分级，所有主题都直接可用。</p>
            </div>
          </div>
          <div className="pack-grid">
            {packs.map((pack) => {
              const active = selectedPacks.includes(pack.id);
              return (
                <button
                  key={pack.id}
                  className={`pack-card ${active ? 'is-selected' : ''}`}
                  style={{ '--pack-accent': pack.accent } as React.CSSProperties}
                  onClick={() => togglePack(pack)}
                  aria-pressed={active}
                >
                  <span className="pack-top">
                    <span className="pack-swatch" />
                    <span className="pack-level">{pack.cards.length} 张</span>
                    {active ? <Icon name="check" size={15} /> : null}
                  </span>
                  <b>{pack.name}</b>
                  <small>{pack.tagline}</small>
                  <span className="pack-bottom">
                    <span>{pack.cards.length} 张卡</span>
                    {pack.builtin ? <span>内置</span> : <span>我的</span>}
                  </span>
                </button>
              );
            })}
          </div>
          {hint && <p className="inline-hint">{hint}</p>}
        </section>
      )}

      {mode === 'dice' && (
        <section className="setup-section">
          <div className="section-title">
            <span className="section-index">03</span>
            <div>
              <h2>选择骰子主题</h2>
              <p>一颗动作骰子，一颗部位骰子；两边各选一个主题。</p>
            </div>
          </div>
          <div className="dice-theme-groups">
            <div className="dice-theme-group">
              <div className="dice-theme-heading">
                <Icon name="dice" size={15} />
                <b>动作主题</b>
              </div>
              <div className="dice-theme-list">
                {DICE_ACTION_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    className={`dice-theme-card ${actionThemeId === theme.id ? 'is-selected' : ''}`}
                    style={{ '--theme-accent': theme.accent } as React.CSSProperties}
                    onClick={() => setActionThemeId(theme.id)}
                  >
                    <b>{theme.name}</b>
                    <small>{theme.desc}</small>
                    {actionThemeId === theme.id ? <Icon name="check" size={13} /> : null}
                  </button>
                ))}
              </div>
            </div>
            <div className="dice-theme-group">
              <div className="dice-theme-heading">
                <Icon name="heart" size={15} />
                <b>部位主题</b>
              </div>
              <div className="dice-theme-list">
                {DICE_BODY_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    className={`dice-theme-card ${bodyThemeId === theme.id ? 'is-selected' : ''}`}
                    style={{ '--theme-accent': theme.accent } as React.CSSProperties}
                    onClick={() => setBodyThemeId(theme.id)}
                  >
                    <b>{theme.name}</b>
                    <small>{theme.desc}</small>
                    {bodyThemeId === theme.id ? <Icon name="check" size={13} /> : null}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p className="inline-hint">
            两个主题会组合成一张提示卡，例如「{actionTheme?.actions[0].replace('{part}', bodyTheme?.parts[0] ?? '')}」。
          </p>
        </section>
      )}

      {mode === 'pose' && (
        <section className="setup-section">
          <div className="section-title">
            <span className="section-index">03</span>
            <div>
              <h2>姿势牌堆</h2>
              <p>
                共 {POSE_IMAGES.length} 张姿势参考。每局随机抽 6 张，不重复；
                男方先抽，之后轮流。
              </p>
            </div>
          </div>
          <div className="pose-overview">
            <div className="pose-overview-head">
              <span className="pose-overview-icon">
                <Icon name="image" size={19} />
              </span>
              <div>
                <b>抽到后一起尝试</b>
                <small>确认或跳过都算一轮；量力而行，随时可以停。</small>
              </div>
            </div>
            <div className="pose-category-chips">
              {POSE_CATEGORIES.map((category) => (
                <span key={category.name}>
                  {category.label}
                  <i>{category.count}</i>
                </span>
              ))}
            </div>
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
          {mode === 'board' || mode === 'cards' || mode === 'mine' ? (
            <>
              <span>{selected.length} 套主题</span>
              <span>{selectedCardCount} 张卡</span>
            </>
          ) : null}
          {mode === 'dice' ? (
            <span>
              {actionTheme?.name} × {bodyTheme?.name}
            </span>
          ) : null}
          {mode === 'pose' ? <span>6 轮 · 男方女方轮流</span> : null}
        </div>
        <button className="btn btn-primary btn-large" disabled={!canStart} onClick={startNow}>
          <Icon
            name={
              mode === 'board'
                ? 'plane'
                : mode === 'dice'
                  ? 'dice'
                  : mode === 'cards'
                    ? 'layers'
                    : mode === 'mine'
                      ? 'bomb'
                      : 'image'
            }
            size={18}
          />
          {mode === 'board'
            ? '起飞'
            : mode === 'dice'
              ? '掷骰子'
              : mode === 'cards'
                ? '开始抽卡'
                : mode === 'mine'
                  ? '开始扫雷'
                  : '开始抽姿势'}
        </button>
        {!canStart && (
          <p className="inline-hint">
            {names[0].trim().length === 0 || names[1].trim().length === 0
              ? '先给两个人都起个名字。'
              : mode === 'dice'
                ? '先选好动作主题和部位主题。'
                : mode === 'pose'
                  ? '姿势牌堆还没有加载。'
                  : '先选至少一套主题。'}
          </p>
        )}
      </div>
    </main>
  );
}
