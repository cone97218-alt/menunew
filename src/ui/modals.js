// Zero-native dialogs: SmartTheme-adaptive Confirm, Prompt, and Mobile Bottom Action Sheet

function getModalMountRoot() {
  return doc.getElementById(ROOT_ID) || doc.body;
}

function openConfirmDialog({ title, message, confirmText = '确认', cancelText = '取消', danger = false }) {
  return new Promise((resolve) => {
    const mount = getModalMountRoot();
    const overlay = doc.createElement('div');
    overlay.className = 'stc-sub-overlay';
    stopOverlayBubble(overlay);

    overlay.innerHTML = `
      <div class="stc-dialog" role="dialog" aria-modal="true">
        <div class="stc-dialog-title">${escapeHtml(title)}</div>
        <div class="stc-dialog-msg">${escapeHtml(message)}</div>
        <div class="stc-dialog-actions">
          <button type="button" class="stc-btn" data-act="cancel">${escapeHtml(cancelText)}</button>
          <button type="button" class="stc-btn ${danger ? 'stc-btn-danger' : 'stc-btn-primary'}" data-act="ok">${escapeHtml(confirmText)}</button>
        </div>
      </div>
    `;

    let done = false;
    const finish = (val) => {
      if (done) return;
      done = true;
      doc.removeEventListener('keydown', onKey, true);
      overlay.classList.remove('is-open');
      host.setTimeout(() => overlay.remove(), 160);
      resolve(val);
    };

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finish(false);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        finish(true);
      }
    };

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) finish(false);
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      finish(btn.dataset.act === 'ok');
    });

    doc.addEventListener('keydown', onKey, true);
    mount.appendChild(overlay);
    void overlay.offsetWidth;
    overlay.classList.add('is-open');
  });
}

function openPromptDialog({ title, placeholder = '', defaultValue = '', confirmText = '保存', cancelText = '取消' }) {
  return new Promise((resolve) => {
    const mount = getModalMountRoot();
    const overlay = doc.createElement('div');
    overlay.className = 'stc-sub-overlay';
    stopOverlayBubble(overlay);

    overlay.innerHTML = `
      <div class="stc-dialog" role="dialog" aria-modal="true">
        <div class="stc-dialog-title">${escapeHtml(title)}</div>
        <input type="text" class="stc-input" placeholder="${escapeHtml(placeholder)}" value="${escapeHtml(defaultValue)}" />
        <div class="stc-dialog-actions">
          <button type="button" class="stc-btn" data-act="cancel">${escapeHtml(cancelText)}</button>
          <button type="button" class="stc-btn stc-btn-primary" data-act="ok">${escapeHtml(confirmText)}</button>
        </div>
      </div>
    `;

    const input = overlay.querySelector('.stc-input');
    let done = false;
    const finish = (val) => {
      if (done) return;
      done = true;
      doc.removeEventListener('keydown', onKey, true);
      overlay.classList.remove('is-open');
      host.setTimeout(() => overlay.remove(), 160);
      resolve(val);
    };

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finish(null);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        finish(input.value);
      }
    };

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) finish(null);
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      finish(btn.dataset.act === 'ok' ? input.value : null);
    });

    doc.addEventListener('keydown', onKey, true);
    mount.appendChild(overlay);
    void overlay.offsetWidth;
    overlay.classList.add('is-open');
    host.setTimeout(() => {
      try {
        input.focus();
        input.select();
      } catch {}
    }, 30);
  });
}

function openActionSheet({ title, items }) {
  return new Promise((resolve) => {
    const mount = getModalMountRoot();
    const overlay = doc.createElement('div');
    overlay.className = 'stc-sub-overlay is-sheet';
    stopOverlayBubble(overlay);

    const rowsHtml = items.map((it) => `
      <button type="button" class="stc-sheet-item ${it.danger ? 'is-danger' : ''}" data-key="${escapeHtml(it.key)}">
        <i class="${escapeHtml(it.icon || 'fa-solid fa-circle-dot')}"></i>
        <span>${escapeHtml(it.label)}</span>
      </button>
    `).join('');

    overlay.innerHTML = `
      <div class="stc-sheet" role="dialog" aria-modal="true">
        <div class="stc-sheet-handle"></div>
        ${title ? `<div class="stc-sheet-title">${escapeHtml(title)}</div>` : ''}
        ${rowsHtml}
      </div>
    `;

    let done = false;
    const finish = (key) => {
      if (done) return;
      done = true;
      doc.removeEventListener('keydown', onKey, true);
      overlay.classList.remove('is-open');
      host.setTimeout(() => overlay.remove(), 180);
      resolve(key);
    };

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finish(null);
      }
    };

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) finish(null);
      const btn = e.target.closest('.stc-sheet-item');
      if (!btn) return;
      finish(btn.dataset.key);
    });

    doc.addEventListener('keydown', onKey, true);
    mount.appendChild(overlay);
    void overlay.offsetWidth;
    overlay.classList.add('is-open');
  });
}
