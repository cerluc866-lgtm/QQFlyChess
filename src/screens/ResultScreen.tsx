import type { GameController } from '../hooks/useGame';
import { lastIndex } from '../game/engine';
import { Icon, PlaneMark } from '../components/Icons';

export function ResultScreen({ controller }: { controller: GameController }) {
  const { game, notify } = controller;
  if (!game) return null;
  const winner = game.players.find((player) => player.id === game.winner) ?? game.players[0];
  const other = game.players.find((player) => player.id !== winner.id) ?? game.players[1];
  const goal = lastIndex(game);
  const highlights = [...game.completedTasks].reverse().slice(0, 3);

  const copyRoute = async () => {
    const lines = [
      '心航线 · 今晚的航线',
      `${game.players[0].name} ${game.players[0].position}/${goal} 格 · ${game.players[0].tasksDone} 个任务`,
      `${game.players[1].name} ${game.players[1].position}/${goal} 格 · ${game.players[1].tasksDone} 个任务`,
      `共完成 ${game.stats.tasks} 个任务，跳过 ${game.stats.skipped} 次。`,
      `先抵达的是 ${winner.name}。`
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      notify('今晚的航线已复制。');
    } catch {
      notify('这台浏览器不允许复制，截个图也可以。');
    }
  };

  return (
    <main className="result screen">
      <header className="topbar">
        <span className="topbar-spacer" />
        <div className="topbar-title">
          <small>ARRIVED</small>
          <strong>今晚的航线</strong>
        </div>
        <button className="icon-button" onClick={controller.backHome} aria-label="回到首页">
          <Icon name="home" size={18} />
        </button>
      </header>

      <section className="result-hero">
        <div className="result-orbit" aria-hidden="true">
          <span className="result-orbit-ring ring-one" />
          <span className="result-orbit-ring ring-two" />
          <span className="result-plane">
            <PlaneMark size={54} />
          </span>
          <span className="result-heart">
            <Icon name="heartFill" size={26} />
          </span>
        </div>
        <p className="eyebrow">YOU HAVE ARRIVED</p>
        <h1>
          <span>{winner.name}</span> 先抵达了
        </h1>
        <p className="result-lede">
          但这不是一场只有一个赢家的游戏。
          <br className="desktop-only" />
          {other.name} 也走完了自己的这一段。
        </p>
      </section>

      <section className="result-board">
        <div className="result-board-head">
          <span>今晚的飞行轨迹</span>
          <span>{game.stats.tasks} 个任务完成</span>
        </div>
        <div className="route-track">
          <span className="route-line" />
          {game.players.map((player) => (
            <span
              key={player.id}
              className={`route-plane route-plane-${player.id}`}
              style={{ left: `${Math.max(3, Math.min(97, (player.position / goal) * 100))}%` }}
            >
              <Icon name="plane" size={15} />
              <i>{player.name}</i>
            </span>
          ))}
          <span className="route-home">家</span>
          <span className="route-finish">抵达</span>
        </div>
        <div className="result-stats">
          <div>
            <b>{game.stats.rolls}</b>
            <span>次掷骰</span>
          </div>
          <div>
            <b>{game.stats.tasks}</b>
            <span>个任务</span>
          </div>
          <div>
            <b>{game.stats.swaps}</b>
            <span>次换卡</span>
          </div>
          <div>
            <b>{game.stats.skipped}</b>
            <span>次跳过</span>
          </div>
        </div>
      </section>

      <section className="result-highlights">
        <div className="section-title compact">
          <span className="section-index">✦</span>
          <div>
            <h2>今晚的高光</h2>
            <p>只显示最后完成的三张卡。</p>
          </div>
        </div>
        {highlights.length ? (
          <div className="highlight-grid">
            {highlights.map((item, index) => {
              const privateCard = item.card.level === 3;
              return (
                <article key={`${item.card.id}-${index}`} className={`highlight-card ${privateCard ? 'is-private' : ''}`}>
                  <span className="highlight-top">
                    <span>{privateCard ? '一次私密任务' : item.card.tags?.[0] ?? '今晚'}</span>
                    <span>{game.players.find((player) => player.id === item.playerId)?.name}</span>
                  </span>
                  <p>{privateCard ? '内容只留在你们的记忆里。' : item.card.text}</p>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-highlights">
            <Icon name="moon" size={20} />
            <p>这一局没有完成任务。没关系，下一次会更靠近。</p>
          </div>
        )}
      </section>

      <section className="result-card">
        <div className="ticket">
          <div className="ticket-head">
            <span>HEARTROUTE · BOARDING PASS</span>
            <span>NO. {game.gameId.slice(-6).toUpperCase()}</span>
          </div>
          <div className="ticket-route">
            <span>
              <small>FROM</small>
              <b>今晚</b>
            </span>
            <Icon name="plane" size={22} />
            <span>
              <small>TO</small>
              <b>更靠近一点</b>
            </span>
          </div>
          <div className="ticket-foot">
            <span>{game.players[0].name} × {game.players[1].name}</span>
            <span>{new Date(game.finishedAt ?? Date.now()).toLocaleDateString('zh-CN')}</span>
          </div>
        </div>
      </section>

      <div className="result-actions">
        <button className="btn btn-primary btn-large" onClick={controller.restartGame}>
          <Icon name="refresh" size={17} />
          再飞一局
        </button>
        <button className="btn btn-secondary" onClick={copyRoute}>
          <Icon name="share" size={16} />
          复制今晚的航线
        </button>
        <button className="text-button" onClick={controller.backHome}>
          回到首页
        </button>
      </div>

      <p className="result-note">
        <Icon name="lock" size={12} />
        这条航线只保存在本机。私密任务不会出现在分享内容里。
      </p>
    </main>
  );
}
