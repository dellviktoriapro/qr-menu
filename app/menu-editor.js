window.menuEditor = (() => {
  const brand = window.menuBrand;
  const fields = {
    name: 'Название в меню',
    about: 'О ресторане',
    address: 'Адрес',
    phone: 'Телефон',
    site: 'Сайт',
    wifi: 'Сеть Wi-Fi',
    password: 'Пароль гостевого Wi-Fi',
    notice: 'Важная информация',
    start: 'Открытие',
    end: 'Закрытие',
  };
  const defaults = {
    'sun-sea': {
      name: 'Sun&Sea',
      address: 'Mũi Né, Phan Thiết',
      start: '10:00',
      end: '22:00',
      icons: ['chef', 'fish', 'flame'],
    },
    'chez-oanh-test': {
      name: 'Café Chez Oanh',
      address: '246/8 Nguyễn Đình Chiểu, Hàm Tiến, Phan Thiết',
      phone: '0252 374 3848',
      start: '07:00',
      end: '22:00',
      icons: [],
    },
  };
  // Compress the selected photo locally. No original or EXIF is sent.
  async function resize(file) {
    const image = await createImageBitmap(file);
    try {
      const canvas = document.createElement('canvas');
      for (const max of [1600, 1280, 960, 720]) {
        const ratio = Math.min(1, max / Math.max(image.width, image.height));
        canvas.width = Math.max(1, Math.round(image.width * ratio));
        canvas.height = Math.max(1, Math.round(image.height * ratio));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        const src = canvas.toDataURL('image/webp', 0.82);
        if (src.length < 540000 && brand.photo(src)) return src;
      }
      throw Error('IMAGE');
    } finally {
      image.close();
    }
  }
  function infoEditor(form, p) {
    for (const [key, label] of Object.entries(fields)) {
      const wrap = document.createElement('label');
      wrap.textContent = label;
      const long = ['about', 'notice'].includes(key);
      if (long || key === 'name' || key === 'address') wrap.className = 'wide';
      const input = document.createElement(long ? 'textarea' : 'input');
      if (!long) input.type = ['start', 'end'].includes(key) ? 'time' : key === 'phone' ? 'tel' : 'text';
      if (key === 'password') input.autocomplete = 'off';
      input.name = key;
      input.value = p[key] || '';
      input.required = ['name', 'start', 'end'].includes(key);
      input.maxLength = long ? 700 : key === 'site' ? 380 : 100;
      wrap.append(input);
      form.append(wrap);
    }
    const choices = document.createElement('div');
    choices.className = 'wide menu-icons';
    for (const k of Object.keys(brand.icons)) {
      const label = document.createElement('label'),
        box = document.createElement('input');
      box.type = 'checkbox';
      box.name = 'icons';
      box.value = k;
      box.checked = p.icons.includes(k);
      label.append(box, brand.icon(k));
      choices.append(label);
    }
    form.insertAdjacentHTML(
      'beforeend',
      '<small class="wide">Каждый день по времени кафе. Одинаковое время означает 24/7.</small><b class="wide">Особенности · до трёх</b>',
    );
    form.append(choices);
    form.onchange = (e) => {
      if (e.target.name === 'icons' && new FormData(form).getAll('icons').length > 3) {
        e.target.checked = false;
        saveNotice.show('Выберите до трёх иконок', true);
      }
    };
    return () => {
      const data = new FormData(form);
      const info = Object.fromEntries(
        Object.keys(fields).map((k) => [k, k === 'password' ? data.get(k) : data.get(k).trim()]),
      );
      info.icons = data.getAll('icons');
      if (info.site && !/^https?:\/\//i.test(info.site)) info.site = 'https://' + info.site;
      return info;
    };
  }
  function skinEditor(form, skin, cafe) {
    const s = {
      band: 'right',
      mode: 'gradient',
      base: '#f2f6f1',
      second: '#b1cec3',
      button: '#214d43',
      ...skin,
    };
    form.innerHTML =
      '<div class="wide menu-sample"><strong></strong><span>Мой заказ</span></div>' +
      '<label class="wide">Фон меню<select name="mode"><option value="solid">Однотонный</option><option value="gradient">Градиент</option><option value="photo">Фотография</option></select></label>';
    const demo = form.firstElementChild;
    demo.firstChild.textContent = cafe.name;
    form.elements.mode.value = s.mode;
    for (const [key, title] of Object.entries({
      base: 'Цвет фона',
      second: 'Второй цвет',
      button: 'Цвет кнопок',
    })) {
      const label = document.createElement('label');
      label.textContent = title;
      const input = document.createElement('input');
      input.type = 'color';
      if (key === 'password') input.autocomplete = 'off';
      input.name = key;
      input.value = s[key];
      label.append(input);
      form.append(label);
    }
    form.insertAdjacentHTML(
      'beforeend',
      '<label class="wide">Полоса под обложкой<select name="band"><option value="plain">Без рисунка</option><option value="shade">Затемнить полностью</option><option value="right">Затемнить справа</option><option value="image">Загрузить фото</option></select></label>',
    );
    form.elements.band.value = s.band;
    const update = () => {
      Object.assign(s, Object.fromEntries(new FormData(form)));
      form.elements.second.parentNode.hidden = s.mode !== 'gradient';
      form.querySelector('[data-pic=wall]').hidden = s.mode !== 'photo';
      form.querySelector('[data-pic=banner]').hidden = s.band !== 'image';
      brand.apply(demo, s);
      demo.firstChild.style.backgroundImage = s.cover
        ? 'linear-gradient(#0005,#0005),url("' + s.cover + '")'
        : '';
      demo.firstChild.style.color = s.cover ? 'white' : '';
    };
    for (const [key, title] of Object.entries({
      banner: 'Полоса · 1200 × 260 px',
      cover: 'Обложка · 1600 × 900 px',
      wall: 'Фон · 1440 × 1920 px',
      picture: 'О ресторане · 1200 × 800 px',
    })) {
      const box = document.createElement('div');
      box.className = 'wide';
      box.dataset.pic = key;
      box.innerHTML =
        '<b>' +
        title +
        '</b><div class="photo-line"><img alt=""><label>Выбрать фото<input type="file" accept="image/*"></label><button type="button">Убрать</button></div>';
      const img = box.querySelector('img'),
        input = box.querySelector('input'),
        remove = box.querySelector('button');
      const paint = () => {
        img.hidden = remove.hidden = !s[key];
        if (s[key]) img.src = s[key];
        else img.removeAttribute('src');
      };
      input.onchange = async () => {
        if (!input.files[0]) return;
        input.disabled = true;
        try {
          s[key] = await resize(input.files[0]);
          paint();
          update();
        } catch {
          saveNotice.show('Не удалось открыть фото', true);
        } finally {
          input.disabled = false;
          input.value = '';
        }
      };
      remove.onclick = () => {
        delete s[key];
        paint();
        update();
      };
      form.append(box);
      paint();
    }
    form.oninput = update;
    update();
    return () => s;
  }
  async function open(cafe, dialog, rpc, design = false) {
    const kind = design ? 'skin' : 'profile';
    const d = dialog(design ? 'Оформление меню' : 'О кафе', '<form class="menu-editor">Загрузка…</form>');
    const form = d.querySelector('.menu-editor');
    try {
      const data = await rpc('rp_menu_' + kind, { venue: cafe.id });
      if (!d.open) return;
      form.replaceChildren();
      const p = data?.info || {
        ...{ name: cafe.name, start: '', end: '', icons: [] },
        ...defaults[cafe.slug],
      };
      if (!design && !data && defaults[cafe.slug]) {
        // Read the existing public details before the first migration to the editor.
        const menu = new URL(cafe.slug === 'sun-sea' ? '../sun-sea/' : '../chez-oanh/', location.href);
        const page = await fetch(menu);
        if (!page.ok) throw Error('MENU_READ_FAILED');
        const doc = new DOMParser().parseFromString(await page.text(), 'text/html');
        const wifi = doc.querySelector('#about .facts .fact:last-child');
        p.password = wifi?.querySelector('#wifiBtn,#wifiPw')?.textContent.trim() || '';
        p.wifi = wifi?.querySelector('small')?.textContent.split('·')[1]?.trim() || '';
      }
      const read = design ? skinEditor(form, data?.skin, cafe) : infoEditor(form, p);
      if (!design) {
        const preview = document.createElement('details');
        preview.className = 'wide';
        preview.innerHTML = '<summary>Как увидят гости</summary><div></div>';
        preview.ontoggle = () => brand.details(preview.lastChild, read());
        form.oninput = () => {
          if (preview.open) brand.details(preview.lastChild, read());
        };
        form.append(preview);
        form.insertAdjacentHTML(
          'beforeend',
          '<small class="wide">Все заполненные поля, включая пароль Wi-Fi, будут видны в открытом меню.</small>',
        );
      }
      form.insertAdjacentHTML(
        'beforeend',
        '<button class="primary wide" type="submit">Сохранить и опубликовать</button>',
      );
      const save = form.querySelector('[type=submit]');
      form.onsubmit = async (e) => {
        e.preventDefault();
        if (save.disabled) return;
        const value = read();
        if (form.querySelector('input[type=file]:disabled'))
          return saveNotice.show('Дождитесь загрузки фото', true);
        if (design && value.band === 'image' && !value.banner)
          return saveNotice.show('Выберите фото полосы', true);
        if (design && value.mode === 'photo' && !value.wall)
          return saveNotice.show('Выберите фото фона', true);
        if (!design && value.site) {
          try {
            if (!/^https?:\/\//i.test(value.site)) throw Error('SCHEME');
            new URL(value.site);
          } catch {
            return saveNotice.show('Проверьте адрес сайта', true);
          }
        }
        save.disabled = true;
        try {
          await rpc('rp_save_menu_' + kind, {
            c: cafe.id,
            revision: data?.rev || 0,
            [design ? 'skin' : 'info']: value,
          });
          d.close();
          saveNotice.show(design ? 'Оформление опубликовано' : 'Данные кафе опубликованы');
        } catch (error) {
          saveNotice.show(
            /VERSION_CONFLICT/.test(error.message)
              ? 'Данные изменились. Откройте заново'
              : 'Не удалось сохранить изменения',
            true,
          );
        } finally {
          save.disabled = false;
        }
      };
    } catch {
      form.textContent = 'Не удалось загрузить данные. Откройте раздел заново.';
    }
  }
  return { open };
})();
