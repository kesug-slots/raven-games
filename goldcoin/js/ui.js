import { data, currentTab, setCurrentTab } from './state.js';
import { UPGRADE_DEFS, ICON } from './config.js';
import { byId, DAY_MS, formatNumber } from './utils.js';
import { autoRate, costFor, energyMax, energyRegen, leagueFor, levelInfo, perTap, todayLevel } from './progression.js';
import { taskProgress } from './daily.js';

export function updateDailyProgress() {
  if (currentTab !== 'earn' || !data.dailyTrack) return;
  for (const task of data.dailyTrack.tasks) {
    const card = document.querySelector(`[data-task-card="${task.id}"]`);
    if (!card) continue;
    const progress = taskProgress(task);
    const done = progress >= task.target;
    const bar = card.querySelector('.task-progress i');
    const label = card.querySelector('.task-bottom span');
    const button = card.querySelector('.task-claim');
    if (bar) bar.style.width = `${Math.min(1, progress / task.target) * 100}%`;
    if (label) label.textContent = `${formatNumber(Math.min(progress, task.target))} / ${formatNumber(task.target)}`;
    if (button) {
      button.disabled = !done || Boolean(task.claimed);
      button.textContent = task.claimed ? 'Получено' : done ? 'Забрать' : 'В процессе';
    }
  }
}

export function renderDaily() {
  const daily = data.dailyTrack;
  byId('dailyRewardPreview').textContent = formatNumber(daily.loginReward);
  byId('dailySideText').textContent = daily.loginClaimed
    ? 'Подарок на сегодня уже получен. Новая награда появится завтра.'
    : 'Твой подарок уже сгенерирован. Забери его сегодня!';
  byId('dailyTitle').textContent = daily.loginClaimed ? 'Подарок получен' : 'Твой подарок готов';
  byId('dailyDescription').textContent = daily.loginClaimed
    ? 'Возвращайся завтра — игра подготовит новую награду.'
    : 'Награда создаётся автоматически каждый новый день.';
  byId('dailyClaimAmount').textContent = `+${formatNumber(daily.loginReward)}`;
  const claimButton = byId('claimDaily');
  claimButton.disabled = daily.loginClaimed;
  claimButton.textContent = daily.loginClaimed ? 'Уже получено' : 'Забрать подарок';
  byId('tasksDate').textContent = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

  byId('dailyTasks').innerHTML = daily.tasks.map((task) => {
    const progress = taskProgress(task);
    const ratio = Math.min(1, progress / task.target);
    const done = progress >= task.target;
    return `
      <article class="task-card ${task.claimed ? 'claimed' : ''}" data-task-card="${task.id}">
        <div class="task-icon ${task.icon}">${ICON(task.icon)}</div>
        <div class="task-main">
          <div class="task-title-row">
            <h3>${task.title}</h3>
            <span class="task-reward"><span class="coin-dot"></span>+${formatNumber(task.reward)}</span>
          </div>
          <p>${task.description}</p>
          <div class="task-progress"><i style="width:${ratio * 100}%"></i></div>
          <div class="task-bottom">
            <span>${formatNumber(Math.min(progress, task.target))} / ${formatNumber(task.target)}</span>
            <button class="task-claim" type="button" data-claim-task="${task.id}" ${!done || task.claimed ? 'disabled' : ''}>
              ${task.claimed ? 'Получено' : done ? 'Забрать' : 'В процессе'}
            </button>
          </div>
        </div>
      </article>`;
  }).join('');

  const claimed = daily.tasks.filter((task) => task.claimed).length;
  byId('earnDot').classList.toggle('visible', !daily.loginClaimed || claimed < daily.tasks.length);
}

