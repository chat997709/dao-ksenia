'use strict';

function ensureSrc(img) {
  if (!img) return false;
  const hasSrc = !!img.getAttribute('src');
  if (hasSrc) return true;
  const ds = img.getAttribute('data-src');
  if (ds) {
    img.setAttribute('src', ds);
    return true;
  }
  return false;
}

function setActive(wrap, night) {
  if (!wrap) return;
  const d = wrap.querySelector('.bg_day');
  const n = wrap.querySelector('.bg_night');
  const clearAll = () => {
    if (d) d.classList.remove('active');
    if (n) n.classList.remove('active');
  };
  const activateDay = () => {
    if (!d) return;
    ensureSrc(d);
    d.classList.add('active');
    if (n) n.classList.remove('active');
  };

  if (night) {
    clearAll();
    if (!n || !ensureSrc(n)) {
      return;
    }

    const activateNight = () => {
      if (!n) return;
      if (n.naturalWidth > 0) {
        n.classList.add('active');
        if (d) d.classList.remove('active');
      }
    };

    if (n.complete) {
      activateNight();
    } else {
      n.addEventListener('load', activateNight, { once: true });
      n.addEventListener('error', clearAll, { once: true });
    }
  } else {
    activateDay();
  }
}

function applyThemeToBackgrounds() {
  const night = document.documentElement.getAttribute('data_theme') === 'dark';
  document.querySelectorAll('.bg_wrap').forEach(w => setActive(w, night));
}

document.addEventListener('DOMContentLoaded', applyThemeToBackgrounds);
const obs = new MutationObserver(applyThemeToBackgrounds);
obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data_theme'] });

