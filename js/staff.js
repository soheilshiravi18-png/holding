// اطلاعات پرسنل: سابقه (exp)، پایه (grade) و مهارت‌ها (skills) را بین '' بنویسید.
// عکس هر نفر: assets/team/<photo>.jpg
(() => {
  const P = (name, photo, role = '', exp = '', grade = '', skills = '') => ({ name, photo, role, exp, grade, skills });
  const groups = [
    ['گروه طراحی معماری و دکوراسیون', [
      P('خانم مهندس نوریان', 'noorian'),
      P('خانم مهندس لطفی', 'lotfi'),
      P('خانم مهندس صالحی', 'salehi'),
      P('خانم مهندس جعفری', 'jafari')]],
    ['گروه طراحی سازه', [
      P('مهندس علی کاملیان', 'ali'),
      P('مهندس حسین شکوهی', 'shokouhi'),
      P('مهندس شیروی', 'shiravi')]],
    ['گروه اجرا و پیمانکاری', [
      P('مهندس سجاد امینی', 'amini', 'سرپرست کارگاه'),
      P('مهندس عماد طاهری', 'taheri')]],
    ['تیم کارآموزان', [
      P('عماد حیدری', 'heydari', 'کارآموز'),
      P('سهیل شیروی', 'soheil-shiravi', 'کارآموز'),
      P('عماد طاهری', 'taheri', 'کارآموز')]]
  ];

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text || '' });
  const avatar = (box, p) => {
    box.textContent = '';
    const img = new Image();
    img.alt = p.name;
    img.onerror = () => img.replaceWith(el('span', '', 'محل عکس'));
    img.src = `assets/team/${p.photo}.jpg`;
    box.append(img);
  };
  const open = (p, group) => {
    avatar($('pPhoto'), p);
    $('pName').textContent = p.name;
    $('pRole').textContent = p.role ? `${p.role}، ${group}` : group;
    $('pExp').textContent = p.exp || 'ثبت نشده';
    $('pGrade').textContent = p.grade || 'ثبت نشده';
    $('pSkills').textContent = p.skills || 'ثبت نشده';
    const all = window.SITE_CONTENT.staff;
    const key = `${group}|${p.name}`;
    ['exp', 'grade', 'skills'].forEach((f) => {
      const dd = $({ exp: 'pExp', grade: 'pGrade', skills: 'pSkills' }[f]);
      dd.textContent = all[key]?.[f] || p[f] || 'ثبت نشده';
      if (!document.body.classList.contains('is-editing')) return;
      dd.contentEditable = 'true';
      dd.oninput = () => { (all[key] ||= {})[f] = dd.innerText; window.siteDirty = true; };
    });
    $('person').showModal();
  };

  groups.forEach(([title, people]) => {
    const list = el('div', 'staff__list');
    people.forEach((p) => {
      const b = el('button', 'staff__item');
      b.type = 'button';
      const pic = el('span', 'staff__pic');
      avatar(pic, p);
      b.append(pic, el('strong', '', p.name), el('small', '', p.role));
      b.onclick = () => open(p, title);
      list.append(b);
    });
    $('staffGroups').append(el('h3', '', title), list);
  });
  $('person').addEventListener('click', (e) => { if (e.target === $('person')) $('person').close(); });
})();