export function renderMine() {
  const grid = byId('upgradeGrid');
  grid.innerHTML = UPGRADE_DEFS.map((definition) => {
    const level = data.upgradeLevels[definition.id] || 0;
    const cost = costFor(definition.id);
    const canAfford = data.points >= cost;
    return `
      <article class="upgrade-card">
        <div class="upgrade-card-top">
          <span class="upgrade-art ${definition.accent}">${ICON(definition.icon)}</span>
          <span class="upgrade-level">LVL <b>${formatNumber(level)}</b></span>
        </div>
        <h3>${definition.name}</h3>
        <p>${definition.desc}</p>
        <div class="upgrade-effect">${definition.effect(level)} <span>→</span> ${definition.effect(level + 1)}</div>
        <div class="upgrade-card-bottom">
          <div class="upgrade-price"><span class="coin-dot"></span><b>${formatNumber(cost)}</b></div>
          <button class="buy-button" type="button" data-buy="${definition.id}" ${canAfford ? '' : 'disabled'}>
            Улучшить <img class="ui-icon" src="icons/arrow.svg" alt="" aria-hidden="true">
          </button>
        </div>
      </article>`;
  }).join('');
  byId('mineBalance').textContent = formatNumber(data.points);
  byId('mineIncome').textContent = `${formatNumber(autoRate())}/с`;
  byId('totalUpgradeLevels').textContent = formatNumber(Object.values(data.upgradeLevels).reduce((sum, level) => sum + level, 0));
}

export function renderHomeSide() {
  const best = UPGRADE_DEFS
    .map((definition) => ({ ...definition, level: data.upgradeLevels[definition.id] || 0, cost: costFor(definition.id) }))
    .sort((a, b) => a.cost - b.cost)[0];
  byId('featuredUpgrade').innerHTML = `
    <div class="featured-upgrade">
      <span class="upgrade-art ${best.accent}">${ICON(best.icon)}</span>
      <div><b>${best.name}</b><small>Уровень ${formatNumber(best.level)} · ${formatNumber(best.cost)} монет</small></div>
    </div>
    <button class="featured-buy" type="button" data-buy="${best.id}" ${data.points >= best.cost ? '' : 'disabled'}>
      Купить за ${formatNumber(best.cost)}
    </button>`;
}

export function renderLeaderboard() {
  const bots = [
    ['Nova', 26000], ['Alex', 17900], ['Morgan', 12100], ['Pixel', 8400], ['Orbit', 5100]
  ].map(([name, base], index) => ({
    name,
    points: Math.max(0, Math.floor(base * (1 + Math.log10(todayLevel() + 1) * 0.5) + ((Date.now() / DAY_MS) % 1) * base * 0.08)),
    level: Math.max(1, Math.floor((index + 2) * 2 + todayLevel() * 0.08))
  }));
  bots.push({ name: data.profile.nickname || 'Игрок', points: data.totalEarned, level: todayLevel(), you: true });
  bots.sort((a, b) => b.points - a.points);
  byId('leaderboardList').innerHTML = bots.map((player, index) => `
    <div class="leader-row ${player.you ? 'you' : ''}">
      <span class="leader-place">${String(index + 1).padStart(2, '0')}</span>
      <span class="leader-avatar">${player.you ? '<img src="goldcoin/assets/hamster.webp" alt="">' : String(player.name[0]).toUpperCase()}</span>
      <span class="leader-name"><b>${player.name}</b><small>Уровень ${formatNumber(player.level)}</small></span>
      <strong>${formatNumber(player.points)}</strong>
    </div>`).join('');
}

