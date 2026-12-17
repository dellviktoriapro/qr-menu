// A native dialog sits above the page stacking context. Mount the notice in
// the open dialog and promote it to the top layer so scrolling cannot clip it.
window.saveNotice = (() => {
  let current, timer;
  function clear() {
    clearTimeout(timer);
    current?.remove();
    current = null;
  }
  function show(message, failed = false) {
    clear();
    const dialog = Array.from(document.querySelectorAll('dialog[open]')).at(-1);
    const notice = document.createElement('div');
    current = notice;
    notice.id = 'save-notice';
    notice.setAttribute('role', failed ? 'alert' : 'status');
    notice.setAttribute('aria-atomic','true');
    notice.dataset.state = failed ? 'error' : 'success';
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden','true');
    icon.textContent = failed ? '!' : '✓';
    if (notice.showPopover) notice.popover = 'manual';
    (dialog || document.body).append(notice);
    if (notice.showPopover) notice.showPopover();
    notice.append(icon, document.createTextNode(message));
    timer = setTimeout(clear, failed ? 5000 : 3200);
  }
  return {show, clear};
})();
