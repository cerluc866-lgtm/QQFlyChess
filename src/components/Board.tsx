import { useMemo } from 'react';
import { BOARD_LAYOUTS, CELL_DESCRIPTIONS, CELL_LABELS, coordOf } from '../game/board';
import type { GameState, PlayerId } from '../game/types';
import { CellIcon, Icon } from './Icons';

interface BoardProps {
  game: GameState;
  animating?: boolean;
}

function tokenStyle(game: GameState, playerId: PlayerId, index: number): React.CSSProperties {
  const { cols, rows } = BOARD_LAYOUTS[game.config.boardSize];
  const p = game.players.find((player) => player.id === playerId);
  const position = p?.position ?? 0;
  const { row, col } = coordOf(position, game.config.boardSize);
  const overlap = game.players[0].position === game.players[1].position;
  const offsetX = overlap ? (playerId === 'a' ? -8 : 8) : 0;
  const offsetY = overlap ? (playerId === 'a' ? -7 : 7) : 0;
  return {
    left: `calc(${((col + 0.5) / cols) * 100}% + ${offsetX}px)`,
    top: `calc(${((row + 0.5) / rows) * 100}% + ${offsetY}px)`,
    zIndex: 8 + index
  };
}

export function Board({ game, animating }: BoardProps) {
  const { cols, rows } = BOARD_LAYOUTS[game.config.boardSize];
  const cells = game.board.map((cell) => ({
    cell,
    ...coordOf(cell.index, game.config.boardSize)
  }));

  const routePoints = useMemo(
    () =>
      cells
        .map(({ row, col }) => {
          const x = ((col + 0.5) / cols) * 100;
          const y = ((row + 0.5) / rows) * 100;
          return `${x},${y}`;
        })
        .join(' '),
    [cells, cols, rows]
  );

  const current = game.players.find((player) => player.id === game.turn);
  const pendingIndex = game.pendingTask?.cellIndex ?? null;

  return (
    <div
      className={`board board--${game.config.boardSize} ${animating ? 'board--moving' : ''}`}
      style={{ '--cols': cols, '--rows': rows, aspectRatio: `${cols} / ${rows}` } as React.CSSProperties}
      role="group"
      aria-label={`${game.config.boardSize} 格心航线棋盘`}
    >
      <svg className="board-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="routeGradient" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#FF6B81" stopOpacity=".9" />
            <stop offset=".55" stopColor="#B8A1FF" stopOpacity=".8" />
            <stop offset="1" stopColor="#FFC857" stopOpacity=".9" />
          </linearGradient>
        </defs>
        <polyline points={routePoints} fill="none" stroke="url(#routeGradient)" />
      </svg>

      {cells.map(({ cell, row, col }) => {
        const isCurrent = current?.position === cell.index;
        const isPending = pendingIndex === cell.index;
        return (
          <div
            key={cell.index}
            className={[
              'board-cell',
              `is-${cell.type}`,
              isCurrent ? 'is-current' : '',
              isPending ? 'is-pending' : ''
            ]
              .filter(Boolean)
              .join(' ')}
            style={{ gridColumn: col + 1, gridRow: row + 1 }}
            title={`${cell.index} · ${CELL_LABELS[cell.type]}：${CELL_DESCRIPTIONS[cell.type]}`}
            aria-label={`第 ${cell.index} 格，${CELL_LABELS[cell.type]}，${CELL_DESCRIPTIONS[cell.type]}`}
          >
            {cell.index > 0 && cell.index < game.board.length - 1 && (
              <span className="cell-number">{String(cell.index).padStart(2, '0')}</span>
            )}
            <span className="cell-icon">
              <CellIcon type={cell.type} size={game.config.boardSize === 48 ? 16 : 20} />
            </span>
            <span className="cell-label">{CELL_LABELS[cell.type]}</span>
            {cell.type === 'finish' && <span className="finish-glow" aria-hidden="true" />}
          </div>
        );
      })}

      {game.players.map((player, index) => (
        <div
          key={player.id}
          className={`board-token token-${player.id} ${game.turn === player.id ? 'is-active' : ''}`}
          style={tokenStyle(game, player.id, index)}
          aria-label={`${player.name} 的纸飞机，在第 ${player.position} 格`}
        >
          <Icon name="plane" size={18} />
          <span className="token-initial">{player.name.slice(0, 1)}</span>
        </div>
      ))}
    </div>
  );
}
