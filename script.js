(() => {
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('#mobile-menu');
  const year = document.querySelector('#year');

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const closeMenu = () => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Открыть меню');
    mobileMenu.hidden = true;
    document.body.classList.remove('menu-open');
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
        return;
      }
      menuToggle.setAttribute('aria-expanded', 'true');
      menuToggle.setAttribute('aria-label', 'Закрыть меню');
      mobileMenu.hidden = false;
      document.body.classList.add('menu-open');
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  const revealItems = document.querySelectorAll('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach((item) => observer.observe(item));
  }

  const form = document.querySelector('#lead-form');
  if (!form) return;

  const fields = {
    name: form.querySelector('#lead-name'),
    contact: form.querySelector('#lead-contact'),
    message: form.querySelector('#lead-message'),
    agree: form.querySelector('#lead-agree'),
  };
  const status = form.querySelector('#form-status');
  const mailButton = form.querySelector('#send-mail');

  const messages = {
    name: 'Пожалуйста, укажите имя.',
    contact: 'Оставьте телефон, почту или Telegram - куда вам ответить.',
    message: 'Коротко опишите задачу: какой сайт нужен и для какого бизнеса.',
    agree: 'Нужно согласие на обработку персональных данных.',
  };

  const setError = (key, text) => {
    const field = fields[key];
    const error = form.querySelector(`[data-error-for="${key}"]`);
    if (!field || !error) return;
    if (field.type !== 'checkbox') {
      field.setAttribute('aria-invalid', text ? 'true' : 'false');
    }
    error.textContent = text || '';
  };

  const validate = () => {
    let firstInvalid = null;
    const checks = [
      ['name', fields.name.value.trim().length > 1],
      ['contact', fields.contact.value.trim().length > 2],
      ['message', fields.message.value.trim().length > 4],
      ['agree', fields.agree.checked],
    ];

    checks.forEach(([key, valid]) => {
      const text = valid ? '' : messages[key];
      setError(key, text);
      if (!valid && !firstInvalid) firstInvalid = fields[key];
    });

    if (firstInvalid) {
      firstInvalid.focus();
      if (status) status.textContent = 'Проверьте выделенные поля.';
      return false;
    }

    if (status) status.textContent = '';
    return true;
  };

  const buildMessage = () => {
    const name = fields.name.value.trim();
    const contact = fields.contact.value.trim();
    const message = fields.message.value.trim();
    return [
      'Здравствуйте, Любовь!',
      '',
      `Меня зовут ${name}.`,
      `Контакт: ${contact}`,
      '',
      'Задача:',
      message,
      '',
      'Отправлено с сайта aliks0322.ru',
    ].join('\n');
  };

  Object.entries(fields).forEach(([key, field]) => {
    if (!field) return;
    const eventName = field.type === 'checkbox' ? 'change' : 'input';
    field.addEventListener(eventName, () => {
      if (field.type === 'checkbox') {
        setError(key, field.checked ? '' : '');
      } else {
        setError(key, '');
      }
      if (status) status.textContent = '';
    });
  });

  if (mailButton) {
    mailButton.addEventListener('click', () => {
      if (!validate()) return;
      const subject = encodeURIComponent('Заявка на сайт с aliks0322.ru');
      const body = encodeURIComponent(buildMessage());
      window.location.href = `mailto:aliks0322@yandex.ru?subject=${subject}&body=${body}`;
      if (status) {
        status.textContent = 'Открываю почтовую программу. Если ничего не произошло - напишите на aliks0322@yandex.ru.';
      }
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validate()) return;

    const text = encodeURIComponent(buildMessage());
    const telegramUrl = `https://t.me/Aliks70?text=${text}`;
    const opened = window.open(telegramUrl, '_blank', 'noopener,noreferrer');

    if (status) {
      status.textContent = opened
        ? 'Открываю Telegram - отправьте сообщение в чат.'
        : 'Не удалось открыть Telegram. Напишите на aliks0322@yandex.ru или в @Aliks70.';
    }
  });
})();
