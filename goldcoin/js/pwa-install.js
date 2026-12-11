(() => {
  'use strict';
  let installPrompt = null;
  const button = () => document.getElementById('gcInstallApp');
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  function updateButton() {
    const el = button(); if (!el) return;
    if (isStandalone()) {
      el.classList.add('is-installed');
      el.innerHTML = '<span aria-hidden="true">✓</span> Игра установлена';
      el.disabled = true;
      el.setAttribute('aria-label', 'GoldCoin уже установлена');
    } else {
      el.classList.remove('is-installed'); el.disabled = false;
      el.innerHTML = '<img class="ui-icon" src="goldcoin/icons/download.svg" alt="" aria-hidden="true"> Установить игру';
    }
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); installPrompt = event; updateButton();
  });
  window.addEventListener('appinstalled', () => { installPrompt = null; updateButton(); });
  document.addEventListener('DOMContentLoaded', () => {
    updateButton();
    const el = button(); if (!el) return;
    el.addEventListener('click', async () => {
      if (isStandalone()) { updateButton(); return; }
      if (installPrompt) {
        const promptEvent = installPrompt; installPrompt = null;
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === 'accepted') updateButton();
        return;
      }
      const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const message = location.protocol !== 'https:' && location.hostname !== 'localhost'
        ? 'Установка доступна после публикации игры на HTTPS.'
        : ios
          ? 'Чтобы установить GoldCoin на iPhone/iPad: нажми «Поделиться» в Safari, затем «На экран Домой».'
          : 'Если браузер поддерживает установку, открой меню браузера и выбери «Установить GoldCoin» или «Добавить на главный экран». Если такого пункта нет, браузер пока не предлагает установку.';
      window.alert(message);
    });
  });
  if (document.readyState !== 'loading') updateButton();
})();
