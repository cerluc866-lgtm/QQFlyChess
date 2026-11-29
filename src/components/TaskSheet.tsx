import { useEffect, useState } from 'react';
import type { GameState, TaskType } from '../game/types';
import { CELL_LABELS } from '../game/board';
import { Icon } from './Icons';

const TASK_META: Record<TaskType, { label: string; icon: 'heart' | 'chat' | 'spark' | 'duo' | 'flag' }> = {
  sweet: { label: '甜蜜任务', icon: 'heart' },
  truth: { label: '真心话', icon: 'chat' },
  dare: { label: '大冒险', icon: 'spark' },
  duo: { label: '合拍任务', icon: 'duo' },
  finale: { label: '终点卡', icon: 'flag' }
};

export function TaskSheet({
  game,
  canSwap,
  busy,
  timerEnabled,
  onComplete,
  onSwap,
  onSkip
}: {
  game: GameState;
  canSwap: boolean;
  busy: boolean;
  timerEnabled: boolean;
  onComplete: () => void;
  onSwap: () => void;
  onSkip: () => void;
}) {
  const pending = game.pendingTask;
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (!pending || !timerEnabled || !pending.card.durationSec) {
      setRemaining(null);
      return;
    }
    setRemaining(pending.card.durationSec);
    const timer = window.setInterval(() => {
      setRemaining((value) => (value === null ? null : Math.max(0, value - 1)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pending?.card.id, timerEnabled]);

  if (!pending) return null;

  const { card, playerId } = pending;
  const player = game.players.find((item) => item.id === playerId);
  const meta = TASK_META[card.type] ?? TASK_META.sweet;
  const isFinale = pending.type === 'finale' || card.type === 'finale';
  const isPrivate = card.level === 3;
  const total = card.durationSec ?? 0;
  const progress = remaining !== null && total ? Math.max(0, remaining / total) : null;

  return (
    <div className="task-overlay" role="presentation">
      <div className="task-backdrop" />
      <section
        className={`task-sheet ${isPrivate ? 'is-private' : ''} type-${pending.type}`}
        role="dialog"
        aria-modal="true"
        aria-label={`${meta.label}，${player?.name ?? '玩家'}`}
      >
        <div className="task-tape" aria-hidden="true" />
        <div className="task-head">
          <span className="task-kind">
            <Icon name={meta.icon} size={15} />
            {meta.label}
          </span>
          <span className="task-player">{player?.name}</span>
          {isPrivate && (
            <span className="task-private">
              <Icon name="lock" size={12} />
              仅本机
            </span>
          )}
        </div>

        <p className="task-text">{card.text}</p>

        <div className="task-meta">
          {card.durationSec ? <span>{card.durationSec} 秒</span> : null}
          <span>L{card.level}</span>
          {card.tags?.slice(0, 2).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
          <span>{CELL_LABELS[game.board[pending.cellIndex]?.type ?? 'sweet']}</span>
        </div>

        {remaining !== null && total > 0 && (
          <div className={`task-timer ${remaining === 0 ? 'is-done' : ''}`}>
            <div className="task-timer-bar">
              <span style={{ width: `${(progress ?? 0) * 100}%` }} />
            </div>
            <span>{remaining === 0 ? '时间到，你们决定' : `建议 ${remaining} 秒`}</span>
          </div>
        )}

        <div className="task-actions">
          <button className="btn btn-dark btn-task-primary" onClick={onComplete} disabled={busy}>
            {isFinale ? '抵达终点' : '完成啦'}
            <Icon name="check" size={17} />
          </button>
          {!isFinale && (
            <button className="btn btn-paper" onClick={onSwap} disabled={busy || !canSwap}>
              换一个 · {player?.swapsLeft ?? 0}
            </button>
          )}
          <button className="text-button task-skip" onClick={onSkip} disabled={busy}>
            {isFinale ? '这次跳过' : '跳过'}
          </button>
        </div>

        <p className="task-footnote">
          {isFinale
            ? '今晚的航线到这里，收下这一刻就好。'
            : '不想做也没关系，换一个或者跳过，不会扣进度。'}
        </p>
      </section>
    </div>
  );
}