document.addEventListener('DOMContentLoaded', function () {
  document.body.classList.add('onload_ready');

  // intro sequence start
  try {
    document.documentElement.classList.remove('no-js');
    document.documentElement.classList.add('intro-active');
    document.body.classList.add('is-visible');

    var seq = document.querySelectorAll('.reveal-onload');
    for (var i = 0; i < seq.length; i++){
      var n = i < 3 ? i + 1 : 3;
      seq[i].classList.add('seq-' + n);
    }

    var finish = function(){
      document.body.classList.add('onload_ready');
      document.documentElement.classList.add('intro-done');
      document.documentElement.classList.remove('intro-active');
      setTimeout(function(){
        var ov = document.getElementById('intro-overlay');
        if (ov && ov.parentNode){ ov.parentNode.removeChild(ov); }
      }, 950);
    };

    if (document.fonts && document.fonts.ready){
      document.fonts.ready.then(function(){ setTimeout(finish, 60); }).catch(finish);
    } else {
      setTimeout(finish, 60);
    }
  } catch(e) {}
  // intro sequence end

  var navToggle = document.querySelector('[data-nav-toggle]');
  var navList = document.getElementById('primary-nav');
  var prefersReducedMotion = false;

  if (window.matchMedia) {
    try {
      prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (error) {
      prefersReducedMotion = false;
    }
  }

  var closeNav = function () {};

  if (navToggle && navList) {
    closeNav = function () {
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.classList.remove('is-open');
      navList.classList.remove('is-open');
      document.body.classList.remove('nav-open');
    };

    navToggle.addEventListener('click', function () {
      var isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      var nextState = !isExpanded;
      navToggle.setAttribute('aria-expanded', nextState ? 'true' : 'false');
      navToggle.classList.toggle('is-open', nextState);
      navList.classList.toggle('is-open', nextState);
      document.body.classList.toggle('nav-open', nextState);
    });

    document.addEventListener('click', function (event) {
      if (!navList.classList.contains('is-open')) {
        return;
      }
      if (!navList.contains(event.target) && !navToggle.contains(event.target)) {
        closeNav();
      }
    });

    document.addEventListener('keydown', function (event) {
      if ((event.key === 'Escape' || event.key === 'Esc') && navList.classList.contains('is-open')) {
        closeNav();
        navToggle.focus();
      }
    });

    if (window.matchMedia) {
      try {
        var desktopMedia = window.matchMedia('(min-width: 960px)');
        var handleDesktop = function (event) {
          if (event.matches) {
            closeNav();
          }
        };

        if (desktopMedia.addEventListener) {
          desktopMedia.addEventListener('change', handleDesktop);
        } else if (desktopMedia.addListener) {
          desktopMedia.addListener(handleDesktop);
        }
      } catch (error) {
        /* ignore */
      }
    }
  }

  (function initialiseSmoothScroll() {
    var links = document.querySelectorAll('[data-scroll-link]');
    if (!links.length) {
      return;
    }

    links.forEach(function (link) {
      link.addEventListener('click', function (event) {
        var href = link.getAttribute('href');
        if (!href || href.charAt(0) !== '#') {
          return;
        }

        var target = document.querySelector(href);
        if (!target) {
          return;
        }

        event.preventDefault();

        if (navList && navList.classList.contains('is-open')) {
          closeNav();
        }

        var supportsSmooth = !prefersReducedMotion && 'scrollBehavior' in document.documentElement.style;
        target.scrollIntoView({
          behavior: supportsSmooth ? 'smooth' : 'auto',
          block: 'start'
        });
      });
    });
  })();

  (function initialiseObserver() {
    var observed = document.querySelectorAll('[data-observe]');
    if (!observed.length) {
      return;
    }

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      observed.forEach(function (element) {
        element.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    observed.forEach(function (element) {
      observer.observe(element);
    });
  })();

  (function initialiseExpandableCards() {
    var triggers = document.querySelectorAll('[data-expand-trigger]');
    if (!triggers.length) {
      return;
    }

    triggers.forEach(function (trigger) {
      var contentId = trigger.getAttribute('aria-controls');
      if (!contentId) {
        return;
      }

      var content = document.getElementById(contentId);
      if (!content) {
        return;
      }

      var label = trigger.querySelector('[data-toggle-label]');

      function clearPending() {
        var activeTimeout = content.getAttribute('data-expand-timeout');
        if (activeTimeout) {
          window.clearTimeout(Number(activeTimeout));
          content.removeAttribute('data-expand-timeout');
        }
      }

      function setLabel(text) {
        if (label) {
          label.textContent = text;
        }
      }

      function openContent() {
        clearPending();
        content.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        setLabel('Свернуть');
        content.style.maxHeight = content.scrollHeight + 'px';

        var timeoutId = window.setTimeout(function () {
          content.style.maxHeight = 'none';
          content.removeAttribute('data-expand-timeout');
        }, 460);

        content.setAttribute('data-expand-timeout', String(timeoutId));
      }

      function closeContent() {
        clearPending();
        var measuredHeight = content.scrollHeight;
        if (content.style.maxHeight === 'none') {
          content.style.maxHeight = measuredHeight + 'px';
          measuredHeight = content.scrollHeight;
        } else {
          content.style.maxHeight = measuredHeight + 'px';
        }

        window.requestAnimationFrame(function () {
          content.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
          setLabel('Подробнее');
          content.style.maxHeight = '0px';
        });
      }

      trigger.addEventListener('click', function () {
        var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        if (isExpanded) {
          closeContent();
        } else {
          openContent();
        }
      });
    });
  })();

  (function initialiseCopyButtons() {
    var buttons = document.querySelectorAll('[data-copy-btn]');
    if (!buttons.length) {
      return;
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        var value = button.getAttribute('data-copy-value');
        if (!value) {
          return;
        }

        var label = button.querySelector('[data-copy-label]');

        function setStatus(text) {
          if (label) {
            label.textContent = text;
          }
        }

        function handleSuccess() {
          setStatus('Скопировано');
          var existingTimeout = button.getAttribute('data-copy-timeout');
          if (existingTimeout) {
            window.clearTimeout(Number(existingTimeout));
          }
          var nextTimeout = window.setTimeout(function () {
            setStatus('Копировать');
            button.removeAttribute('data-copy-timeout');
          }, 1500);
          button.setAttribute('data-copy-timeout', String(nextTimeout));
        }

        function handleFailure() {
          setStatus('Не удалось');
          window.setTimeout(function () {
            setStatus('Копировать');
          }, 1500);
        }

        function fallbackCopy() {
          var textarea = document.createElement('textarea');
          textarea.value = value;
          textarea.setAttribute('readonly', '');
          textarea.style.position = 'absolute';
          textarea.style.left = '-9999px';
          document.body.appendChild(textarea);
          textarea.select();
          try {
            var successful = document.execCommand('copy');
            if (successful) {
              handleSuccess();
            } else {
              handleFailure();
            }
          } catch (error) {
            handleFailure();
          }
          document.body.removeChild(textarea);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(handleSuccess).catch(function () {
            fallbackCopy();
          });
        } else {
          fallbackCopy();
        }
      });
    });
  })();

  (function initialiseImageFallbacks() {
    var images = document.querySelectorAll('[data-managed-image]');
    if (!images.length) {
      return;
    }

    images.forEach(function (image) {
      function markMissing() {
        var frame = image.closest('[data-media-frame]');
        if (frame) {
          frame.classList.add('media-frame--missing');
        }
      }

      image.addEventListener('error', markMissing);

      if (image.complete && image.naturalWidth === 0) {
        markMissing();
      }
    });
  })();

});

window.addEventListener('load',function(){document.body.classList.add('loaded');});
