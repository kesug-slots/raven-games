/* GoldCoin Studio runtime bridge 3.3.1. Same-origin only; no remote config or player data is sent. */
(function (w, d) {
  'use strict';
  var KEY = 'goldcoin.studio.config.v1';
  var defaults = {
    ui: { accent:'#d8b66b', surface:'#171c25', raised:'#1d2430', text:'#f5f7fb', pageBackground:'#0e121a', radius:20, scale:100, density:1, customCss:'' },
    gameplay: { tapMultiplier:1, energyCost:4, regenMultiplier:1, energyCapacity:1, boostMultiplier:2 },
    animation: { tapScale:.985, tapDuration:110, motionSpeed:1 },
    branding: { welcomeEyebrow:'ТВОЯ МОНЕТНАЯ ИМПЕРИЯ', welcomeSubtitle:'Нажимай, развивайся и поднимайся по лигам.', tapLabel:'Получить' },
    assets: { hamsterDataUrl:'', use3D:false }, layoutRules: {}
  };
  var layoutSelectors = {
    mainContent: '.app-shell',
    welcome: '#page-home .welcome-row', stats: '#page-home .stat-cards',
    statTap: '#page-home .stat-card:nth-child(1)', statHour: '#page-home .stat-card:nth-child(2)', statLevel: '#page-home .stat-card:nth-child(3)',
    balance: '#page-home .balance-panel', level: '#page-home .level-panel', tapCard: '#page-home .tap-card',
    hamster: '#page-home .hamster-stage', tapButton: '#page-home .tap-button',
    sidePanel: '#page-home .home-side', rank: '#page-home .rank-card', energy: '#page-home .energy-panel',
    daily: '#page-home .daily-side', upgrade: '#page-home .upgrade-side', tip: '#page-home .tip-card',
    mineHeading: '#page-mine .page-heading', mineOverview: '#page-mine .mine-overview', upgradeGrid: '#page-mine .upgrade-grid',
    friendsHeading: '#page-friends .page-heading', leaderboard: '#page-friends .leaderboard-card', friendsNote: '#page-friends .friends-note',
    earnHeading: '#page-earn .page-heading', dailyClaim: '#page-earn .daily-claim-card', dailyTasks: '#page-earn .daily-task-list',
    newsHeading: '#page-news .page-heading', updatesFeed: '#page-news .updates-feed',
    profileHeading: '#page-profile .page-heading', profileGrid: '#page-profile .profile-grid', profileIdentityCard: '#page-profile .profile-card:first-child', profileStatsCard: '#page-profile .profile-card:nth-child(2)',
    profileActions: '#page-profile .profile-actions', profileStats: '#page-profile .profile-stats', profileSettings: '#page-profile .profile-settings', privacyLink: '#page-profile .privacy-profile-link',
    bottomNav: '.bottom-nav-bar'
  };
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function merge(a, b) { Object.keys(b || {}).forEach(function (k) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) a[k] = merge(a[k] || {}, b[k]); else a[k] = b[k]; }); return a; }
  function safeColor(value, fallback) { return /^#[0-9a-f]{6}$/i.test(value || '') ? value : fallback; }
  function safeNum(v, fallback, min, max) { var n = Number(v); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback; }
  var preset = w.GoldCoinStudioPreset || {};
  var cfg = merge(clone(defaults), preset);
  try { var local = JSON.parse(w.localStorage.getItem(KEY) || 'null'); if (local) cfg = merge(clone(defaults), local); } catch (e) { /* default config remains */ }
  w.GoldCoinStudioConfig = cfg;

  function cleanLayout(rule) {
    if (!rule || typeof rule !== 'object') return null;
    return {
      background: safeColor(rule.background, ''), color: safeColor(rule.color, ''),
      radius: safeNum(rule.radius, null, 0, 64), padding: safeNum(rule.padding, null, 0, 80),
      width: safeNum(rule.width, null, 30, 100), fontSize: safeNum(rule.fontSize, null, 8, 48),
      x: safeNum(rule.x, 0, -240, 240), y: safeNum(rule.y, 0, -240, 240), hidden: rule.hidden === true
    };
  }
  function applyOneLayout(key, rule) {
    var selector = layoutSelectors[key]; if (!selector) return;
    var el = d.querySelector(selector); if (!el) return;
    var clean = cleanLayout(rule);
    ['backgroundColor','color','borderRadius','padding','width','maxWidth','fontSize','translate','display'].forEach(function (prop) { el.style[prop] = ''; });
    if (!clean) return;
    if (clean.background) el.style.backgroundColor = clean.background;
    if (clean.color) el.style.color = clean.color;
    if (clean.radius !== null) el.style.borderRadius = clean.radius + 'px';
    if (clean.padding !== null) el.style.padding = clean.padding + 'px';
    if (clean.width !== null) { el.style.width = clean.width + '%'; el.style.maxWidth = clean.width + '%'; }
    if (clean.fontSize !== null) el.style.fontSize = clean.fontSize + 'px';
    el.style.translate = clean.x + 'px ' + clean.y + 'px';
    if (clean.hidden) el.style.display = 'none';
  }
  function applyAllLayouts() { Object.keys(layoutSelectors).forEach(function (key) { applyOneLayout(key, cfg.layoutRules && cfg.layoutRules[key]); }); }
  function isCustom(value, original) {
    return value !== undefined && String(value).toLowerCase() !== String(original).toLowerCase();
  }
  function apply() {
    var root = d.documentElement, ui = cfg.ui || {}, motion = cfg.animation || {};
    // These are the Studio's starting values, not a command to repaint the live game.
    // With no user customization, preserve GoldCoin's original gradients, season colours and brighter surfaces.
    var base = defaults.ui;
    var accent = safeColor(ui.accent, base.accent);
    var surface = safeColor(ui.surface, base.surface);
    var raised = safeColor(ui.raised, base.raised);
    var text = safeColor(ui.text, base.text);
    var pageBackground = safeColor(ui.pageBackground, base.pageBackground);
    var accentCustom = isCustom(accent, base.accent);
    var surfaceCustom = isCustom(surface, base.surface);
    var raisedCustom = isCustom(raised, base.raised);
    var textCustom = isCustom(text, base.text);
    var pageCustom = isCustom(pageBackground, base.pageBackground);
    var radiusCustom = Number(ui.radius) !== Number(base.radius);
    var scaleCustom = Number(ui.scale) !== Number(base.scale);
    var densityCustom = Number(ui.density) !== Number(base.density);

    // Clear only the properties controlled by Studio, so resetting a control restores the original CSS.
    ['--gc-gold','--gold','--season-accent','--gc-gold-soft','--gc-surface','--panel','--gc-surface-raised','--panel2','--text','--bg','--gc-radius-card','--gc-ui-scale','--gc-density-factor'].forEach(function (name) { root.style.removeProperty(name); });
    root.style.removeProperty('font-size');
    if (d.body) { d.body.style.removeProperty('background'); d.body.style.removeProperty('color'); }

    var themeRules = [];
    if (accentCustom) {
      root.style.setProperty('--gc-gold', accent); root.style.setProperty('--gold', accent); root.style.setProperty('--season-accent', accent); root.style.setProperty('--gc-gold-soft', accent + '22');
      themeRules.push('.tap-button,.claim-button,.primary-button{background:' + accent + '!important;border-color:' + accent + '!important;color:#17130a!important}.xp-track i,.energy-track i,.task-progress i{background:' + accent + '!important}');
    }
    if (surfaceCustom) {
      root.style.setProperty('--gc-surface', surface); root.style.setProperty('--panel', surface);
      themeRules.push('.stat-card,.balance-panel,.level-panel,.tap-card,.side-card,.profile-card,.daily-claim-card,.leaderboard-card{background:' + surface + '!important}');
    }
    if (raisedCustom) {
      root.style.setProperty('--gc-surface-raised', raised); root.style.setProperty('--panel2', raised);
      themeRules.push('.energy-panel,.daily-side,.upgrade-side,.rank-card{background:' + raised + '!important}');
    }
    if (textCustom) { root.style.setProperty('--text', text); if (d.body) d.body.style.color = text; }
    if (pageCustom) { root.style.setProperty('--bg', pageBackground); if (d.body) d.body.style.background = 'linear-gradient(180deg,' + pageBackground + ' 0%,' + pageBackground + ' 100%)'; }
    if (radiusCustom) { root.style.setProperty('--gc-radius-card', safeNum(ui.radius, base.radius, 8, 48) + 'px'); themeRules.push('.stat-card,.balance-panel,.level-panel,.tap-card,.side-card,.profile-card,.daily-claim-card,.leaderboard-card{border-radius:var(--gc-radius-card)!important}'); }
    if (scaleCustom) { root.style.setProperty('--gc-ui-scale', safeNum(ui.scale, base.scale, 85, 115) / 100); root.style.fontSize = (16 * safeNum(ui.scale, base.scale, 85, 115) / 100) + 'px'; }
    if (densityCustom) root.style.setProperty('--gc-density-factor', [.88, 1, 1.12][Math.round(safeNum(ui.density, base.density, 0, 2))]);
    var themeStyle = d.getElementById('gc-studio-theme-css');
    if (themeRules.length) { if (!themeStyle) { themeStyle = d.createElement('style'); themeStyle.id = 'gc-studio-theme-css'; d.head.appendChild(themeStyle); } themeStyle.textContent = themeRules.join('\n'); }
    else if (themeStyle) themeStyle.remove();
    root.style.setProperty('--gc-motion-duration', (safeNum(motion.tapDuration, 110, 60, 300) / safeNum(motion.motionSpeed, 1, .5, 2)) + 'ms');
    root.style.setProperty('--gc-tap-scale', safeNum(motion.tapScale, .985, .94, 1));
    var custom = String(ui.customCss || '').slice(0, 8000).replace(/<\/style/gi, '');
    var style = d.getElementById('gc-studio-custom-css');
    if (custom) { if (!style) { style = d.createElement('style'); style.id = 'gc-studio-custom-css'; d.head.appendChild(style); } style.textContent = custom; }
    else if (style) style.remove();
    var img = d.getElementById('hamster');
    if (img && cfg.assets && typeof cfg.assets.hamsterDataUrl === 'string' && cfg.assets.hamsterDataUrl.indexOf('data:image/') === 0) img.src = cfg.assets.hamsterDataUrl;
    var branding = cfg.branding || {};
    var eyebrow = d.querySelector('#page-home .welcome-row .eyebrow'); if (eyebrow && branding.welcomeEyebrow) eyebrow.textContent = branding.welcomeEyebrow;
    var subtitle = d.querySelector('#page-home .welcome-row p'); if (subtitle && branding.welcomeSubtitle) subtitle.textContent = branding.welcomeSubtitle;
    var tapButton = d.getElementById('tapButton'); if (tapButton && branding.tapLabel) { var b = tapButton.querySelector('b'); if (b) { var textNode = Array.prototype.find.call(tapButton.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); }); if (textNode) textNode.textContent = ' ' + branding.tapLabel + ' '; } }
    applyAllLayouts();
    if (cfg.assets && cfg.assets.use3D === true) {
      if (!d.getElementById('gc-hamster-3d-runtime')) { var module = d.createElement('script'); module.id = 'gc-hamster-3d-runtime'; module.type = 'module'; module.src = './goldcoin/src/studio/hamster-3d-runtime.js?v=3.3.1'; d.head.appendChild(module); }
      else if (w.GoldCoinHamster3DRuntime) w.GoldCoinHamster3DRuntime.enable();
    } else if (w.GoldCoinHamster3DRuntime) w.GoldCoinHamster3DRuntime.disable();
  }
  function setupPreviewMode() {
    if (w.parent === w || !new URLSearchParams(w.location.search).has('studioPreview')) return;
    var labelMap = { mainContent:'Весь экран', welcome:'Заголовок', stats:'Карточки статистики', statTap:'Статистика: доход за тап', statHour:'Статистика: доход в час', statLevel:'Статистика: уровень', balance:'Баланс', level:'Уровень', tapCard:'Карточка генератора', hamster:'Хомяк', tapButton:'Кнопка получения монет', sidePanel:'Боковая панель', rank:'Карточка лиги', energy:'Энергия', daily:'Ежедневная награда', upgrade:'Следующее улучшение', tip:'Подсказка', mineHeading:'Заголовок улучшений', mineOverview:'Обзор улучшений', upgradeGrid:'Сетка улучшений', friendsHeading:'Заголовок рейтинга', leaderboard:'Таблица лидеров', friendsNote:'Примечание рейтинга', earnHeading:'Заголовок заданий', dailyClaim:'Карточка ежедневной награды', dailyTasks:'Список заданий', newsHeading:'Заголовок новостей', updatesFeed:'Лента новостей', profileHeading:'Заголовок профиля', profileGrid:'Сетка профиля', profileIdentityCard:'Карточка личности', profileStatsCard:'Карточка статистики', profileActions:'Кнопки профиля', profileStats:'Статистика профиля', profileSettings:'Настройки профиля', privacyLink:'Ссылка политики', bottomNav:'Нижняя навигация' };
    function mark() { Object.keys(layoutSelectors).forEach(function (key) { var el = d.querySelector(layoutSelectors[key]); if (el) el.setAttribute('data-gc-studio-key', key); }); }
    function target(e) { var t = e.target; return t && t.closest ? t.closest('[data-gc-studio-key]') : null; }
    function report(el) {
      if (!el) return;
      var key = el.getAttribute('data-gc-studio-key'), cs = w.getComputedStyle(el);
      var parentRect = el.parentElement ? el.parentElement.getBoundingClientRect() : el.getBoundingClientRect(); var rect = el.getBoundingClientRect();
      w.parent.postMessage({ type:'gc-studio-selected', key:key, label:labelMap[key] || key, background:cs.backgroundColor, color:cs.color, radius:parseFloat(cs.borderTopLeftRadius)||0, padding:parseFloat(cs.paddingTop)||0, width:parentRect.width?Math.max(30,Math.min(100,Math.round(rect.width/parentRect.width*100))):100, fontSize:parseFloat(cs.fontSize)||14 }, w.location.origin);
    }
    var hover = d.createElement('style'); hover.textContent = '[data-gc-studio-key]{cursor:crosshair!important}[data-gc-studio-key]:hover{outline:2px solid #e8c777!important;outline-offset:2px!important}body.gc-studio-preview{user-select:none!important}'; d.head.appendChild(hover);
    mark();
    d.addEventListener('pointerover', function (e) { var el = target(e); if (el) el.dataset.gcStudioHover = '1'; }, true);
    var layoutDrag = null;
    d.addEventListener('pointerdown', function (e) { var navAction=e.target && e.target.closest ? e.target.closest('[data-nav-menu],[data-nav-home]') : null; if (navAction && !e.shiftKey) return; var el = target(e); if (!el) return; e.stopImmediatePropagation(); report(el); if (e.shiftKey) { e.preventDefault(); var key=el.getAttribute('data-gc-studio-key'), rule=cleanLayout(cfg.layoutRules && cfg.layoutRules[key]) || {x:0,y:0}; layoutDrag={key:key,startX:e.clientX,startY:e.clientY,baseX:rule.x||0,baseY:rule.y||0}; } }, true);
    d.addEventListener('pointermove', function (e) { if (!layoutDrag) return; w.parent.postMessage({type:'gc-studio-layout-drag',key:layoutDrag.key,x:Math.max(-180,Math.min(180,layoutDrag.baseX+e.clientX-layoutDrag.startX)),y:Math.max(-180,Math.min(180,layoutDrag.baseY+e.clientY-layoutDrag.startY))},w.location.origin); }, true);
    d.addEventListener('pointerup', function () { layoutDrag=null; }, true);
    d.addEventListener('pointercancel', function () { layoutDrag=null; }, true);
    d.addEventListener('click', function (e) { var navAction=e.target && e.target.closest ? e.target.closest('[data-nav-menu],[data-nav-home]') : null; if (navAction && !e.shiftKey) return; if (target(e)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    d.body.classList.add('gc-studio-preview');
    w.parent.postMessage({ type:'gc-studio-preview-ready' }, w.location.origin);
  }
  w.addEventListener('message', function (event) {
    if (event.origin !== w.location.origin || event.source !== w.parent || !event.data) return;
    if (event.data.type === 'gc-studio-config-update' && event.data.config) { cfg = merge(clone(defaults), event.data.config); w.GoldCoinStudioConfig = cfg; apply(); }
    if (event.data.type === 'gc-studio-apply-layout' && layoutSelectors[event.data.key]) applyOneLayout(event.data.key, event.data.rule);
  });
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { apply(); setupPreviewMode(); }, { once: true });
  else { apply(); setupPreviewMode(); }
  w.GoldCoinStudioBridge = { getConfig:function () { return cfg; }, reload:function () { try { var local = JSON.parse(w.localStorage.getItem(KEY) || 'null'); if (local) cfg = merge(clone(defaults), local); } catch (e) {} w.GoldCoinStudioConfig = cfg; apply(); } };
})(window, document);
