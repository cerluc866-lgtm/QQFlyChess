import { useEffect, useMemo, useState } from 'react';
import type { GameController } from '../hooks/useGame';
import { canSwap, lastIndex } from '../game/engine';
import { CELL_LABELS, chapterName } from '../game/board';
import type { CellType, PlayerId, PlayerState } from '../game/types';
import { Board } from '../components/Board';
import { Dice } from '../components/Dice';
import { Icon, CellIcon } from '../components/Icons';
import { TaskSheet } from '../components/TaskSheet';
import { ConfirmDialog, Modal } from '../components/Ui';

const TURN_HINTS = {
  ready: '点击骰子，出发。',
  task: '先完成这张任务卡。',
  resolving: '气流正在改变航线。',
  finished: '今晚的航线抵达了。'
} as const;

export function PlayScreen({ controller }: { controller: GameController }) {
  const { game, settings, rolling, animating } = controller;
  const [pauseOpen, setPauseOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [restartOpen, setRestartOpen] = useState(false);
  const [shielded, setShielded] = useState(false);

  const isPrivateGame = game?.config.level === 3;

  useEffect(() => {
    if (!isPrivateGame || !settings.privacyShield) return;
    const handleVisibility = () => {
      if (document.hidden) setShielded(true);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [isPrivateGame, settings.privacyShield]);

  const legend = useMemo(() => {
    if (!game) return [];
    const types = [...new Set(game.board.map((cell) => cell.type))].filter(
      (type): type is CellType => type !== 'start' && type !== 'finish'
    );
    return types;
  }, [game]);

  if (!game) return null;

  const current = game.players.find((player) => player.id === game.turn) ?? game.players[0];
  const goal = lastIndex(game);
  const showTask = game.phase === 'task' && !rolling && !animating && !!game.pendingTask;
  const canRollNow = game.phase === 'ready' && !rolling && !animating;
  const chapter = chapterName(game.board[current.position]?.chapter ?? 1);
  const turnExtra = game.extraRoll && game.phase === 'ready';

  const rollLabel = turnExtra ? '再掷一次' : '掷骰子';

  const handleSound = () => controller.updateSettings({ sound: !settings.sound });

  return (
    <main className="play screen">
      <header className="topbar play-topbar">
        <button className="icon-button" onClick={() => setPauseOpen(true)} aria-label="暂停">
          <Icon name="pause" size={18} />
        </button>
        <div className="play-brand">
          <span className="brand-mark brand-mark-small">
            <Icon name="plane" size={17} />
          </span>
          <span>
            <strong>心航线</strong>
            <small>
              第 {game.turnNumber} 回合 · {chapter}
            </small>
          </span>
        </div>
        <div className="topbar-actions">
          <button className="icon-button" onClick={handleSound} aria-label={settings.sound ? '静音' : '打开声音'}>
            <Icon name={settings.sound ? 'volume' : 'mute'} size={18} />
          </button>
          <button className="icon-button" onClick={() => setPauseOpen(true)} aria-label="更多">
            <Icon name="settings" size={18} />
          </button>
        </div>
      </header>

      <div className="play-status">
        <div className="players-strip">
          <PlayerCard player={game.players[0]} active={game.turn === 'a'} goal={goal} tone="a" />
          <span className="versus">
            <Icon name="heart" size={13} />
          </span>
          <PlayerCard player={game.players[1]} active={game.turn === 'b'} goal={goal} tone="b" />
        </div>
        <span className="chapter-pill">
          {chapter}
          <i style={{ width: `${(current.position / goal) * 100}%` }} />
        </span>
      </div>

      <div className="game-layout">
        <section className={`board-card ${animating ? 'is-flying' : ''}`}>
          <div className="board-card-head">
            <span>
              <b>{game.config.boardSize}</b> 格航线
            </span>
            <span className="board-progress">
              {current.position} / {goal}
            </span>
          </div>
          <Board game={game} animating={animating} />
          {game.pendingEffect && (
            <div className={`effect-chip effect-${game.pendingEffect.type}`}>
              <Icon name={game.pendingEffect.type === 'tailwind' ? 'wind' : 'rain'} size={16} />
              {game.pendingEffect.type === 'tailwind' ? '气流 · 向前 2 格' : '乱流 · 后退 2 格'}
            </div>
          )}
          {game.lastMove?.bounced ? (
            <div className="bounce-chip">
              <Icon name="flag" size={15} />
              越过终点，退回 {game.lastMove.bounced} 格
            </div>
          ) : null}
          {game.lastMove?.kind === 'rollback' ? (
            <div className="rollback-chip">
              <Icon name="back" size={15} />
              任务未完成，已退回掷骰前
            </div>
          ) : null}
          {animating && (
            <span className="flying-label">
              <Icon name="plane" size={13} />
              飞行中
            </span>
          )}
        </section>

        <aside className="game-sidebar">
          <section className={`turn-card ${turnExtra ? 'is-extra' : ''}`}>
            <div className="turn-kicker">
              {turnExtra ? 'TAILWIND · 再飞一次' : `TURN ${String(game.turnNumber).padStart(2, '0')}`}
            </div>
            <h2>{turnExtra ? `${current.name}，再飞一次` : `轮到 ${current.name}`}</h2>
            <p>{TURN_HINTS[game.phase]}</p>
            <div className="dice-row">
              <Dice
                value={game.lastRoll?.playerId === current.id ? game.lastRoll.value : null}
                rolling={rolling}
                disabled={!canRollNow}
                onRoll={controller.rollDice}
                label={rollLabel}
              />
            </div>
            <div className="turn-meta">
              <span>
                <Icon name="heart" size={12} />
                {current.hearts} 枚心动徽章
              </span>
              <span>{current.swapsLeft} 次换卡</span>
            </div>
          </section>

          <section className="log-card">
            <div className="log-head">
              <span>今晚的航线</span>
              <span className="live-dot">LIVE</span>
            </div>
            {game.log
              .slice(-5)
              .reverse()
              .map((entry) => (
                <div key={entry.id} className={`log-row ${entry.tone ? `tone-${entry.tone}` : ''}`}>
                  <span className="log-mark" />
                  <span>{entry.text}</span>
                </div>
              ))}
          </section>

          <section className="legend-card">
            <span className="legend-title">格子图例</span>
            <div className="legend-items">
              {legend.map((type) => (
                <span key={type}>
                  <i className={`legend-icon is-${type}`}>
                    <CellIcon type={type} size={12} />
                  </i>
                  {CELL_LABELS[type]}
                </span>
              ))}
            </div>
            <button className="text-button legend-help" onClick={() => setPauseOpen(true)}>
              玩法说明
            </button>
          </section>
        </aside>
      </div>

      <section className="mobile-notes">
        <div className="mobile-notes-head">
          <span>今晚的航线</span>
          <span className="live-dot">LIVE</span>
        </div>
        {game.log.slice(-3).reverse().map((entry) => (
          <div key={entry.id} className={`log-row ${entry.tone ? `tone-${entry.tone}` : ''}`}>
            <span className="log-mark" />
            <span>{entry.text}</span>
          </div>
        ))}
        <button className="text-button mobile-rules" onClick={() => setPauseOpen(true)}>
          查看玩法与图例
        </button>
      </section>

      <div className="mobile-quote">
        <Icon name="heart" size={14} />
        <span>今晚不赶时间。做完任务，记得看看 TA。</span>
      </div>

      <div className="mobile-dock">
        <div className="dock-player">
          <span className={`avatar avatar-${current.id}`}>{current.name.slice(0, 1)}</span>
          <span>
            <small>轮到</small>
            <b>{current.name}</b>
          </span>
        </div>
        <Dice
          value={game.lastRoll?.playerId === current.id ? game.lastRoll.value : null}
          rolling={rolling}
          disabled={!canRollNow}
          onRoll={controller.rollDice}
          label={rollLabel}
        />
      </div>

      {showTask && (
        <TaskSheet
          game={game}
          canSwap={canSwap(game)}
          busy={animating || rolling}
          timerEnabled={game.config.timer}
          onComplete={controller.completeTask}
          onSwap={controller.swapTask}
          onSkip={controller.skipTask}
        />
      )}

      <Modal
        open={pauseOpen}
        title="先停一下？"
        eyebrow="PAUSE"
        onClose={() => setPauseOpen(false)}
        actions={
          <>
            <button className="btn btn-secondary" onClick={() => setPauseOpen(false)}>
              继续飞
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setPauseOpen(false);
                setExitOpen(true);
              }}
            >
              保存并回首页
            </button>
          </>
        }
      >
        <div className="pause-summary">
          <span>
            <b>{game.turnNumber}</b>
            回合
          </span>
          <span>
            <b>{game.stats.tasks}</b>
            任务完成
          </span>
          <span>
            <b>{game.players[0].position + game.players[1].position}</b>
            总里程
          </span>
        </div>
        <p className="modal-lede">进度会自动保存在这台设备。想继续时，从首页点「继续上一局」。</p>
        <div className="pause-actions">
          <button
            className="text-button"
            onClick={() => {
              setPauseOpen(false);
              setRestartOpen(true);
            }}
          >
            重新开一局
          </button>
          <button className="text-button" onClick={() => setPauseOpen(false)}>
            查看棋盘
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        open={exitOpen}
        title="保存并下飞机？"
        description="当前进度会保存在本机，下次从首页继续。已经完成的任务也会保留在航线记录里。"
        confirmText="保存并回首页"
        onConfirm={controller.backHome}
        onClose={() => setExitOpen(false)}
      />

      <ConfirmDialog
        open={restartOpen}
        title="重新开一局？"
        description="当前进度会被新的一局覆盖，题库和名字会保留。"
        confirmText="重新开始"
        danger
        onConfirm={controller.restartGame}
        onClose={() => setRestartOpen(false)}
      />

      {shielded && (
        <div className="privacy-shield" role="dialog" aria-modal="true" aria-label="隐私遮罩">
          <div className="privacy-shield-card">
            <span className="privacy-shield-icon">
              <Icon name="lock" size={22} />
            </span>
            <h2>先遮一下</h2>
            <p>页面切到后台时自动遮住私密任务。确认周围没人，再继续。</p>
            <button className="btn btn-private" onClick={() => setShielded(false)}>
              继续
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

function PlayerCard({
  player,
  active,
  goal,
  tone
}: {
  player: PlayerState;
  active: boolean;
  goal: number;
  tone: PlayerId;
}) {
  return (
    <div className={`player-pill ${active ? 'is-active' : ''} tone-${tone}`}>
      <span className={`avatar avatar-${tone}`}>{player.name.slice(0, 1)}</span>
      <span className="player-pill-body">
        <span className="player-pill-name">
          {player.name}
          {active && <i>飞行中</i>}
        </span>
        <span className="player-meter">
          <i style={{ width: `${Math.max(4, (player.position / goal) * 100)}%` }} />
        </span>
      </span>
      <span className="player-hearts" aria-label={`${player.hearts} 枚心动徽章`}>
        {Array.from({ length: 3 }, (_, index) => (
          <Icon key={index} name={index < player.hearts ? 'heartFill' : 'heart'} size={11} />
        ))}
      </span>
    </div>
  );
}
