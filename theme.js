(() => {
  const STORAGE_KEY = 'app_theme';
  const root = document.documentElement;
  const toggles = Array.from(document.querySelectorAll('[data_theme_toggle]'));
  const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  let userChoice = null;

  const systemTheme = () => (mediaQuery && mediaQuery.matches ? 'dark' : 'light');

  const applyTheme = (theme, persist) => {
    const resolved = theme === 'dark' ? 'dark' : theme === 'light' ? 'light' : systemTheme();
    root.setAttribute('data_theme', resolved);
    root.setAttribute('data-theme', resolved);
    root.classList.toggle('theme-night', resolved === 'dark');
    root.classList.toggle('theme-day', resolved !== 'dark');

    toggles.forEach(btn => {
      const message = resolved === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему';
      btn.setAttribute('aria-label', message);
      btn.setAttribute('aria-pressed', resolved === 'dark' ? 'true' : 'false');
    });

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, resolved);
        userChoice = resolved;
      } catch (_) {
        /* ignore */
      }
    }
  };

  const storedTheme = (() => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (_) {
      return null;
    }
  })();

  if (storedTheme === 'light' || storedTheme === 'dark') {
    userChoice = storedTheme;
    applyTheme(storedTheme, false);
  } else {
    applyTheme(systemTheme(), false);
  }

  toggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const nextTheme = (root.getAttribute('data_theme') || systemTheme()) === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme, true);
    });
  });

  if (mediaQuery && mediaQuery.addEventListener) {
    mediaQuery.addEventListener('change', event => {
      if (userChoice === null) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    });
  } else if (mediaQuery && mediaQuery.addListener) {
    mediaQuery.addListener(event => {
      if (userChoice === null) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    });
  }
})();
