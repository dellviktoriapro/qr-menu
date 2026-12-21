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
