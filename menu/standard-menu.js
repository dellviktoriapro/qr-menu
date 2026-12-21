// Bundled before each checkout. Keep one request ID across retries in this tab.
function orderRecovery(key, slug, channel, migrateLegacy = false) {
  const ttl = 30 * 60 * 1000;
  function persist(order) {
    try {
      if (!order) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, JSON.stringify({ order, expires: Date.now() + ttl }));
    } catch {
      // Private browsing may disable storage. The open page still holds the request.
    }
  }
  function read() {
    let entry;
    if (migrateLegacy) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          localStorage.removeItem(key);
          entry = { order: JSON.parse(raw), expires: Date.now() + ttl };
        }
      } catch { /* Ignore malformed legacy data. */ }
    }
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) entry = JSON.parse(raw);
      else if (entry) persist(entry.order);
    } catch { /* Storage unavailable. */ }
    const order = entry?.order;
    if (entry?.expires > Date.now() && order?.slug === slug && order.channel === channel &&
        typeof order.phone === 'string' && typeof order.r === 'string' && order.r &&
        Array.isArray(order.items) && order.items.length && order.items.length <= 100 &&
        order.items.every(i => i?.id && Number.isInteger(i.quantity) && Number.isSafeInteger(i.price))) {
      return order;
    }
    persist(null);
    return null;
  }
  return { read, persist };
}

