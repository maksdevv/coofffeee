(function () {
  'use strict';

  const U = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

  // Резервні справжні фото кави: підставляються, якщо основне не завантажилось
  const BACKUP = [
    U('1495474472287-4d71bcdd2085', 900),
    U('1509042239860-f550ce710b93', 900),
    U('1447933601403-0c6688de566e', 900)
  ];

  const drinks = [
    { n: 'Еспресо', d: 'Концентрований шот із щільною кремою та глибоким шоколадним післясмаком.', p: 65, id: '1510707577719-ae7c14805e3a' },
    { n: 'Американо', d: 'Чистий смак еспресо, розведений гарячою водою. Легкий і ароматний.', p: 70, id: '1447933601403-0c6688de566e' },
    { n: 'Капучино', d: 'Рівні частини еспресо, молока та шовковистої пінки.', p: 90, id: '1572442388796-11668a67e53d' },
    { n: 'Лате', d: "М'який молочний напій із ніжною текстурою та візерунком на пінці.", p: 95, id: '1561882468-9110e03e0f78' },
    { n: 'Флет-вайт', d: 'Подвійний еспресо та оксамитове молоко. Насиченіший за лате.', p: 100, id: '1485808191679-5f86510681a2' },
    { n: 'Раф', d: 'Вершковий напій з ванільним цукром, який ми збиваємо з еспресо.', p: 110, id: '1514432324607-a09d9b4aefdd' },
    { n: 'Айс-лате', d: 'Холодне молоко, лід і подвійний еспресо. Освіжає в спеку.', p: 105, id: '1517701604599-bb29b565090c' },
    { n: 'Матча-лате', d: 'Церемоніальна матча, збита з молоком. Трав’янистий, м’який смак.', p: 115, id: '1515823064-d6e0c04616a7' }
  ];

  const gallery = [
    { id: '1495474472287-4d71bcdd2085', a: 'Чашка кави на блюдці' },
    { id: '1509042239860-f550ce710b93', a: 'Кава з пінкою на столі' },
    { id: '1442512595331-e89e73853f31', a: 'Інтер’єр кав’ярні' },
    { id: '1541167760496-1628856ab772', a: 'Приготування кави' },
    { id: '1521017432531-fbd92d768814', a: 'Затишний зал кав’ярні' },
    { id: '1447933601403-0c6688de566e', a: 'Кавові зерна та чашка' }
  ];

  // Обробка помилок завантаження зображень
  function attachFallback(img) {
    let tries = 0;
    img.addEventListener('error', function onErr() {
      if (tries < BACKUP.length) {
        img.src = BACKUP[tries++];
      } else {
        img.removeEventListener('error', onErr);
        const box = img.closest('.card, .g-item');
        if (box) box.remove();
      }
    });
  }

  // Меню
  const menuGrid = document.getElementById('menuGrid');
  drinks.forEach(({ n, d, p, id }) => {
    const card = document.createElement('article');
    card.className = 'card reveal';
    card.innerHTML = `
      <div class="card-img"><img src="${U(id, 600)}" alt="${n}" loading="lazy"></div>
      <div class="card-body">
        <div class="card-top"><h3>${n}</h3><span class="price">${p} грн</span></div>
        <p>${d}</p>
      </div>`;
    attachFallback(card.querySelector('img'));
    menuGrid.appendChild(card);
  });

  // Галерея
  const galleryGrid = document.getElementById('galleryGrid');
  gallery.forEach(({ id, a }) => {
    const b = document.createElement('button');
    b.className = 'g-item reveal';
    b.type = 'button';
    b.setAttribute('aria-label', 'Збільшити: ' + a);
    b.innerHTML = `<img src="${U(id, 800)}" alt="${a}" loading="lazy">`;
    attachFallback(b.querySelector('img'));
    galleryGrid.appendChild(b);
  });

  // Резервні фото для статичних зображень
  document.querySelectorAll('img[data-fb]').forEach(attachFallback);

  // Lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  function closeLb() { lb.hidden = true; lbImg.src = ''; document.body.style.overflow = ''; }
  galleryGrid.addEventListener('click', e => {
    const item = e.target.closest('.g-item');
    if (!item) return;
    const img = item.querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  });
  lb.addEventListener('click', e => { if (e.target !== lbImg) closeLb(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  // Мобільна навігація
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  function setNav(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
  }
  burger.addEventListener('click', () => setNav(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setNav(false)));

  // Прокрутка: шапка та кнопка «Нагору»
  const header = document.getElementById('header');
  const toTop = document.getElementById('toTop');
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 40);
    toTop.classList.toggle('show', window.scrollY > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Поява елементів
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add('in'));
  }

  // Форма (відправка не імітується: дані нікуди не передаються)
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  const rules = {
    name: v => v.trim().length >= 2 ? '' : 'Вкажіть ім’я (щонайменше 2 символи).',
    phone: v => /^\+?[\d\s()-]{10,18}$/.test(v.trim()) ? '' : 'Вкажіть коректний номер телефону, наприклад +380 00 000 00 00.',
    message: v => v.trim().length >= 10 ? '' : 'Напишіть повідомлення (щонайменше 10 символів).'
  };
  function check(field) {
    const input = form.elements[field];
    const msg = rules[field](input.value);
    document.getElementById(field + 'Err').textContent = msg;
    input.classList.toggle('invalid', !!msg);
    return !msg;
  }
  Object.keys(rules).forEach(f => form.elements[f].addEventListener('input', () => check(f)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    status.textContent = '';
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) { form.querySelector('.invalid').focus(); return; }
    form.reset();
    status.textContent = 'Дякуємо! Це демонстраційна форма, тому повідомлення нікуди не надіслано.';
  });
})();
