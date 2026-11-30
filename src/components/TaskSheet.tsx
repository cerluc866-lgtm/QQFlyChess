import { useEffect, useState } from 'react';
import type { GameState, TaskExecutor, TaskType } from '../game/types';
import { CELL_LABELS } from '../game/board';
import { Icon } from './Icons';

const TASK_META: Record<TaskType, { label: string; icon: 'heart' | 'flag' }> = {
  task: { label: '主题任务', icon: 'heart' },
  finale: { label: '终点卡', icon: 'flag' }
};

const EXECUTOR_LABELS: Record<TaskExecutor, string> = {
  male: '男方执行',
  female: '女方执行',
  both: '双方一起'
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
  const meta = TASK_META[card.type] ?? TASK_META.task;
  const isFinale = pending.type === 'finale' || card.type === 'finale';
  const total = card.durationSec ?? 0;
  const progress = remaining !== null && total ? Math.max(0, remaining / total) : null;
  const moveDelta = card.moveDelta ?? 0;

  return (
    <div className="task-overlay" role="presentation">
      <div className="task-backdrop" />
      <section
        className={`task-sheet type-${pending.type}`}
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
        </div>

        <p className="task-text">{card.text}</p>

        <div className="task-meta">
          <span className="task-executor">{EXECUTOR_LABELS[card.executor] ?? EXECUTOR_LABELS.both}</span>
          {moveDelta !== 0 && (
            <span>
              {moveDelta > 0
                ? `完成后前进 ${moveDelta} 格`
                : `完成后后退 ${Math.abs(moveDelta)} 格`}
            </span>
          )}
          {card.durationSec ? <span>{card.durationSec} 秒</span> : null}
          {card.tags?.slice(0, 2).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
          <span>{CELL_LABELS[game.board[pending.cellIndex]?.type ?? 'task']}</span>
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
            跳过并退回
          </button>
        </div>

        <p className="task-footnote">
          {isFinale
            ? '跳过不会算抵达，会退回掷骰前的位置。'
            : '不想做也没关系；跳过会退回掷骰前的位置，不会保留这次前进。'}
        </p>
      </section>
    </div>
  );
}