// The standard menu uses the same authoritative price checks as custom menus.
(() => {
  const slug = new URLSearchParams(location.search).get('cafe');
  const $ = (id) => document.getElementById(id);
  const storage = 'menu-order:' + slug;
  const photos = new Set(document.querySelector('main').dataset.photos?.split(' '));
  const { read, persist } = orderRecovery(storage, slug, 'online');
  function restore() {
    const order = read();
    if (!order) return;
    pending = order;
    for (const i of order.items) cart.set(i.id, i);
    $('cart').elements.phone.value = order.phone;
    $('status').textContent = 'Заказ не подтверждён. Повторите отправку.';
  }
  let items = [],
    station = 'kitchen',
    online = false,
    busy = false,
    pending = null,
    booking = false;
  function updateDock() {
    $('reserve').hidden = !booking || !$('reserve').hasAttribute('href');
    $('showCart').hidden = !online;
    document.querySelector('footer').hidden = $('reserve').hidden && !online;
  }
  document.addEventListener('menu-contact', updateDock);
  const cart = new Map();
  const money = (n) => n.toLocaleString('ru-RU') + ' ₫';
  const name = (i) => i.names[$('lang').value] || i.names.vi || i.names.ru || Object.values(i.names)[0];
  const el = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  async function rpc(fn, body) {
    const r = await fetch('https://vppgtrbewgqigfinknex.supabase.co/rest/v1/rpc/rp_' + fn, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: 'sb_publishable_02aoSyGU3H5SXUbsqwzeow_TyaxYKtq',
      },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify(body),
    });
    const data = await r.json();
    if (!r.ok) throw Error(data.message);
    return data;
  }
  function count(item) {
    const row = el('div', null, 'quantity'),
      value = el('b', cart.get(item.id)?.quantity || 0);
    row.dataset.item = item.id;
    for (const delta of [-1, 1]) {
      const button = el('button', delta > 0 ? '+' : '−');
      button.type = 'button';
      button.setAttribute('aria-label', button.textContent + ' ' + name(item));
      button.disabled = !!pending || busy;
      button.onclick = () => {
        const line = cart.get(item.id) || { id: item.id, price: item.price, quantity: 0, note: '' };
        $('loading').hidden = true;
        line.quantity = Math.min(50, Math.max(0, line.quantity + delta));
        if (line.quantity) cart.set(item.id, line);
        else cart.delete(item.id);
        // Update counters in place so large catalogs do not lose scroll or keyboard focus.
        if ($('basket').open) basket();
        document.querySelectorAll('.quantity').forEach((node) => {
          if (node.dataset.item === String(item.id)) node.querySelector('b').textContent = line.quantity;
        });
        updateTotals();
      };
      row.append(button);
      if (delta < 0) row.append(value);
    }
    return row;
  }
  function render() {
    $('catalog').replaceChildren();
    $('categories').replaceChildren();
    const groups = new Map();
    for (const item of items) {
      if (
        item.station !== station ||
        !name(item).toLowerCase().includes($('search').value.trim().toLowerCase())
      )
        continue;
      const parts = (item.key || '').split('|');
      const key = parts.length > 2 ? parts[1].replaceAll('_', ' ') : 'Меню';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
    let n = 0;
    for (const [key, list] of groups) {
      const section = el('section');
      section.id = 'cat-' + n++;
      const link = el('a', key);
      link.href = '#' + section.id;
      $('categories').append(link);
      const grid = el('div', null, 'grid');
      section.append(el('h2', key), grid);
      for (const i of list) {
        const card = el('article');
        // Optional static catalog photo, shared naming convention for new venues.
        if (photos.has('photos/' + slug + '/' + i.id + '.webp')) {
          const image = new Image();
          image.alt = '';
          image.loading = 'lazy';
          image.onerror = () => image.remove();
          image.src = './photos/' + slug + '/' + i.id + '.webp';
          card.append(image);
        }
        card.append(el('h3', name(i)), el('strong', money(i.price)));
        if (online) card.append(count(i));
        grid.append(card);
      }
      $('catalog').append(section);
    }
    if (!groups.size) $('catalog').append(el('p', 'Блюд не найдено'));
    updateTotals();
  }
  function updateTotals() {
    const lines = [...cart.values()],
      total = money(lines.reduce((sum, x) => sum + x.quantity * x.price, 0));
    $('total').textContent = 'Итого · ' + total;
    $('showCart').textContent = 'Мой заказ · ' + lines.reduce((n, x) => n + x.quantity, 0) + '  /  ' + total;
    if (!cart.size) $('showCart').textContent = 'Заказать онлайн';
    updateDock();
  }
  function basket() {
    if (!cart.size) {
      $('basket').close();
      return;
    }
    $('lines').replaceChildren();
    for (const line of cart.values()) {
      const item = items.find((i) => i.id === line.id);
      const block = el('div'),
        row = el('div', null, 'line');
      row.append(el('span', money(line.price * line.quantity)));
      if (item) row.append(count(item));
      const note = el('details'),
        text = el('textarea');
      text.maxLength = 300;
      text.value = line.note;
      text.disabled = !!pending || busy;
      text.oninput = () => (line.note = text.value);
      note.append(el('summary', '✎ Пожелания к блюду'), text);
      block.append(el('strong', item ? name(item) : 'Позиция из заказа'), row, note);
      $('lines').append(block);
    }
    $('send').disabled = busy;
    $('send').textContent = pending ? 'Повторить отправку' : 'Отправить заказ';
    $('cart').elements.phone.readOnly = !!pending || busy;
    if (!$('basket').open) $('basket').showModal();
  }
  $('cart').onsubmit = async (e) => {
    e.preventDefault();
    if (!online || busy || !cart.size) return;
    const phone = e.target.elements.phone.value.replace(/[ ()-]/g, '');
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
      $('status').textContent = 'Укажите телефон с кодом страны';
      return;
    }
    try {
      busy = true;
      pending ||= { slug, r: crypto.randomUUID(), channel: 'online', phone, items: [...cart.values()] };
      persist(pending);
      basket();
      if (!(await rpc('web_submit', pending))?.ok) throw Error('UNCONFIRMED');
      persist(null);
      pending = null;
      cart.clear();
      $('basket').close();
      $('success').showModal();
      e.target.reset();
      $('status').textContent = '';
    } catch (error) {
      if (
        /INVALID_PHONE|ITEM_OR_PRICE_CHANGED|INVALID_ITEMS|INVALID_LINE|INVALID_ORDER|RATE_LIMIT|ONLINE_DISABLED|SUBSCRIPTION_INACTIVE|CAFE_NOT_FOUND/.test(
          error.message,
        )
      ) {
        pending = null;
        persist(null);
        $('status').textContent = error.message.includes('PRICE')
          ? 'Цена или наличие изменились. Обновите меню.'
          : error.message.includes('PHONE')
            ? 'Проверьте номер телефона.'
            : error.message.includes('INVALID')
              ? 'Проверьте состав заказа. Допустимо до 100 позиций.'
              : 'Онлайн-заказы временно недоступны.';
      } else $('status').textContent = 'Нет подтверждения. Повторите отправку.';
    } finally {
      busy = false;
      render();
      if ($('basket').open) basket();
    }
  };
  document.querySelectorAll('.close').forEach((b) => (b.onclick = () => b.closest('dialog').close()));
  document.querySelectorAll('[data-group]').forEach(
    (b) =>
      (b.onclick = () => {
        station = b.dataset.group;
        document.querySelectorAll('[data-group]').forEach((x) => x.classList.toggle('active', x === b));
        render();
      }),
  );
  $('find').onclick = () => {
    $('search').hidden = !$('search').hidden;
    if (!$('search').hidden) $('search').focus();
    else {
      $('search').value = '';
      render();
    }
  };
  $('search').oninput = render;
  $('lang').onchange = render;
  $('showCart').onclick = () => {
    if (cart.size) return basket();
    $('catalog').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('loading').textContent = 'Нажмите «+» рядом с блюдом';
    $('loading').hidden = false;
  };
  if (!slug) {
    $('loading').textContent = 'Откройте ссылку вашего кафе';
    return;
  }
  Promise.all([rpc('web_menu', { slug }), rpc('menu_features', { venue: slug })])
    .then(([data, flags]) => {
      if (!data || !flags?.enabled) throw Error('unavailable');
      items = data.items;
      online = flags.online;
      booking = flags.booking;
      if (!items.some((i) => i.station === 'kitchen')) document.querySelector('[data-group=bar]').click();
      if (online) restore();
      $('loading').hidden = true;
      render();
    })
    .catch(() => ($('loading').textContent = 'Меню пока недоступно'));
})();
