// Only the signed-in user's other sessions. Never accept a target ID from a cafe.
window.sessionControls = (() => {
  let sending = false;
  function mount(host, client, language = 'ru') {
    if (!host || host.querySelector('[data-session-exit]')) return;
    const ru = language !== 'vi';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quiet';
    button.dataset.sessionExit = '';
    button.style.cssText = 'white-space:normal;max-width:100%;line-height:1.35;margin-block:8px';
    button.textContent = ru ? 'Выйти на других устройствах' : 'Đăng xuất trên các thiết bị khác';
    button.onclick = async () => {
      if (sending || !button.isConnected) return;
      const prompt = ru
        ? 'Завершить другие сеансы вашего аккаунта? На этом устройстве вы останетесь в приложении. На других устройствах доступ может сохраняться до истечения текущего ключа сеанса.'
        : 'Đăng xuất các phiên khác của bạn? Phiên này vẫn hoạt động. Các thiết bị khác có thể truy cập đến khi mã truy cập hết hạn.';
      if (!window.confirm(prompt)) return;
      sending = button.disabled = true;
      try {
        const { error } = await client.auth.signOut({ scope: 'others' });
        if (error) throw error;
        window.saveNotice.show(ru ? 'Другие сеансы не будут продлены' : 'Các phiên khác sẽ không được gia hạn');
      } catch {
        window.saveNotice.show(ru ? 'Не удалось завершить другие сеансы' : 'Không thể đăng xuất các phiên khác', true);
      } finally {
        sending = button.disabled = false;
      }
    };
    host.append(button);
  }
  return { mount };
})();
