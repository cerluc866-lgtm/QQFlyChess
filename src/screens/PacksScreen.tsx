import { useMemo, useState } from 'react';
import type { GameController } from '../hooks/useGame';
import type { TaskCard, TaskExecutor, TaskPack } from '../game/types';
import { makeCustomPack } from '../data/packs';
import { Icon, type IconName } from '../components/Icons';
import { Modal, ConfirmDialog } from '../components/Ui';

const EXECUTOR_OPTIONS: Array<{ value: TaskExecutor; label: string }> = [
  { value: 'both', label: '双方一起' },
  { value: 'male', label: '男方执行' },
  { value: 'female', label: '女方执行' }
];

const EXECUTOR_LABELS: Record<TaskExecutor, string> = {
  both: '双方',
  male: '男方',
  female: '女方'
};

const EXECUTOR_ICONS: Record<TaskExecutor, IconName> = {
  both: 'users',
  male: 'spark',
  female: 'heart'
};

interface CardDraft {
  id: string | null;
  text: string;
  executor: TaskExecutor;
  moveDelta: string;
  durationSec: string;
}

interface MetaDraft {
  name: string;
  tagline: string;
}

function executorCounts(pack: TaskPack): Array<{ executor: TaskExecutor; count: number }> {
  return (['both', 'male', 'female'] as TaskExecutor[])
    .map((executor) => ({
      executor,
      count: pack.cards.filter((card) => card.executor === executor).length
    }))
    .filter((item) => item.count > 0);
}

function moveDeltaLabel(value: number): string {
  if (!value) return '';
  return value > 0 ? `前进 ${value} 格` : `后退 ${Math.abs(value)} 格`;
}

