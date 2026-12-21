(() => {
  const venue = document.currentScript.dataset.venue || new URLSearchParams(location.search).get('cafe');
  if (!venue) return;
  const brand = window.menuBrand;
  const get = async (name) => {
    const r = await fetch('https://vppgtrbewgqigfinknex.supabase.co/rest/v1/rpc/rp_menu_' + name, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: 'sb_publishable_02aoSyGU3H5SXUbsqwzeow_TyaxYKtq',
      },
      body: JSON.stringify({ venue }),
    });
    if (!r.ok) throw Error('MENU_UNAVAILABLE');
    return r.json();
  };
  const one = (sel) => document.querySelector(sel);
  const custom = one('.hero');
  const heading = one('header h1');
  const about = one('#about');
  function applyProfile(data) {
    if (!data) return;
    const p = data.info;
    const booking = one('#reserve');
    if (booking && p.phone) {
      booking.href = 'tel:' + p.phone.replace(/[^+0-9]/g, '');
      document.dispatchEvent(new Event('menu-contact'));
    }
    document.title = p.name;
    const gate = one('#gate .in h2');
    if (gate?.firstChild?.nodeType === 3) gate.firstChild.nodeValue = p.name;
    if (heading) {
      if (heading.firstChild?.nodeType === 3) heading.firstChild.nodeValue = p.name;
      else heading.textContent = p.name;
      if (p.name.length > 14) heading.style.setProperty('font-size', 'clamp(22px,6vw,46px)', 'important');
    }
    const card = document.createElement('div');
    if (about) {
      const title = one('#abH');
      if (title) title.textContent = p.name;
      if (custom && !['Sun&Sea', 'Café Chez Oanh'].includes(p.name)) heading?.querySelector('em')?.remove();
      about
        .querySelectorAll('.facts,.feat,#tagline')
        .forEach((el) => el.style.setProperty('display', 'none', 'important'));
      about.append(card);
    } else one('header').append(card);
    brand.details(card, p);
    const cols = one('footer .cols');
    if (cols) {
      // Legacy language switching still updates the original footer by ID.
      cols.style.setProperty('display', 'none', 'important');
      const link = document.createElement('a');
      link.href = '#about';
      link.textContent = p.name + ' · ' + p.start + ' – ' + p.end;
      cols.after(link);
    }
    if (custom && !one('#basket')) {
      window.publicHours = data;
      document.dispatchEvent(new Event('menu-hours'));
    } else {
      const badge = document.createElement('span');
      badge.className = 'shop-state';
      one('header').prepend(badge);
      const sync = () => {
        const open = brand.isOpen(p, data.zone);
        badge.classList.toggle('closed', !open);
        badge.textContent = open ? 'Сейчас открыто' : 'Сейчас закрыто';
      };
      sync();
      setInterval(sync, 30000);
      document.addEventListener('visibilitychange', sync);
    }
  }
  function applySkin(data) {
    const s = data?.skin;
    if (!s) return;
    brand.apply(document.documentElement, s);
    if (brand.photo(s.cover)) {
      const hero = one('#heroBg') || one('header');
      hero.style.setProperty(
        'background',
        'linear-gradient(#0003,#0005),url("' + s.cover + '") center/cover',
        'important',
      );
      one('#gateBg')?.style.setProperty('background', hero.style.background, 'important');
      if (custom) {
        custom.style.setProperty('--cover-image', 'linear-gradient(#0003,#0005),url("' + s.cover + '")');
        custom.classList.add('has-cover');
      }
      heading?.style.setProperty('color', 'white', 'important');
    }
    if (brand.photo(s.picture)) {
      const img = new Image();
      img.src = s.picture;
      img.alt = '';
      img.className = 'about-photo';
      (about || one('header')).append(img);
    }
  }
  get('profile')
    .then(applyProfile)
    .catch(() => {});
  get('skin')
    .then(applySkin)
    .catch(() => {});
})();
