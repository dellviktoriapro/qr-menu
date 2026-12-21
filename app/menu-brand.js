// Shared by the menu, its preview and the staff editor.
window.menuBrand = (() => {
  const icons = {
    chef: ['От шефа', 'M6 15a5 5 0 1 1 2-9 5 5 0 0 1 8 0 5 5 0 1 1 2 9v6H6zM6 17h12'],
    coffee: ['Кофе', 'M3 8h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM17 9h2a3 3 0 0 1 0 6h-2M7 3v2m5-2v2'],
    fish: ['Морепродукты', 'M2 6l5 6-5 6zM7 12Q14 2 22 12Q14 22 7 12M17 11h.5'],
    leaf: ['Веганское меню', 'M4 19Q1 4 21 3Q22 21 4 19ZM3 22L15 10'],
    flame: ['Гриль', 'M12 22Q0 19 7 8L9 11Q13 7 11 2Q29 18 12 22Z'],
    sun: [
      'Терраса',
      'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    ],
    music: [
      'Живая музыка',
      'M9 17V5l12-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    ],
    wifi: ['Wi-Fi', 'M2 8Q12 0 22 8M5 12Q12 6 19 12M8 16Q12 12 16 16M12 20h.1'],
  };
  function icon(k) {
    const el = document.createElement('span');
    el.innerHTML =
      '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      icons[k][1] +
      '"/></svg>';
    el.append(icons[k][0]);
    return el;
  }
  function ink(hex) {
    const [r, g, b] = hex
      .slice(1)
      .match(/../g)
      .map((h) => parseInt(h, 16) / 255)
      .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#101610' : '#ffffff';
  }
  const photo = (v) =>
    typeof v === 'string' && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v);
  function apply(el, s) {
    if (!s?.mode) return;
    const color = (v) => (/^#[a-f0-9]{6}$/i.test(v) ? v : '#ffffff');
    const bg = color(s.base),
      button = color(s.button);
    const mix =
      s.mode === 'gradient'
        ? 'linear-gradient(150deg,' + bg + ',color-mix(in srgb,' + color(s.second) + ' 55%,' + bg + '))'
        : s.mode === 'photo' && photo(s.wall)
          ? 'linear-gradient(' + bg + 'cc,' + bg + 'cc),url("' + s.wall + '") center/cover fixed'
          : bg;
    const vars = { paper: bg, paint: mix, action: button, contrast: ink(button), copy: ink(bg) };
    for (const [k, v] of Object.entries(vars)) el.style.setProperty('--menu-' + k, v);
    const band = {
      shade: 'linear-gradient(#0003,#0003)',
      right: 'linear-gradient(90deg,transparent,#0004)',
      image: photo(s.banner)
        ? 'linear-gradient(90deg,' + bg + 'ed,' + bg + '55),url("' + s.banner + '") center/cover'
        : 'none',
    };
    el.style.setProperty('--menu-band', band[s.band] || 'none');
    el.classList.add('branded');
  }
  function details(host, p) {
    host.replaceChildren();
    host.classList.add('menu-details');
    const line = (value, href) => {
      if (!value) return;
      const e = document.createElement(href ? 'a' : 'div');
      e.textContent = value;
      if (href) {
        e.href = href;
        e.target = '_blank';
        e.rel = 'noopener noreferrer';
      }
      host.append(e);
    };
    line(p.about);
    line(p.notice);
    const group = document.createElement('div');
    group.className = 'menu-icons';
    for (const k of p.icons || []) if (Object.hasOwn(icons, k)) group.append(icon(k));
    if (group.childElementCount) host.append(group);
    line(
      p.address,
      p.address && 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.address),
    );
    line(p.start === p.end ? '24/7' : p.start + ' – ' + p.end);
    line(p.phone, 'tel:' + String(p.phone).replace(/[^+0-9]/g, ''));
    if (/^https?:\/\//i.test(p.site)) line(p.site, p.site);
    if (p.wifi || p.password) line(['Wi-Fi', p.wifi, p.password].filter(Boolean).join(' · '));
  }
  function isOpen(p, zone) {
    const t = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone || 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(new Date());
    return p.start < p.end ? t >= p.start && t < p.end : t >= p.start || t < p.end;
  }
  return { icons, icon, apply, details, isOpen, photo };
})();
