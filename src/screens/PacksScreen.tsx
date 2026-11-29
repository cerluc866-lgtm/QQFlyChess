import { useMemo, useState } from 'react';
import type { GameController } from '../hooks/useGame';
import type { IntimacyLevel, TaskPack, TaskType } from '../game/types';
import { makeCustomPack } from '../data/packs';
import { Icon } from '../components/Icons';
import { Modal, ConfirmDialog } from '../components/Ui';
import { PrivateGate } from '../components/PrivateGate';

const TASK_TYPE_OPTIONS: Array<{ value: TaskType; label: string }> = [
  { value: 'sweet', label: '甜蜜任务' },
  { value: 'truth', label: '真心话' },
  { value: 'dare', label: '大冒险' },
  { value: 'duo', label: '合拍任务' },
  { value: 'finale', label: '终点卡' }
];

export function PacksScreen({ controller }: { controller: GameController }) {
  const { packs, customPacks, privateUnlocked, unlockPrivate, addCustomPack, removeCustomPack, backHome } =
    controller;
  const [gateOpen, setGateOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TaskPack | null>(null);
  const [name, setName] = useState('');
  const [level, setLevel] = useState<IntimacyLevel>(1);
  const [type, setType] = useState<TaskType>('sweet');
  const [text, setText] = useState('');
  const [formError, setFormError] = useState('');

  const builtinPacks = useMemo(() => packs.filter((pack) => pack.builtin), [packs]);

  const openEditor = () => {
    setName('');
    setLevel(1);
    setType('sweet');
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
      setFormError('给题库起个名字吧。');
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
    if (level === 3 && !privateUnlocked) {
      setFormError('解锁私密模式后才能创建 L3 题库。');
      return;
    }
    addCustomPack(makeCustomPack({ name: name.trim(), level, type, lines }));
    setEditorOpen(false);
  };

  return (
    <main className="packs-screen screen">
      <header className="topbar">
        <button className="icon-button" onClick={backHome} aria-label="返回首页">
          <Icon name="back" size={19} />
        </button>
        <div className="topbar-title">
          <small>QUESTION LIBRARY</small>
          <strong>题库</strong>
        </div>
        <button className="icon-button" onClick={openEditor} aria-label="新建题库">
          <Icon name="plus" size={19} />
        </button>
      </header>

      <section className="page-intro">
        <p className="eyebrow">MAKE IT YOURS</p>
        <h1>今晚问什么，<br />你们说了算。</h1>
        <p>
          内置 5 套卡，覆盖日常、问答、冒险、异地和夜色。
          也可以写下只属于你们的题目，只保存在这台设备。
        </p>
      </section>

      <section className="packs-section">
        <div className="section-title compact">
          <span className="section-index">01</span>
          <div>
            <h2>内置题库</h2>
            <p>全部原创，不含露骨内容。</p>
          </div>
        </div>
        <div className="pack-library">
          {builtinPacks.map((pack) => {
            const locked = pack.level === 3 && !privateUnlocked;
            return (
              <article
                key={pack.id}
                className={`library-card ${locked ? 'is-locked' : ''}`}
                style={{ '--pack-accent': pack.accent } as React.CSSProperties}
              >
                <div className="library-top">
                  <span className="pack-swatch" />
                  <span className="pack-level">{pack.levelLabel}</span>
                  {locked ? <Icon name="lock" size={15} /> : <span className="library-count">{pack.cards.length} 张</span>}
                </div>
                <h3>{pack.name}</h3>
                <p>{pack.tagline}</p>
                {locked ? (
                  <button className="btn btn-private btn-small" onClick={() => setGateOpen(true)}>
                    <Icon name="unlock" size={14} />
                    解锁夜色
                  </button>
                ) : (
                  <div className="library-tags">
                    {[...new Set(pack.cards.flatMap((card) => card.tags ?? []))].slice(0, 3).map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section className="packs-section">
        <div className="section-title compact">
          <span className="section-index">02</span>
          <div>
            <h2>我的题库</h2>
            <p>写你们自己的梗、地点和只有彼此听得懂的话。</p>
          </div>
          <button className="text-button section-action" onClick={openEditor}>
            <Icon name="plus" size={14} />
            新建
          </button>
        </div>

        {customPacks.length ? (
          <div className="custom-pack-list">
            {customPacks.map((pack) => (
              <article key={pack.id} className="custom-pack-row">
                <span className="custom-pack-mark">
                  <Icon name="book" size={17} />
                </span>
                <span className="custom-pack-info">
                  <b>{pack.name}</b>
                  <small>
                    {pack.levelLabel} · {pack.cards.length} 张 · {pack.cards[0]?.type === 'truth' ? '真心话' : pack.cards[0]?.type === 'dare' ? '大冒险' : pack.cards[0]?.type === 'duo' ? '合拍' : pack.cards[0]?.type === 'finale' ? '终点卡' : '甜蜜任务'}
                  </small>
                </span>
                <button className="icon-button icon-button-small" onClick={() => setDeleteTarget(pack)} aria-label="删除题库">
                  <Icon name="trash" size={16} />
                </button>
              </article>
            ))}
          </div>
        ) : (
          <button className="empty-library" onClick={openEditor}>
            <span className="empty-library-icon">
              <Icon name="plus" size={20} />
            </span>
            <b>写第一套属于你们的题库</b>
            <small>一行一张卡，最多 40 张。可以是问题，也可以是一个小任务。</small>
          </button>
        )}
      </section>

      <section className="pack-tips">
        <div className="pack-tips-icon">
          <Icon name="spark" size={19} />
        </div>
        <div>
          <h3>一张好卡长什么样？</h3>
          <p>具体、做得到、和你们有关。比如「说出我们第一次一起看电影的座位号」比「聊聊电影」更容易开始。</p>
        </div>
      </section>

      <Modal
        open={editorOpen}
        title="新建题库"
        eyebrow="YOUR OWN CARDS"
        onClose={() => setEditorOpen(false)}
        wide
        actions={
          <>
            <button className="btn btn-ghost" onClick={() => setEditorOpen(false)}>
              取消
            </button>
            <button className="btn btn-primary" onClick={savePack}>
              保存题库
            </button>
          </>
        }
      >
        <div className="form-grid">
          <label className="field">
            <span>题库名字</span>
            <input value={name} maxLength={20} placeholder="例如：我们的第一个冬天" onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="field">
            <span>亲密度</span>
            <select
              value={level}
              onChange={(event) => {
                const next = Number(event.target.value) as IntimacyLevel;
                if (next === 3 && !privateUnlocked) {
                  setGateOpen(true);
                  return;
                }
                setLevel(next);
              }}
            >
              <option value={1}>L1 温柔</option>
              <option value={2}>L2 心动</option>
              <option value={3}>L3 夜色</option>
            </select>
          </label>
          <label className="field">
            <span>卡片类型</span>
            <select value={type} onChange={(event) => setType(event.target.value as TaskType)}>
              {TASK_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="field field-textarea">
          <span>
            卡片内容
            <small>一行一张，{text.split('\n').filter((line) => line.trim()).length} 张</small>
          </span>
          <textarea
            rows={8}
            value={text}
            placeholder={'说出我们第一次约会时你穿的衣服颜色\n给 TA 一个 20 秒的拥抱\n问 TA 一个一直想问的问题'}
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        {level === 3 && (
          <p className="form-warning">
            <Icon name="lock" size={13} />
            L3 内容只保存在本机，不会进入分享图，也不会发送到任何服务器。
          </p>
        )}
        {formError && <p className="form-error">{formError}</p>}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="删除这套题库？"
        description={`「${deleteTarget?.name ?? ''}」会从这台设备上删除，无法恢复。`}
        confirmText="删除"
        danger
        onConfirm={() => {
          if (deleteTarget) removeCustomPack(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onClose={() => setDeleteTarget(null)}
      />

      <PrivateGate open={gateOpen} onClose={() => setGateOpen(false)} onConfirm={unlockPrivate} />
    </main>
  );
}
