// مكونات مشتركة
import { useEffect, useState } from 'react';
import { Icon } from './icons';
export function NodeBadge({ node }) {
  return <span className={'node-badge node-' + node}>العقدة {node}</span>;
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="إغلاق"><Icon name="close" /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Loading() {
  return (
    <div className="skeleton-list" aria-label="جار التحميل">
      {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ animationDelay: i * 0.12 + 's' }} />)}
    </div>
  );
}

// نافذة تأكيد بدل window.confirm
let confirmHandler = null;
export function askConfirm(message, okLabel = 'حذف') {
  return new Promise((resolve) => {
    if (!confirmHandler) return resolve(window.confirm(message));
    confirmHandler({ message, okLabel, resolve });
  });
}

export function ConfirmHost() {
  const [req, setReq] = useState(null);
  useEffect(() => { confirmHandler = setReq; return () => { confirmHandler = null; }; }, []);
  if (!req) return null;
  const close = (v) => { req.resolve(v); setReq(null); };
  return (
    <div className="modal-overlay" onClick={() => close(false)}>
      <div className="modal confirm" role="alertdialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-body">
          <div className="confirm-icon"><Icon name="alert" size={26} /></div>
          <p>{req.message}</p>
          <div className="form-actions confirm-actions">
            <button className="btn btn-danger-solid" onClick={() => close(true)}>{req.okLabel}</button>
            <button className="btn btn-ghost" onClick={() => close(false)}>إلغاء</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Toasts({ items, onDismiss }) {
  return (
    <div className="toast-stack" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={'toast' + (t.isErr ? ' err' : ' ok')} onClick={() => onDismiss(t.id)}>
          <span className="toast-ico"><Icon name={t.isErr ? 'alert' : 'check'} size={18} /></span>
          <span className="toast-msg">{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

export function ErrorBox({ msg }) {
  if (!msg) return null;
  return <div className="error-box">{msg}</div>;
}

export function EmptyState({ text }) {
  return <div className="empty-state">{text || 'لا توجد بيانات بعد'}</div>;
}

export function NodesDownWarning({ nodesDown, catalog }) {
  if (!nodesDown || !nodesDown.length) return null;
  const names = nodesDown.map((k) => {
    const b = (catalog || []).find((x) => x.node_key === k);
    return b ? b.name : 'العقدة ' + k;
  });
  return <div className="warn-box">تنبيه: تعذر الوصول إلى {names.join(' و ')} - البيانات المعروضة من العقد المتاحة فقط.</div>;
}
