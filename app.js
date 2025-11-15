'use strict';

(function applyStoredTheme() {
  var STORAGE_KEY = 'dao-theme';
  var root = document.documentElement;

  function readTheme() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  var storedTheme = readTheme();
  var prefersDark = false;
  if (window.matchMedia) {
    try {
      prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (error) {
      prefersDark = false;
    }
  }

  var theme =
    storedTheme === 'dark' || storedTheme === 'light'
      ? storedTheme
      : prefersDark
        ? 'dark'
        : 'light';

  root.setAttribute('data-theme', theme);
})();

document.addEventListener('DOMContentLoaded', function () {
  var root = document.documentElement;
  var themeToggle = document.querySelector('[data-theme-toggle]');
  var navToggle = document.querySelector('[data-nav-toggle]');
  var navList = document.getElementById('primary-nav');
  var STORAGE_KEY = 'dao-theme';

  function safeSetTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      /* noop */
    }
  }

  function safeGetTheme() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (persist) {
      safeSetTheme(theme);
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }
  }

  (function initialiseThemeToggle() {
    if (!themeToggle) {
      return;
    }

    var stored = safeGetTheme();
    if (stored === 'dark' || stored === 'light') {
      applyTheme(stored, false);
    } else {
      applyTheme(root.getAttribute('data-theme') || 'light', false);
    }

    themeToggle.addEventListener('click', function () {
      var nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme, true);
    });

    if (window.matchMedia) {
      try {
        var mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.addEventListener('change', function (event) {
          var storedTheme = safeGetTheme();
          if (storedTheme !== 'dark' && storedTheme !== 'light') {
            applyTheme(event.matches ? 'dark' : 'light', false);
          }
        });
      } catch (error) {
        /* older browsers */
      }
    }
  })();

  (function initialiseNavigation() {
    if (!navToggle || !navList) {
      return;
    }

    function closeNav() {
      navToggle.setAttribute('aria-expanded', 'false');
      navList.classList.remove('is-open');
    }

    navToggle.addEventListener('click', function () {
      var isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
      navList.classList.toggle('is-open', !isExpanded);
    });

    document.addEventListener('click', function (event) {
      if (!navList.classList.contains('is-open')) {
        return;
      }
      if (
        !navList.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeNav();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024) {
        closeNav();
      }
    });
  })();

  (function initialiseSmoothScroll() {
    var links = document.querySelectorAll('[data-scroll-link]');
    if (!links.length) {
      return;
    }

    links.forEach(function (link) {
      link.addEventListener('click', function (event) {
        var targetId = link.getAttribute('href');
        if (!targetId || targetId.charAt(0) !== '#') {
          return;
        }
        var target = document.querySelector(targetId);
        if (!target) {
          return;
        }
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });

        if (navToggle && navList && navList.classList.contains('is-open')) {
          navToggle.setAttribute('aria-expanded', 'false');
          navList.classList.remove('is-open');
        }
      });
    });
  })();

  (function initialiseObserver() {
    var observed = document.querySelectorAll('[data-observe]');
    if (!observed.length) {
      return;
    }

    var prefersReducedMotion = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

    if (prefersReducedMotion) {
      observed.forEach(function (element) {
        element.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, currentObserver) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            currentObserver.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -10% 0px',
        threshold: 0.18
      }
    );

    observed.forEach(function (element) {
      observer.observe(element);
    });
  })();

  (function initialiseExpandables() {
    var triggers = document.querySelectorAll('[data-expand-trigger]');
    if (!triggers.length) {
      return;
    }

    function setExpandedState(trigger, expanded) {
      var contentId = trigger.getAttribute('aria-controls');
      if (!contentId) {
        return;
      }
      var content = document.getElementById(contentId);
      if (!content) {
        return;
      }

      var label = trigger.querySelector('[data-toggle-label]');

      if (expanded) {
        var fullHeight = content.scrollHeight;
        content.style.maxHeight = fullHeight + 'px';
        content.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        if (label) {
          label.textContent = 'Свернуть';
        }
        var expandTimeout = window.setTimeout(function () {
          content.style.maxHeight = 'none';
          content.removeAttribute('data-expand-timeout');
        }, 460);
        content.setAttribute('data-expand-timeout', String(expandTimeout));
      } else {
        var currentHeight = content.scrollHeight;
        content.style.maxHeight = currentHeight + 'px';
        content.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        if (label) {
          label.textContent = 'Подробнее';
        }
        window.requestAnimationFrame(function () {
          content.style.maxHeight = '0px';
        });
        var timeoutId = content.getAttribute('data-expand-timeout');
        if (timeoutId) {
          window.clearTimeout(Number(timeoutId));
          content.removeAttribute('data-expand-timeout');
        }
      }
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        setExpandedState(trigger, !isExpanded);
      });
    });
  })();

  (function initialiseCopyButton() {
    var copyButtons = document.querySelectorAll('[data-copy-btn]');
    if (!copyButtons.length) {
      return;
    }

    copyButtons.forEach(function (copyButton) {
      copyButton.addEventListener('click', function () {
        var value = copyButton.getAttribute('data-copy-value');
        if (!value) {
          return;
        }

        function setStatus(text) {
          var label = copyButton.querySelector('[data-copy-label]');
          if (label) {
            label.textContent = text;
          }
        }

        function handleSuccess() {
          setStatus('Скопировано');
          var storedTimeout = copyButton.getAttribute('data-copy-timeout');
          if (storedTimeout) {
            window.clearTimeout(Number(storedTimeout));
          }
          var newTimeout = window.setTimeout(function () {
            setStatus('Копировать');
            copyButton.removeAttribute('data-copy-timeout');
          }, 2200);
          copyButton.setAttribute('data-copy-timeout', String(newTimeout));
        }

        navigator.clipboard
          ? navigator.clipboard
              .writeText(value)
              .then(handleSuccess)
              .catch(function () {
                var textarea = document.createElement('textarea');
                textarea.value = value;
                textarea.setAttribute('readonly', '');
                textarea.style.position = 'absolute';
                textarea.style.left = '-9999px';
                document.body.appendChild(textarea);
                textarea.select();
                try {
                  document.execCommand('copy');
                  handleSuccess();
                } catch (error) {
                  setStatus('Не удалось');
                  window.setTimeout(function () {
                    setStatus('Копировать');
                  }, 2200);
                }
                document.body.removeChild(textarea);
              })
          : (function fallbackCopy() {
              var textarea = document.createElement('textarea');
              textarea.value = value;
              textarea.setAttribute('readonly', '');
              textarea.style.position = 'absolute';
              textarea.style.left = '-9999px';
              document.body.appendChild(textarea);
              textarea.select();
              try {
                document.execCommand('copy');
                handleSuccess();
              } catch (error) {
                setStatus('Не удалось');
                window.setTimeout(function () {
                  setStatus('Копировать');
                }, 2200);
              }
              document.body.removeChild(textarea);
            })();
      });
    });
  })();

  (function initialiseImageFallbacks() {
    var managedImages = document.querySelectorAll('[data-managed-image]');
    if (!managedImages.length) {
      return;
    }

    managedImages.forEach(function (image) {
      image.addEventListener('error', function () {
        var frame = image.closest('[data-media-frame]');
        if (frame) {
          frame.classList.add('media-frame--missing');
        }
      });
    });
  })();
});
