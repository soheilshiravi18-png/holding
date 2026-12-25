// ویرایشگر متن: صفحه را با index.html#edit باز کنید.
(() => {
  const data = window.SITE_CONTENT;
  const wantsEdit = location.hash === '#edit';
  const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 33) + c.codePointAt(0)) >>> 0, 5381);
  const unlock = () => {
    const ok = hash(prompt('رمز مدیر:') || '') === (data.pass ?? 2039565573);
    if (!ok) alert('رمز نادرست است.');
    return ok;
  };
  const editing = wantsEdit && unlock();
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const latin = (s) => s.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  const dirty = () => { window.siteDirty = true; };
  const fixTel = (el) => {
    if (el.matches('a[href^="tel:"]')) el.href = 'tel:' + latin(el.textContent).replace(/[^\d+]/g, '').replace(/^0/, '+98');
  };

  const selector = '.hero__title,.hero__sub,.hero__eyebrow span:not(.rule),.section-title,.section-sub,.eyebrow,.about__title,.about__text,.about__points li,.service-card h3,.service-card p,.stat-card__label,.team-card h3,.team-card__role,.team-card p,.cta__title,.cta__sub,.contact-info dt,.contact-info dd:not(.social),.contact-info dd a,.footer__meta span';
  document.querySelectorAll(selector).forEach((el) => {
    if (el.querySelector('a')) return;
    const key = norm(el.innerHTML);
    if (key in data.text) { el.innerHTML = data.text[key]; fixTel(el); }
    if (!editing) return;
    el.contentEditable = 'true';
    el.addEventListener('input', () => { data.text[key] = el.innerHTML; fixTel(el); dirty(); });
    el.addEventListener('click', (e) => e.preventDefault());
  });

  document.querySelectorAll('.stat-card__num').forEach((el, i) => {
    if (i in data.num) el.dataset.count = data.num[i];
    if (editing) el.addEventListener('click', () => {
      const v = prompt('عدد جدید:', el.dataset.count);
      const n = parseInt(latin(v || ''), 10);
      if (Number.isNaN(n)) return;
      data.num[i] = el.dataset.count = n; el.textContent = n; dirty();
    });
  });

  document.querySelectorAll('.social a').forEach((el, i) => {
    const set = (url) => {
      el.href = url; el.target = '_blank'; el.removeAttribute('aria-disabled');
      el.textContent = el.textContent.replace(' (به‌زودی)', '');
    };
    if (data.links[i]) set(data.links[i]);
    if (editing) el.addEventListener('click', (e) => {
      e.preventDefault();
      const url = (prompt('نشانی کامل لینک (https://…):', el.getAttribute('href') || '') || '').trim();
      if (!/^https:\/\//.test(url)) return;
      data.links[i] = url; set(url); dirty();
    });
  });

  // تم، رنگ پس‌زمینه و فونت (برای همه بازدیدکنندگان اعمال می‌شود)
  const theme = (data.theme ||= { mode: 'dark', font: 'Vazirmatn', bg: '' });
  const modes = { dark: ['تاریک', '#0a0b09'], light: ['روشن', '#f7f4ec'], navy: ['سرمه‌ای', '#0d1b33'], wine: ['زرشکی', '#2a0e16'], green: ['سبز', '#0e2419'] };
  const fonts = { 'Vazirmatn': 'وزیرمتن', 'Noto Naskh Arabic': 'نسخ', 'Noto Kufi Arabic': 'کوفی', 'Tahoma': 'تاهوما' };
  const applyTheme = () => {
    const bg = theme.bg || (modes[theme.mode] || modes.dark)[1];
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(bg.slice(i, i + 2), 16));
    const root = document.documentElement;
    root.classList.toggle('theme-light', r * 0.299 + g * 0.587 + b * 0.114 > 140);
    root.style.setProperty('--bg', bg);
    root.style.setProperty('--f-ui', `'${theme.font}', Tahoma, sans-serif`);
  };
  applyTheme();

  addEventListener('hashchange', () => { if ((location.hash === '#edit') !== wantsEdit) location.reload(); });
  if (!editing) return;

  const bar = document.createElement('div');
  bar.className = 'editbar';
  bar.dir = 'rtl';
  bar.innerHTML = '<span>حالت ویرایش: روی متن یا عدد بزنید</span><button type="button">ذخیره (دانلود content.js)</button>';
  bar.querySelector('button').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['window.SITE_CONTENT = ' + JSON.stringify(data, null, 1) + ';\n'], { type: 'text/javascript' }));
    a.download = 'content.js';
    a.click();
    window.siteDirty = false;
  };
  const change = document.createElement('button');
  change.type = 'button';
  change.textContent = 'تغییر رمز';
  change.onclick = () => {
    const p = prompt('رمز جدید (حداقل ۶ نویسه):') || '';
    if (p.length < 6) return;
    data.pass = hash(p); window.siteDirty = true;
    alert('برای ثبت رمز جدید، «ذخیره» را بزنید و content.js را جایگزین کنید.');
  };
  bar.append(change);
  const control = (label, el, key) => {
    const wrap = document.createElement('label');
    wrap.append(label + ' ', el);
    el.value = theme[key] || el.value;
    el.oninput = () => {
      theme[key] = el.value;
      if (key === 'mode') theme.bg = '';
      applyTheme(); dirty();
    };
    bar.append(wrap);
  };
  const select = (options) => {
    const s = document.createElement('select');
    Object.entries(options).forEach(([v, t]) => s.add(new Option(t, v)));
    return s;
  };
  control('تم', select(Object.fromEntries(Object.entries(modes).map(([k, v]) => [k, v[0]]))), 'mode');
  control('فونت', select(fonts), 'font');
  control('رنگ دلخواه', Object.assign(document.createElement('input'), { type: 'color', value: modes[theme.mode]?.[1] || '#0a0b09' }), 'bg');
  document.body.append(bar);
  document.body.classList.add('is-editing');
  addEventListener('beforeunload', (e) => { if (window.siteDirty) e.preventDefault(); });
})();
