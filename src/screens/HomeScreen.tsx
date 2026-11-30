import { Icon, PlaneMark } from '../components/Icons';

export function HomeScreen({
  names,
  onNames,
  saveAvailable,
  onStart,
  onResume,
  onPacks,
  onSettings
}: {
  names: [string, string];
  onNames: (names: [string, string]) => void;
  saveAvailable: boolean;
  onStart: () => void;
  onResume: () => void;
  onPacks: () => void;
  onSettings: () => void;
}) {
  return (
    <main className="home screen">
      <header className="topbar home-topbar">
        <div className="brand">
          <span className="brand-mark">
            <PlaneMark size={22} />
          </span>
          <span>
            <strong>心航线</strong>
            <small>HEARTROUTE</small>
          </span>
        </div>
        <div className="topbar-actions">
          <button className="icon-button" onClick={onPacks} aria-label="题库">
            <Icon name="book" size={18} />
          </button>
          <button className="icon-button" onClick={onSettings} aria-label="设置">
            <Icon name="settings" size={18} />
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">A LITTLE JOURNEY FOR TWO</p>
          <h1>
            今晚，
            <br />
            飞向彼此。
          </h1>
          <p className="hero-lede">
            一条只属于两个人的航线。掷骰子、抽任务、聊聊天，
            <br className="desktop-only" />
            把普通的夜晚过成一段小小的旅行。
          </p>
          <div className="hero-chips">
            <span>
              <Icon name="dice" size={13} />
              5 种玩法
            </span>
            <span>
              <Icon name="users" size={13} />
              两个人
            </span>
            <span>
              <Icon name="shield" size={13} />
              不用登录
            </span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-moon" />
          <span className="orbit orbit-a" />
          <span className="orbit orbit-b" />
          <span className="orbit orbit-c" />
          <span className="hero-plane">
            <PlaneMark size={48} />
          </span>
          <span className="hero-star star-a">✦</span>
          <span className="hero-star star-b">✧</span>
          <span className="hero-star star-c">·</span>
          <span className="hero-caption">TO THE MOON & BACK</span>
        </div>
      </section>

      <section className="home-play-card">
        <div className="home-play-head">
          <div>
            <p className="eyebrow">TRAVELERS</p>
            <h2>先给彼此起个名字</h2>
          </div>
          <span className="tiny-note">只保存在这台设备</span>
        </div>
        <div className="name-row">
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
            <Icon name="heart" size={17} />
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

        <div className="home-actions">
          <button className="btn btn-primary btn-large" onClick={onStart}>
            <Icon name="plane" size={18} />
            开始一局
          </button>
          {saveAvailable && (
            <button className="btn btn-secondary btn-large" onClick={onResume}>
              <Icon name="refresh" size={17} />
              继续上一局
            </button>
          )}
        </div>
        <p className="home-footnote">
          <Icon name="lock" size={12} />
          没有账号，没有云端。航线、题库和悄悄话都留在这里。
        </p>
      </section>

      <section className="home-links">
        <button className="link-card" onClick={onPacks}>
          <span className="link-icon link-icon-book">
            <Icon name="book" size={19} />
          </span>
          <span>
            <b>主题题库</b>
            <small>18 套内置主题，五种玩法，也可以写自己的</small>
          </span>
          <Icon name="chevron" size={16} />
        </button>
        <button className="link-card" onClick={onSettings}>
          <span className="link-icon link-icon-shield">
            <Icon name="shield" size={19} />
          </span>
          <span>
            <b>设置与隐私</b>
            <small>声音、动效、后台遮罩、数据清除</small>
          </span>
          <Icon name="chevron" size={16} />
        </button>
      </section>

      <footer className="home-footer">
        <span>心航线 · 情侣双人飞行棋</span>
        <span>放轻松，这局不赶时间。</span>
      </footer>
    </main>
  );
}
