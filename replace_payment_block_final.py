from pathlib import Path
text = Path('script.js').read_text(encoding='utf-8')
marker = '  (function initialisePaymentModal() {'
start = text.find(marker)
if start == -1:
    raise SystemExit('marker not found')
end_marker = '  })();'
end = text.find(end_marker, start)
if end == -1:
    raise SystemExit('end marker not found')
end += len(end_marker)
replacement = """
  (function initialisePaymentModal() {
    var triggers = document.querySelectorAll('[data-payment-trigger]');
    var modalRoot = document.querySelector('[data-payment-modal]');
    if (!triggers.length || !modalRoot) {
      return;
    }

    var overlay = modalRoot.querySelector('[data-payment-overlay]');
    var dialog = modalRoot.querySelector('[data-payment-dialog]');
    var body = modalRoot.querySelector('[data-payment-body]');
    var titleEl = modalRoot.querySelector('[data-payment-title]');
    var introEl = modalRoot.querySelector('[data-payment-intro]');
    var closeBtn = modalRoot.querySelector('[data-payment-close]');
    var cta = modalRoot.querySelector('.payment-modal__primary');

    if (!dialog || !body || !titleEl || !introEl || !cta) {
      return;
    }

    var rubMethods = [
      { icon: 'С', label: 'СБП — Сбербанк', note: 'Оплата по номеру телефона через СБП.' },
      { icon: 'Т', label: 'Ссылка Тинькофф', note: 'Откройте ссылку из письма и завершите перевод.' },
      { icon: 'Р', label: 'Реквизиты ИП', note: 'Расчетный счет, банк и ИНН указаны в письме.' }
    ];

    var paymentContent = {
      rub: {
        title: 'Оплата в рублях',
        intro: 'Предоплата для российских ритритов принимается рублями на перечисление.',
        groups: [
          {
            heading: 'Рублевые переводы',
            description: 'СБП Сбер, ссылка Тинькофф и реквизиты ИП.',
            methods: rubMethods
          }
        ]
      },
      mixed: {
        title: 'Российские и долларовые способы',
        intro: 'Предоплата — рублями, остаток или доплата — в долларах через зарубежные банки.',
        groups: [
          {
            heading: 'Рублевые способы',
            description: 'СБП, Тинькофф и реквизиты ИП используются для предоплаты.',
            methods: rubMethods
          },
          {
            heading: 'Оплата в долларах',
            description: 'SWIFT и Wise / Revolut для международных переводов.',
            methods: [
              { icon: '$', label: 'SWIFT-перевод', note: 'Получатель, банк и назначение указаны в письме.' },
              { icon: 'W', label: 'Wise / Revolut', note: 'Переводите USD по реквизитам из письма.' }
            ]
          }
        ]
      }
    };

    var activeTrigger = null;
    var isOpen = false;

    function setButtonStates(expanded) {
      triggers.forEach(function (trigger) {
        trigger.setAttribute('aria-expanded', expanded && trigger === activeTrigger ? 'true' : 'false');
      });
    }

    function clearBody() {
      body.innerHTML = '';
    }

    function createMethodButton(method) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'payment-option';

      var icon = document.createElement('span');
      icon.className = 'payment-option__icon';
      icon.textContent = method.icon || '\u0007';
      button.appendChild(icon);

      var texts = document.createElement('span');
      texts.className = 'payment-option__texts';

      var label = document.createElement('span');
      label.className = 'payment-option__label';
      label.textContent = method.label;
      texts.appendChild(label);

      if (method.note) {
        var note = document.createElement('span');
        note.className = 'payment-option__note';
        note.textContent = method.note;
        texts.appendChild(note);
      }

      button.appendChild(texts);
      button.addEventListener('click', function () {
        closeModal();
      });
      return button;
    }

    function renderGroups(groups) {
      clearBody();
      groups.forEach(function (group) {
        var section = document.createElement('section');
        section.className = 'payment-group';

        var heading = document.createElement('h4');
        heading.textContent = group.heading;
        section.appendChild(heading);

        if (group.description) {
          var desc = document.createElement('p');
          desc.textContent = group.description;
          section.appendChild(desc);
        }

        var list = document.createElement('ul');
        list.className = 'payment-methods';
        var methods = Array.isArray(group.methods) ? group.methods : [];
        methods.forEach(function (method) {
          var item = document.createElement('li');
          item.appendChild(createMethodButton(method));
          list.appendChild(item);
        });
        section.appendChild(list);
        body.appendChild(section);
      });
    }

    function populateModal(data) {
      titleEl.textContent = data.title || 'Способы оплаты';
      introEl.textContent = data.intro || '';
      renderGroups(data.groups || []);
    }

    function openModal(trigger) {
      var type = determineType(trigger);
      var config = paymentContent[type] || paymentContent.rub;
      populateModal(config);
      activeTrigger = trigger || null;
      setButtonStates(true);
      modalRoot.removeAttribute('hidden');
      isOpen = true;
      lockBackground();
      focusFirstElement(dialog);
    }

    function closeModal() {
      if (!isOpen) {
        return;
      }
      isOpen = false;
      modalRoot.setAttribute('hidden', 'true');
      unlockBackground();
      setButtonStates(false);
      if (activeTrigger && typeof activeTrigger.focus === 'function') {
        activeTrigger.focus();
      }
      activeTrigger = null;
    }

    triggers.forEach(function (trigger) {
      trigger.setAttribute('aria-expanded', 'false');
      trigger.addEventListener('click', function () {
        openModal(trigger);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function (event) {
        event.preventDefault();
        closeModal();
      });
    }

    if (overlay) {
      overlay.addEventListener('click', function (event) {
        event.preventDefault();
        closeModal();
      });
    }

    cta.addEventListener('click', function () {
      closeModal();
    });

    document.addEventListener('keydown', function (event) {
      handleDialogKeydown(event, dialog, isOpen, closeModal);
    });
  })();
"""
new_text = text[:start] + replacement + text[end:]
Path('script.js').write_text(new_text, encoding='utf-8')