export function PacksScreen({ controller }: { controller: GameController }) {
  const {
    packs,
    customPacks,
    packOverrides,
    addCustomPack,
    updatePack,
    resetBuiltinPack,
    clonePack,
    removeCustomPack,
    backHome
  } = controller;

  const [selectedPackId, setSelectedPackId] = useState<string | null>(null);
  const [metaDraft, setMetaDraft] = useState<MetaDraft | null>(null);
  const [cardDraft, setCardDraft] = useState<CardDraft | null>(null);
  const [detailError, setDetailError] = useState('');
  const [deleteCardTarget, setDeleteCardTarget] = useState<TaskCard | null>(null);
  const [deletePackTarget, setDeletePackTarget] = useState<TaskPack | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [executor, setExecutor] = useState<TaskExecutor>('both');
  const [text, setText] = useState('');
  const [formError, setFormError] = useState('');

  const builtinPacks = useMemo(() => packs.filter((pack) => pack.builtin), [packs]);
  const selectedPack = packs.find((pack) => pack.id === selectedPackId) ?? null;
  const isModified = !!selectedPack?.builtin && !!packOverrides[selectedPack.id];

  const openPack = (pack: TaskPack) => {
    setSelectedPackId(pack.id);
    setMetaDraft(null);
    setCardDraft(null);
    setDetailError('');
  };

  const closePack = () => {
    setSelectedPackId(null);
    setMetaDraft(null);
    setCardDraft(null);
    setDetailError('');
    setResetOpen(false);
  };

  const startAddCard = () => {
    if (!selectedPack) return;
    setCardDraft({
      id: null,
      text: '',
      executor: 'both',
      moveDelta: '0',
      durationSec: ''
    });
    setDetailError('');
  };

  const startEditCard = (card: TaskCard) => {
    setCardDraft({
      id: card.id,
      text: card.text,
      executor: card.executor,
      moveDelta: String(card.moveDelta ?? 0),
      durationSec: card.durationSec ? String(card.durationSec) : ''
    });
    setDetailError('');
  };

  const saveCard = () => {
    if (!selectedPack || !cardDraft) return;
    const trimmed = cardDraft.text.trim();
    if (!trimmed) {
      setDetailError('卡片内容不能为空。');
      return;
    }
    if (trimmed.length > 160) {
      setDetailError('卡片内容最多 160 个汉字。');
      return;
    }
    const moveDelta = cardDraft.moveDelta.trim() === '' ? 0 : Number(cardDraft.moveDelta);
    if (!Number.isInteger(moveDelta) || Math.abs(moveDelta) > 12) {
      setDetailError('移动步数需要是 -12 到 12 之间的整数。');
      return;
    }
    const duration = cardDraft.durationSec.trim()
      ? Number(cardDraft.durationSec)
      : undefined;
    if (duration !== undefined && (!Number.isFinite(duration) || duration <= 0 || duration > 3600)) {
      setDetailError('建议时长需要在 1–3600 秒之间。');
      return;
    }

    const id =
      cardDraft.id ??
      `${selectedPack.id}-user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    const nextCard: TaskCard = {
      id,
      packId: selectedPack.id,
      type: 'task',
      text: trimmed,
      executor: cardDraft.executor,
      moveDelta,
      durationSec: duration
    };

    const cards = cardDraft.id
      ? selectedPack.cards.map((card) => (card.id === cardDraft.id ? nextCard : card))
      : [...selectedPack.cards, nextCard];

    updatePack({ ...selectedPack, cards });
    setCardDraft(null);
    setDetailError('');
  };

  const removeCard = () => {
    if (!selectedPack || !deleteCardTarget) return;
    if (selectedPack.cards.length <= 1) {
      setDeleteCardTarget(null);
      setDetailError('至少保留一张卡；如果不想用这套主题，可以取消选择它。');
      return;
    }
    updatePack({
      ...selectedPack,
      cards: selectedPack.cards.filter((card) => card.id !== deleteCardTarget.id)
    });
    setDeleteCardTarget(null);
    setDetailError('');
  };

  const saveMeta = () => {
    if (!selectedPack || !metaDraft) return;
    if (!metaDraft.name.trim()) {
      setDetailError('主题名字不能为空。');
      return;
    }
    updatePack({
      ...selectedPack,
      name: metaDraft.name.trim(),
      tagline: metaDraft.tagline.trim() || selectedPack.tagline
    });
    setMetaDraft(null);
    setDetailError('');
  };

  const openEditor = () => {
    setName('');
    setTagline('');
    setExecutor('both');
    setText('');
    setFormError('');
    setEditorOpen(true);
  };

  const savePack = () => {
    const lines = text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    if (!name.trim()) {
      setFormError('给主题起个名字吧。');
      return;
    }
    if (!lines.length) {
      setFormError('至少写一张卡。');
      return;
    }
    if (lines.length > 40) {
      setFormError('一次最多 40 张，分几次也可以。');
      return;
    }
    const pack = makeCustomPack({
      name: name.trim(),
      tagline: tagline.trim(),
      executor,
      lines
    });
    addCustomPack(pack);
    setEditorOpen(false);
    setSelectedPackId(pack.id);
  };

  const handleClone = () => {
    if (!selectedPack) return;
    const id = clonePack(selectedPack);
    setSelectedPackId(id);
    setMetaDraft(null);
    setCardDraft(null);
  };

  const handleDeletePack = () => {
    if (!deletePackTarget) return;
    removeCustomPack(deletePackTarget.id);
    if (selectedPackId === deletePackTarget.id) closePack();
    setDeletePackTarget(null);
  };

  return (
    <main className="packs-screen screen">
      <header className="topbar">
        <button className="icon-button" onClick={backHome} aria-label="返回首页">
          <Icon name="back" size={19} />
        </button>
        <div className="topbar-title">
          <small>THEME LIBRARY</small>
          <strong>主题题库</strong>
        </div>
        <button className="icon-button" onClick={openEditor} aria-label="新建主题">
          <Icon name="plus" size={19} />
        </button>
      </header>

      <section className="page-intro">
        <p className="eyebrow">MAKE IT YOURS</p>
        <h1>今晚聊什么，<br />你们说了算。</h1>
        <p>
          题库已换成主题制：每套主题是一组任务，任务可以指定男方、女方或双方执行。
          内置主题也能直接增删改，修改只保存在这台设备。
        </p>
      </section>

      <section className="packs-section">
        <div className="section-title compact">
          <span className="section-index">01</span>
          <div>
            <h2>内置主题</h2>
            <p>点击查看与编辑；修改后可随时恢复默认。</p>
          </div>
        </div>
        <div className="pack-library">
          {builtinPacks.map((pack) => {
            const modified = !!packOverrides[pack.id];
            return (
              <article
                key={pack.id}
                className="library-card"
                style={{ '--pack-accent': pack.accent } as React.CSSProperties}
              >
                <button className="library-card-hit" onClick={() => openPack(pack)}>
                  <span className="library-top">
                    <span className="pack-swatch" />
                    <span className="pack-level">{pack.cards.length} 张</span>
                    {modified && <span className="library-modified">已修改</span>}
                    <span className="library-count">内置主题</span>
                  </span>
                  <h3>{pack.name}</h3>
                  <p>{pack.tagline}</p>
                  <span className="library-view">
                    查看与编辑
                    <Icon name="chevron" size={13} />
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="packs-section">
        <div className="section-title compact">
          <span className="section-index">02</span>
          <div>
            <h2>我的主题</h2>
            <p>可以新建，也可以点击已有主题继续添加、修改或删除任务。</p>
          </div>
          <button className="text-button section-action" onClick={openEditor}>
            <Icon name="plus" size={14} />
            新建
          </button>
        </div>

        {customPacks.length ? (
          <div className="custom-pack-list">
            {customPacks.map((pack) => (
              <div key={pack.id} className="custom-pack-row">
                <button className="custom-pack-open" onClick={() => openPack(pack)}>
                  <span className="custom-pack-mark">
                    <Icon name="book" size={17} />
                  </span>
                  <span className="custom-pack-info">
                    <b>{pack.name}</b>
                    <small>{pack.cards.length} 张 · 点击查看与编辑</small>
                  </span>
                  <Icon name="chevron" size={15} />
                </button>
                <button
                  className="icon-button icon-button-small"
                  onClick={() => setDeletePackTarget(pack)}
                  aria-label={`删除主题 ${pack.name}`}
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <button className="empty-library" onClick={openEditor}>
            <span className="empty-library-icon">
              <Icon name="plus" size={20} />
            </span>
            <b>写第一套属于你们的主题</b>
            <small>一行一条任务，最多 40 条。保存后还可以逐条修改执行者和移动步数。</small>
          </button>
        )}
      </section>

      <section className="pack-tips">
        <div className="pack-tips-icon">
          <Icon name="spark" size={19} />
        </div>
        <div>
          <h3>主题是氛围，不是等级</h3>
          <p>
            所有主题都直接可用。想要温和一点就从「甜蜜日常」开始，想更靠近一点就选后面的主题。
            每张卡都能单独指定男方、女方或双方执行；不想做的那一张，直接改掉或删掉。
          </p>
        </div>
      </section>

      <Modal
        open={!!selectedPack}
        title={selectedPack?.name ?? '主题'}
        eyebrow={selectedPack?.builtin ? 'BUILT-IN THEME' : 'MY THEME'}
        onClose={closePack}
        wide
        actions={
          <button className="btn btn-secondary" onClick={closePack}>
            完成
          </button>
        }
      >
        {selectedPack && (
          <div className="pack-detail">
            <div className="pack-detail-meta">
              <div>
                <p className="pack-detail-tagline">{selectedPack.tagline}</p>
                <div className="pack-detail-chips">
                  <span>{selectedPack.cards.length} 张任务</span>
                  {executorCounts(selectedPack).map((item) => (
                    <span key={item.executor}>
                      {EXECUTOR_LABELS[item.executor]} · {item.count}
                    </span>
                  ))}
                  {isModified && <span className="is-modified">已修改</span>}
                </div>
              </div>
              <button
                className="text-button"
                onClick={() =>
                  setMetaDraft({ name: selectedPack.name, tagline: selectedPack.tagline })
                }
              >
                <Icon name="edit" size={13} />
                编辑信息
              </button>
            </div>

            {metaDraft && (
              <div className="pack-meta-editor">
                <label className="field">
                  <span>主题名字</span>
                  <input
                    value={metaDraft.name}
                    maxLength={20}
                    onChange={(event) => setMetaDraft({ ...metaDraft, name: event.target.value })}
                  />
                </label>
                <label className="field">
                  <span>一句话介绍</span>
                  <input
                    value={metaDraft.tagline}
                    maxLength={60}
                    onChange={(event) => setMetaDraft({ ...metaDraft, tagline: event.target.value })}
                  />
                </label>
                <div className="pack-editor-actions">
                  <button className="btn btn-ghost btn-small" onClick={() => setMetaDraft(null)}>
                    取消
                  </button>
                  <button className="btn btn-primary btn-small" onClick={saveMeta}>
                    保存信息
                  </button>
                </div>
              </div>
            )}

            <div className="pack-detail-actions">
              <button className="btn btn-primary btn-small" onClick={startAddCard}>
                <Icon name="plus" size={14} />
                添加任务
              </button>
              <button className="btn btn-secondary btn-small" onClick={handleClone}>
                <Icon name="copy" size={14} />
                复制为我的主题
              </button>
              {isModified && (
                <button className="text-button" onClick={() => setResetOpen(true)}>
                  恢复默认
                </button>
              )}
              {!selectedPack.builtin && (
                <button
                  className="text-button btn-danger-text"
                  onClick={() => setDeletePackTarget(selectedPack)}
                >
                  删除这套主题
                </button>
              )}
            </div>

            {cardDraft && (
              <div className="pack-card-editor">
                <div className="pack-editor-title">
                  <b>{cardDraft.id ? '编辑任务' : '添加任务'}</b>
                  <button
                    className="icon-button icon-button-small"
                    onClick={() => setCardDraft(null)}
                    aria-label="关闭任务编辑"
                  >
                    <Icon name="close" size={15} />
                  </button>
                </div>
                <label className="field">
                  <span>
                    任务内容
                    <small>{cardDraft.text.length} / 160</small>
                  </span>
                  <textarea
                    rows={3}
                    value={cardDraft.text}
                    maxLength={160}
                    placeholder="写一件具体、做得到的事，或者一个想问的问题。"
                    onChange={(event) => setCardDraft({ ...cardDraft, text: event.target.value })}
                  />
                </label>
                <div className="pack-card-form-grid">
                  <label className="field">
                    <span>执行者</span>
                    <select
                      value={cardDraft.executor}
                      onChange={(event) =>
                        setCardDraft({ ...cardDraft, executor: event.target.value as TaskExecutor })
                      }
                    >
                      {EXECUTOR_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span>完成后移动</span>
                    <input
                      inputMode="numeric"
                      value={cardDraft.moveDelta}
                      placeholder="0，可填负数"
                      onChange={(event) =>
                        setCardDraft({
                          ...cardDraft,
                          moveDelta: event.target.value.replace(/[^\d-]/g, '')
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>建议时长（秒）</span>
                    <input
                      inputMode="numeric"
                      value={cardDraft.durationSec}
                      placeholder="可不填"
                      onChange={(event) =>
                        setCardDraft({
                          ...cardDraft,
                          durationSec: event.target.value.replace(/[^\d]/g, '')
                        })
                      }
                    />
                  </label>
                </div>
                <div className="pack-editor-actions">
                  <button className="btn btn-ghost btn-small" onClick={() => setCardDraft(null)}>
                    取消
                  </button>
                  <button className="btn btn-primary btn-small" onClick={saveCard}>
                    保存任务
                  </button>
                </div>
              </div>
            )}

            {detailError && <p className="form-error">{detailError}</p>}

            <div className="pack-card-list">
              {selectedPack.cards.map((card, index) => (
                <div key={card.id} className="pack-card-row">
                  <span className={`pack-card-type type-${card.executor}`}>
                    <Icon name={EXECUTOR_ICONS[card.executor]} size={14} />
                  </span>
                  <div className="pack-card-copy">
                    <p>{card.text}</p>
                    <small>
                      #{index + 1} · {EXECUTOR_LABELS[card.executor]}
                      {card.moveDelta ? ` · ${moveDeltaLabel(card.moveDelta)}` : ''}
                      {card.durationSec ? ` · ${card.durationSec} 秒` : ''}
                    </small>
                  </div>
                  <button
                    className="icon-button icon-button-small"
                    onClick={() => startEditCard(card)}
                    aria-label={`编辑第 ${index + 1} 条任务`}
                  >
                    <Icon name="edit" size={15} />
                  </button>
                  <button
                    className="icon-button icon-button-small"
                    onClick={() => setDeleteCardTarget(card)}
                    aria-label={`删除第 ${index + 1} 条任务`}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={editorOpen}
        title="新建主题"
        eyebrow="YOUR OWN TASKS"
        onClose={() => setEditorOpen(false)}
        wide
        actions={
          <>
            <button className="btn btn-ghost" onClick={() => setEditorOpen(false)}>
              取消
            </button>
            <button className="btn btn-primary" onClick={savePack}>
              保存并继续编辑
            </button>
          </>
        }
      >
        <div className="form-grid">
          <label className="field">
            <span>主题名字</span>
            <input
              value={name}
              maxLength={20}
              placeholder="例如：我们的第一个冬天"
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className="field">
            <span>一句话介绍</span>
            <input
              value={tagline}
              maxLength={60}
              placeholder="例如：慢一点，再靠近一点"
              onChange={(event) => setTagline(event.target.value)}
            />
          </label>
          <label className="field">
            <span>默认执行者</span>
            <select
              value={executor}
              onChange={(event) => setExecutor(event.target.value as TaskExecutor)}
            >
              {EXECUTOR_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="field field-textarea">
          <span>
            任务内容
            <small>一行一条，{text.split('\n').filter((line) => line.trim()).length} 条</small>
          </span>
          <textarea
            rows={8}
            value={text}
            placeholder={'说出我们第一次约会时你穿的衣服颜色\n给 TA 一个 20 秒的拥抱\n问 TA 一个一直想问的问题'}
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        <p className="form-hint">
          先批量写下任务，保存后可以在详情里逐条修改执行者、移动步数和建议时长。
        </p>
        {formError && <p className="form-error">{formError}</p>}
      </Modal>

      <ConfirmDialog
        open={!!deleteCardTarget}
        title="删除这条任务？"
        description="删除后会立即从这套主题中移除，无法恢复。"
        confirmText="删除任务"
        danger
        onConfirm={removeCard}
        onClose={() => setDeleteCardTarget(null)}
      />

      <ConfirmDialog
        open={!!deletePackTarget}
        title="删除这套主题？"
        description={`「${deletePackTarget?.name ?? ''}」会从这台设备上删除，无法恢复。`}
        confirmText="删除主题"
        danger
        onConfirm={handleDeletePack}
        onClose={() => setDeletePackTarget(null)}
      />

      <ConfirmDialog
        open={resetOpen}
        title="恢复默认内容？"
        description={`「${selectedPack?.name ?? ''}」的本机修改会被清除，回到最初的内置版本。`}
        confirmText="恢复默认"
        danger
        onConfirm={() => {
          if (selectedPack) resetBuiltinPack(selectedPack.id);
          setResetOpen(false);
        }}
        onClose={() => setResetOpen(false)}
      />

      <p className="settings-footnote">
        所有主题修改只保存在这台设备的浏览器里；换设备或清除浏览器数据后不会保留。
      </p>
    </main>
  );
}
