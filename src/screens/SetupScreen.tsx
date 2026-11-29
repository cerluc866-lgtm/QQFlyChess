import { useMemo, useState } from 'react';
import { BOARD_LABELS, BOARD_MINUTES } from '../game/board';
import type { BoardSize, GameConfig, IntimacyLevel, TaskPack } from '../game/types';
import { cardsAtLevel } from '../game/tasks';
import { Icon } from '../components/Icons';
import { PrivateGate } from '../components/PrivateGate';
import { Toggle } from '../components/Ui';

const BOARD_OPTIONS: BoardSize[] = [24, 36, 48];

export function SetupScreen({
  names,
  onNames,
  packs,
  privateUnlocked,
  onUnlockPrivate,
  onStart,
  onBack
}: {
  names: [string, string];
  onNames: (names: [string, string]) => void;
  packs: TaskPack[];
  privateUnlocked: boolean;
  onUnlockPrivate: () => void;
  onStart: (config: GameConfig) => void;
  onBack: () => void;
}) {
  const [boardSize, setBoardSize] = useState<BoardSize>(36);
  const [selectedPacks, setSelectedPacks] = useState<string[]>(['daily', 'questions']);
  const [level, setLevel] = useState<IntimacyLevel>(1);
  const [timer, setTimer] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [hint, setHint] = useState('');

  const selected = useMemo(
    () => packs.filter((pack) => selectedPacks.includes(pack.id)),
    [packs, selectedPacks]
  );
  const levelCardCount = cardsAtLevel(packs, selectedPacks, level);
  const canStart =
    selectedPacks.length > 0 &&
    levelCardCount > 0 &&
    names[0].trim().length > 0 &&
    names[1].trim().length > 0;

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
    const withoutLast = selectedPacks.length >= 2 ? selectedPacks.slice(1) : selectedPacks;
    if (!withoutLast.includes('night')) setSelectedPacks([...withoutLast, 'night']);
  };

  return (
    <main className="setup screen">
      <header className="topbar">
        <button className="icon-button" onClick={onBack} aria-label="返回首页">
          <Icon name="back" size={19} />
        </button>
        <div className="topbar-title">
          <small>FLIGHT PLAN</small>
          <strong>准备起飞</strong>
        </div>
        <span className="topbar-spacer" />
      </header>

      <section className="setup-hero">
        <p className="eyebrow">BEFORE WE TAKE OFF</p>
        <h1>今晚，想怎么飞？</h1>
        <p>不用做很多决定。选一条航线、一套题目，剩下的交给骰子。</p>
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

      <section className="setup-section">
        <div className="section-title">
          <span className="section-index">02</span>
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

      <section className="setup-section">
        <div className="section-title">
          <span className="section-index">03</span>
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

      <section className="setup-section">
        <div className="section-title">
          <span className="section-index">04</span>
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

      <section className="setup-section setup-timer">
        <div className="toggle-row">
          <div>
            <h3>建议计时</h3>
            <p>给需要时间的任务一个温柔提醒，不强制，也不会判负。</p>
          </div>
          <Toggle checked={timer} onChange={setTimer} label="建议计时" />
        </div>
      </section>

      <div className="setup-footer">
        <div className="setup-summary">
          <span>{boardSize} 格</span>
          <span>{selected.length} 套题库</span>
          <span>L{level}</span>
          <span>{levelCardCount} 张本档卡</span>
        </div>
        <button className="btn btn-primary btn-large" disabled={!canStart} onClick={() => onStart({
          boardSize,
          packIds: selectedPacks,
          level,
          playerNames: [names[0].trim(), names[1].trim()],
          timer
        })}>
          <Icon name="plane" size={18} />
          起飞
        </button>
        {!canStart && (
          <p className="inline-hint">
            {levelCardCount === 0
              ? `当前题库没有 L${level} 的卡，换一套题库或调整等级。`
              : '先给两个人都起个名字，再选一套题库。'}
          </p>
        )}
      </div>

      <PrivateGate open={gateOpen} onClose={() => setGateOpen(false)} onConfirm={handleUnlocked} />
    </main>
  );
}
