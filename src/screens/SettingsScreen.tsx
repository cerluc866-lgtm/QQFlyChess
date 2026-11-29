import { useState } from 'react';
import type { GameController } from '../hooks/useGame';
import { Icon } from '../components/Icons';
import { Toggle, ConfirmDialog } from '../components/Ui';
import { PrivateGate } from '../components/PrivateGate';

export function SettingsScreen({ controller }: { controller: GameController }) {
  const {
    settings,
    updateSettings,
    privateUnlocked,
    unlockPrivate,
    lockPrivate,
    saveAvailable,
    clearSavedGame,
    resetEverything,
    backHome
  } = controller;
  const [gateOpen, setGateOpen] = useState(false);
  const [clearSaveOpen, setClearSaveOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  return (
    <main className="settings-screen screen">
      <header className="topbar">
        <button className="icon-button" onClick={backHome} aria-label="返回首页">
          <Icon name="back" size={19} />
        </button>
        <div className="topbar-title">
          <small>FLIGHT SETTINGS</small>
          <strong>设置</strong>
        </div>
        <span className="topbar-spacer" />
      </header>

      <section className="page-intro settings-intro">
        <p className="eyebrow">ON BOARD</p>
        <h1>舒服一点，<br />再靠近一点。</h1>
        <p>声音、动效和隐私都由你决定。这里没有账号，也没有任何内容会被上传。</p>
      </section>

      <section className="settings-group">
        <h2>体验</h2>
        <div className="settings-card">
          <SettingRow
            icon="volume"
            title="声音"
            description="骰子、纸飞机和完成任务的小音效。"
            checked={settings.sound}
            onChange={(value) => updateSettings({ sound: value })}
          />
          <SettingRow
            icon="plane"
            title="触感反馈"
            description="支持的手机上，掷骰和完成任务时轻轻震动。"
            checked={settings.haptics}
            onChange={(value) => updateSettings({ haptics: value })}
          />
          <SettingRow
            icon="spark"
            title="减少动效"
            description="关闭飞行、旋转和闪烁，只保留必要反馈。"
            checked={settings.reduceMotion}
            onChange={(value) => updateSettings({ reduceMotion: value })}
          />
        </div>
      </section>

      <section className="settings-group">
        <h2>隐私</h2>
        <div className="settings-card">
          <SettingRow
            icon="shield"
            title="后台自动遮罩"
            description="使用 L3 私密题库时，切到后台再回来会先遮住画面。"
            checked={settings.privacyShield}
            onChange={(value) => updateSettings({ privacyShield: value })}
          />
          <div className="private-status-row">
            <span className={`settings-icon ${privateUnlocked ? 'is-unlocked' : ''}`}>
              <Icon name={privateUnlocked ? 'unlock' : 'lock'} size={18} />
            </span>
            <span className="settings-copy">
              <b>夜色私语（L3）</b>
              <small>{privateUnlocked ? '本次打开已解锁。关闭标签页后会自动重新隐藏。' : '默认隐藏。需要年龄确认和双方同意。'}</small>
            </span>
            {privateUnlocked ? (
              <span className="private-status-actions">
                <span className="status-pill">已解锁</span>
                <button className="text-button" onClick={lockPrivate}>
                  锁定
                </button>
              </span>
            ) : (
              <button className="btn btn-private btn-small" onClick={() => setGateOpen(true)}>
                解锁
              </button>
            )}
          </div>
        </div>
        <div className="privacy-note">
          <Icon name="lock" size={15} />
          <p>
            心航线没有服务器。航线、题库和任务完成记录都只存在这台设备的浏览器里。
            清除浏览器数据或换设备后，内容不会自动同步。
          </p>
        </div>
      </section>

      <section className="settings-group">
        <h2>数据</h2>
        <div className="settings-card">
          <div className="data-row">
            <span className="settings-icon">
              <Icon name="refresh" size={18} />
            </span>
            <span className="settings-copy">
              <b>本机存档</b>
              <small>{saveAvailable ? '有一局正在等你继续。' : '当前没有未完成的航线。'}</small>
            </span>
            <button
              className="btn btn-ghost btn-small"
              disabled={!saveAvailable}
              onClick={() => setClearSaveOpen(true)}
            >
              清除
            </button>
          </div>
          <div className="data-row">
            <span className="settings-icon settings-icon-danger">
              <Icon name="trash" size={18} />
            </span>
            <span className="settings-copy">
              <b>清除全部本机数据</b>
              <small>存档、设置、自定义题库和私密记录都会被删除。</small>
            </span>
            <button className="btn btn-ghost btn-small btn-danger-text" onClick={() => setResetOpen(true)}>
              清除
            </button>
          </div>
        </div>
      </section>

      <section className="settings-about">
        <div className="about-mark">
          <Icon name="plane" size={22} />
        </div>
        <div>
          <b>心航线 · 情侣双人飞行棋</b>
          <p>版本 0.1.0 · 第一版原型<br />为两个人做的小游戏，不需要赢，也不需要赶时间。</p>
        </div>
      </section>

      <p className="settings-footnote">如果今晚不想玩，也没关系。下次再来。</p>

      <PrivateGate open={gateOpen} onClose={() => setGateOpen(false)} onConfirm={unlockPrivate} />

      <ConfirmDialog
        open={clearSaveOpen}
        title="清除这一局存档？"
        description="当前航线会从本机删除，无法恢复。"
        confirmText="清除存档"
        danger
        onConfirm={clearSavedGame}
        onClose={() => setClearSaveOpen(false)}
      />

      <ConfirmDialog
        open={resetOpen}
        title="清除全部本机数据？"
        description="存档、设置、自定义题库都会消失。这个动作无法撤销。"
        confirmText="全部清除"
        danger
        onConfirm={resetEverything}
        onClose={() => setResetOpen(false)}
      />
    </main>
  );
}

function SettingRow({
  icon,
  title,
  description,
  checked,
  onChange
}: {
  icon: 'volume' | 'plane' | 'spark' | 'shield';
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="settings-row">
      <span className="settings-icon">
        <Icon name={icon} size={18} />
      </span>
      <span className="settings-copy">
        <b>{title}</b>
        <small>{description}</small>
      </span>
      <Toggle checked={checked} onChange={onChange} label={title} />
    </div>
  );
}
