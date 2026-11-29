import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icons';

export function PrivateGate({
  open,
  onClose,
  onConfirm
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const [age, setAge] = useState(false);
  const [consent, setConsent] = useState(false);
  const [boundary, setBoundary] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    setAge(false);
    setConsent(false);
    setBoundary(false);
    closeRef.current?.focus();
  }, [open]);

  if (!open) return null;
  const ready = age && consent && boundary;

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal private-gate" role="dialog" aria-modal="true" aria-labelledby="private-title">
        <button ref={closeRef} className="icon-button modal-close" onClick={onClose} aria-label="关闭">
          <Icon name="close" size={18} />
        </button>
        <span className="modal-icon private-icon">
          <Icon name="lock" size={22} />
        </span>
        <p className="eyebrow">PRIVATE MODE</p>
        <h2 id="private-title">夜色私语</h2>
        <p className="modal-lede">
          这是一组更靠近彼此的夜间任务。它默认隐藏，只对本次打开生效。
          官方内容保持含蓄，你们也可以在题库里写下自己的版本。
        </p>

        <div className="private-checks">
          <label className="check-row">
            <input type="checkbox" checked={age} onChange={(event) => setAge(event.target.checked)} />
            <span>
              <b>我们都已满 18 岁</b>
              <small>这不是身份验证，只是一次认真的确认。</small>
            </span>
          </label>
          <label className="check-row">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
            />
            <span>
              <b>此刻双方都愿意进入</b>
              <small>任何一方不想继续，都可以立刻退出。</small>
            </span>
          </label>
          <label className="check-row">
            <input
              type="checkbox"
              checked={boundary}
              onChange={(event) => setBoundary(event.target.checked)}
            />
            <span>
              <b>我们会尊重边界与暂停</b>
              <small>不强迫、不拍摄、不传播；不想做就跳过。</small>
            </span>
          </label>
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>
            先不要
          </button>
          <button
            className="btn btn-private"
            disabled={!ready}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            <Icon name="unlock" size={17} />
            进入夜色
          </button>
        </div>
        <p className="modal-note">
          私密模式没有云端同步，也不会上传任务内容。请勿在公共设备上使用。
        </p>
      </section>
    </div>
  );
}