export function updateUI() {
  const level = levelInfo();
  const totalUpgrades = Object.values(data.upgradeLevels).reduce((sum, value) => sum + value, 0);
  const boostActive = data.boost.until > Date.now();
  const cooldown = Math.max(0, data.boost.cooldownUntil - Date.now());

  byId('balance').textContent = formatNumber(data.points);
  byId('perTap').textContent = `+${formatNumber(perTap())}`;
  byId('perHour').textContent = formatNumber(autoRate() * 3600);
  byId('levelStat').textContent = formatNumber(level.level);
  byId('levelNumber').textContent = formatNumber(level.level);
  byId('leagueName').textContent = leagueFor(level.level).toUpperCase();
  byId('xpLabel').textContent = `${formatNumber(level.into)} / ${formatNumber(level.need)} XP`;
  byId('xpFill').style.width = `${level.progress * 100}%`;
  byId('xpRemaining').textContent = `${formatNumber(level.remain)} XP`;
  byId('levelHint').textContent = `До уровня ${formatNumber(level.level + 1)}`;
  byId('rankLevel').textContent = String(level.level).padStart(2, '0');
  byId('rankTitle').textContent = `${leagueFor(level.level)} League`;
  byId('rankSubtitle').textContent = `Уровень ${formatNumber(level.level)} · без максимума`;
  byId('lifetimeEarned').textContent = formatNumber(data.totalEarned);
  byId('lifetimeTaps').textContent = formatNumber(data.taps);
  byId('todayEarned').textContent = `Сегодня +${formatNumber(data.dayStats.earned)}`;
  byId('tapGain').textContent = formatNumber(perTap() * (boostActive ? 2 : 1));
  byId('energyText').textContent = `${formatNumber(data.energy)} / ${formatNumber(energyMax())}`;
  byId('energyFill').style.width = `${Math.min(1, data.energy / energyMax()) * 100}%`;
  byId('energyHint').textContent = `Восстановление: ${energyRegen().toFixed(1)} / сек`;
  byId('boostButton').classList.toggle('boost-active', boostActive);
  byId('boostButton').innerHTML = boostActive
    ? `${ICON('bolt')}<span>Активен</span>`
    : cooldown > 0
      ? `${ICON('star')}<span>${Math.ceil(cooldown / 1000)}с</span>`
      : `${ICON('star')}<span>Boost ×2</span>`;

  const nickname = data.profile.nickname || 'Игрок';
  byId('welcomeName').textContent = nickname;
  byId('avatarGo').textContent = (nickname || 'T')[0].toUpperCase();
  byId('mineBalance').textContent = formatNumber(data.points);
  byId('mineIncome').textContent = `${formatNumber(autoRate())}/с`;
  byId('totalUpgradeLevels').textContent = formatNumber(totalUpgrades);
  byId('profileNickname').textContent = nickname;
  byId('profileLeague').textContent = `${leagueFor(level.level)} League · Уровень ${formatNumber(level.level)}`;
  byId('profileEarned').textContent = formatNumber(data.totalEarned);
  byId('profileTaps').textContent = formatNumber(data.taps);
  byId('profileLevel').textContent = formatNumber(level.level);
  byId('profileUpgrades').textContent = formatNumber(totalUpgrades);
  byId('tapTarget').setAttribute('aria-label', `Нажми на хомяка и получи ${formatNumber(perTap())} монет`);

  document.querySelectorAll('[data-buy]').forEach((button) => {
    const definition = UPGRADE_DEFS.find((item) => item.id === button.dataset.buy);
    if (definition) button.disabled = data.points < costFor(definition.id);
  });
}

export function updateDailyClock() {
  const now = new Date();
  const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const seconds = Math.max(0, Math.floor((nextDay - now) / 1000));
  byId('dailyCountdown').textContent = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
    .map((value) => String(value).padStart(2, '0')).join(':');
}

export function go(tab) {
  const page = byId(`page-${tab}`);
  if (!page) return;
  setCurrentTab(tab);
  document.querySelectorAll('.page').forEach((item) => item.classList.toggle('active', item === page));
  document.querySelectorAll('.nav-item').forEach((button) => {
    const active = button.dataset.tab === tab;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });

  if (tab === 'mine') renderMine();
  if (tab === 'earn') renderDaily();
  if (tab === 'friends') renderLeaderboard();
  if (tab === 'profile') {
    updateUI();
    byId('nicknameInput').value = data.profile.nickname || '';
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}
