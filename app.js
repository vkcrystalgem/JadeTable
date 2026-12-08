(function () {
  'use strict';

  const locale = window.MahjongLocale;
  const game = window.MahjongGameUI;
  const storageKey = 'jade-table-preferences';
  const languages = ['en', 'zh-Hant', 'zh-Hans'];
  const languageNames = ['English', '繁體中文', '简体中文'];
  const winds = ['east', 'south', 'west', 'north'];
  const styles = {
    jin: 'speed', wu: 'adaptive', mei: 'defense',
    lan: 'bold', bo: 'pungs', lin: 'flush'
  };
  const defaults = { lang: 'en', opponents: ['jin', 'wu', 'mei'], visibility: 'hidden', sound: true, minimumFan: 0 };
  const visibilityOptions = ['hidden', 'partial', 'full'];
  const supplemental = {
    endHandTitle: ['Deal a new hand?', '開始新一局？', '开始新一局？'],
    endHandDescription: ['The current hand will end without scoring.', '目前這局將結束，並且不計分。', '当前这局将结束，并且不计分。'],
    startGame: ['Start new game', '開始新遊戲', '开始新游戏'],
    chooseSeat: ['Choose a seat to assign', '選擇要分配的座位', '选择要分配的座位'],
    tableName: ['Mahjong table', '麻將牌桌', '麻将牌桌'],
    discardedTiles: ['Discards', '已打出的牌', '已打出的牌'],
    enableSound: ['Enable sound', '開啟音效', '开启音效'],
    selectLineup: ['Assign one opponent to each seat.', '為每個座位分配一位對手。', '为每个座位分配一位对手。']
  };

  const byId = (id) => document.getElementById(id);
  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  function readPreferences() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!saved) return { ...defaults };
      const validOpponents = Array.isArray(saved.opponents) && saved.opponents.length === 3 &&
        new Set(saved.opponents).size === 3 && saved.opponents.every((id) => Object.hasOwn(styles, id));
      return {
        lang: languages.includes(saved.lang) ? saved.lang : defaults.lang,
        opponents: validOpponents ? saved.opponents : defaults.opponents,
        visibility: visibilityOptions.includes(saved.visibility) ? saved.visibility : defaults.visibility,
        sound: typeof saved.sound === 'boolean' ? saved.sound : defaults.sound,
        minimumFan: saved.minimumFan === 1 ? 1 : defaults.minimumFan
      };
    } catch {
      return { ...defaults };
    }
  }

  const preferences = readPreferences();
  let lineupDraft = [];
  let activeSeat = 0;

  function t(key, values) {
    const extra = supplemental[key];
    return extra ? extra[languages.indexOf(preferences.lang)] : locale.translate(preferences.lang, key, values);
  }

  function savePreferences() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences));
    } catch {
      // Browser storage is optional. The table remains playable for this session.
    }
  }

  function profiles(ids = preferences.opponents) {
    return ids.map((id) => ({ id, style: styles[id] }));
  }

  function npc(id) {
    return locale[preferences.lang].npc[id];
  }

  function avatar(id) {
    return `<span class="avatar avatar-${id}" aria-hidden="true"></span>`;
  }

  function renderOpponents() {
    const board = game.getState();
    const dealer = board?.dealer ?? 0;
    const windSymbols = preferences.lang === 'zh-Hans' ? '东南西北' : '東南西北';
    byId('opponents-list').innerHTML = preferences.opponents.map((id, index) => {
      const wind = (index + 1 - dealer + 4) % 4;
      const person = npc(id);
      return `<div class="opponent-item">
        ${avatar(id)}
        <span class="opponent-copy"><strong>${escape(person.name)}</strong><small>${escape(person.style)}</small></span>
        <span class="opponent-wind" aria-label="${escape(t(winds[wind]))}" title="${escape(t(winds[wind]))}">${windSymbols[wind]}</span>
      </div>`;
    }).reverse().join('');
  }

  function renderWinningExamples(score) {
    const examples = window.MahjongWinningExamples;
    return score.examples.map(({ id, label, description }, index) => {
      const { groups, winning, fan } = examples[index];
      const hand = groups.map((group, groupIndex) => {
        const tiles = group.map((tile, tileIndex) => {
          const name = locale.tileLabel(preferences.lang, tile);
          const isWinningTile = winning?.group === groupIndex && winning.index === tileIndex;
          return window.MahjongTiles.render(tile, {
            label: isWinningTile ? `${name} (${score.winningTile})` : name,
            className: isWinningTile ? 'example-winning-tile' : ''
          });
        }).join('');
        return `<span class="example-group">${tiles}</span>`;
      }).join('');
      return `<article class="winning-example" id="rule-example-${id}" tabindex="-1">
        <header><h3>${escape(score.rows[index][0])}</h3><span class="example-fan">${fan} ${escape(t('fan'))}</span></header>
        <div class="example-hand" role="group" aria-label="${escape(label)}">${hand}</div>
        <p>${escape(description)}</p>
      </article>`;
    }).join('');
  }

  function renderRules() {
    const rules = locale[preferences.lang].rulesData;
    const score = rules.scoring;
    byId('rules-content').innerHTML = `<div class="rules-hero">
      <h1 tabindex="-1">${escape(rules.title)}</h1>
      <p>${escape(rules.intro)}</p>
      <nav class="rules-jumps" aria-label="${escape(rules.title)}">
        ${[...rules.sections, score, { id: 'examples', title: score.examplesTitle }].map(({ id, title }) =>
          `<a href="#rule-${id}" data-rule="${id}">${escape(title)}</a>`).join('')}
      </nav>
    </div>
    <div class="rules-layout">
      ${rules.sections.map((section) => `<section class="rules-card" id="rule-${section.id}" tabindex="-1">
        <h2>${escape(section.title)}</h2>
        ${section.paragraphs.map((paragraph) => `<p>${escape(paragraph)}</p>`).join('')}
      </section>`).join('')}
    </div>
    <section class="rules-card rules-scoring" id="rule-scoring" tabindex="-1">
      <h2>${escape(score.title)}</h2>
      <p>${escape(score.intro)}</p>
      <p class="scoring-rule" id="minimum-fan-rule">${escape(minimumFanRule())}</p>
      <div class="rules-table-wrap">
        <table class="rules-table">
          <thead><tr>${score.columns.map((column) => `<th scope="col">${escape(column)}</th>`).join('')}</tr></thead>
          <tbody>${score.rows.map(([name, condition, fan], index) => {
            const target = `example-${score.examples[index].id}`;
            return `<tr><th scope="row"><a href="#rule-${target}" data-rule="${target}">${escape(name)}</a></th><td>${escape(condition)}</td><td>${fan > 0 ? '+' : ''}${escape(fan)}</td></tr>`;
          }).join('')}</tbody>
        </table>
      </div>
      <div class="scoring-examples">
        <h3>${escape(score.exampleTitle)}</h3>
        <p>${escape(score.example)}</p><p>${escape(score.discardExample)}</p>
      </div>
    </section>
    <section class="rules-card rules-scoring" id="rule-examples" tabindex="-1">
      <h2>${escape(score.examplesTitle)}</h2>
      <p>${escape(score.examplesIntro)}</p>
      <div class="winning-examples">${renderWinningExamples(score)}</div>
    </section>`;
  }

  function soundLabel() {
    return t(preferences.sound ? 'muteSound' : 'enableSound');
  }

  function minimumFanRule() {
    return t(preferences.minimumFan === 1 ? 'minimumFanRequire' : 'minimumFanAllow');
  }

  function renderControls() {
    byId('lang-select').value = preferences.lang;
    const sound = byId('sound-switch');
    sound.setAttribute('aria-pressed', String(preferences.sound));
    sound.setAttribute('aria-label', soundLabel());
    sound.title = soundLabel();
    sound.classList.toggle('is-muted', !preferences.sound);
    const rule = byId('minimum-fan-rule');
    if (rule) rule.textContent = minimumFanRule();
    for (const button of byId('visibility-control').querySelectorAll('button[data-visibility]')) {
      const active = button.dataset.visibility === preferences.visibility;
      button.classList.toggle('is-selected', active);
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    }
  }

  function localizePage() {
    document.documentElement.lang = preferences.lang;
    document.title = `${t('brand')} · ${t('title')}`;
    for (const element of document.querySelectorAll('[data-t]')) {
      element.textContent = t(element.dataset.t);
    }
    for (const element of document.querySelectorAll('[data-t-title]')) {
      element.title = t(element.dataset.tTitle);
    }
    for (const element of document.querySelectorAll('[data-t-label], [data-t-aria]')) {
      element.setAttribute('aria-label', t(element.dataset.tLabel ?? element.dataset.tAria));
    }
    for (const [selector, key] of [
      ['.brand', 'brand'], ['.main-nav', 'navLabel'], ['#lang-select', 'language'],
      ['#settings-btn', 'settings'], ['#visibility-control', 'visibility'],
      ['.table-card', 'tableName'], ['#table-pool', 'discardedTiles']
    ]) {
      document.querySelector(selector)?.setAttribute('aria-label', t(key));
    }
    byId('settings-btn').title = t('settings');
    byId('randomize-btn').title = t('randomLineup');
    renderControls();
    renderOpponents();
    renderRules();
  }

  function isRulesRoute() {
    return location.hash === '#rules' || location.hash.startsWith('#rule-');
  }

  function renderRoute(focusPage = false) {
    const rules = isRulesRoute();
    byId('play-view').hidden = rules;
    byId('rules-view').hidden = !rules;
    for (const [button, selected] of [[byId('play-nav'), !rules], [byId('rules-nav'), rules]]) {
      button.classList.toggle('is-active', selected);
      button.classList.toggle('active', selected);
      if (selected) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }

    const ruleId = location.hash.startsWith('#rule-') ? location.hash.slice(1) : '';
    const section = ruleId && byId(ruleId);
    if (section) {
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: 'start' });
    } else if (focusPage) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      const heading = byId(rules ? 'rules-view' : 'play-view').querySelector('h1');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    }
  }

  function navigate(hash) {
    if (location.hash !== hash) history.pushState(null, '', hash);
    renderRoute(true);
  }

  function applySettings(patch) {
    const languageChanged = patch.lang && preferences.lang !== patch.lang;
    Object.assign(preferences, patch);
    savePreferences();
    game.configure(patch);
    if (languageChanged) localizePage();
    else renderControls();
    if (byId('settings-dialog').open) renderSettings();
  }

  function dialogHeader(title, headingId, description = '') {
    return `<div class="dialog-heading">
      <div>
        <h2 id="${headingId}">${escape(t(title))}</h2>
        ${description ? `<p>${escape(t(description))}</p>` : ''}
      </div>
      <button type="button" class="dialog-close icon-button" data-dialog-close aria-label="${escape(t('close'))}" title="${escape(t('close'))}">×</button>
    </div>`;
  }

  function openDialog(dialog, headingId) {
    dialog.setAttribute('aria-labelledby', headingId);
    if (!dialog.open) dialog.showModal();
  }

  function renderPicker() {
    const content = byId('picker-content');
    content.innerHTML = `${dialogHeader('chooseOpponents', 'picker-title', 'selectLineup')}
    <div class="picker-seats" role="group" aria-label="${escape(t('chooseSeat'))}">
      ${lineupDraft.map((id, index) => `<button type="button" class="picker-seat${index === activeSeat ? ' is-selected' : ''}"
      data-seat="${index}" aria-pressed="${index === activeSeat}">
      <small>${escape(t(winds[index + 1]))}</small><strong>${escape(npc(id).name)}</strong></button>`).join('')}
    </div>
    <div class="picker-grid" role="group" aria-label="${escape(t('opponents'))}">
      ${['mei', 'jin', 'wu', 'lan', 'bo', 'lin'].map((id) => {
        const person = npc(id);
        const seat = lineupDraft.indexOf(id);
        const selected = seat >= 0;
        return `<button type="button" class="picker-card${selected ? ' is-selected' : ''}${seat === activeSeat ? ' is-assigned' : ''}"
          data-pick="${id}" aria-pressed="${selected}">
          ${avatar(id)}
          <strong>${escape(person.name)}</strong><small>${escape(person.style)}</small>
          <p>${escape(person.description)}</p>
          <small class="picker-card-skill">${escape(person.skill)}</small>
          ${selected ? `<span class="picker-card-seat">${escape(t(winds[seat + 1]))}</span>` : ''}
        </button>`;
      }).join('')}
    </div>
    <div class="dialog-actions">
      <button type="button" class="button button-secondary" data-dialog-close>${escape(t('cancel'))}</button>
      <button type="button" class="button button-primary" data-apply-lineup>${escape(t('applyLineup'))}</button>
    </div>`;
  }

  function renderSettings() {
    const content = byId('settings-content');
    const previousFocus = document.activeElement?.dataset?.setting;
    const allowChickenHand = preferences.minimumFan === 0;
    content.innerHTML = `${dialogHeader('gameSettings', 'settings-title')}
      <label class="settings-row">
        <span><strong>${escape(t('language'))}</strong></span>
        <select id="settings-language" data-setting="language">${languages.map((language, index) =>
          `<option value="${language}"${language === preferences.lang ? ' selected' : ''}>${languageNames[index]}</option>`).join('')}</select>
      </label>
      <div class="settings-row">
        <span><strong>${escape(t('sound'))}</strong><small>${escape(t('soundDescription'))}</small></span>
        <button type="button" class="button button-secondary settings-toggle" data-setting="sound" role="switch"
          aria-label="${escape(t('sound'))}" aria-checked="${preferences.sound}">
          ${escape(t(preferences.sound ? 'on' : 'off'))}
        </button>
      </div>
      <div class="settings-row">
        <span><strong id="chicken-hand-label">${escape(t('allowChickenHand'))}</strong><small id="chicken-hand-description">${escape(t('allowChickenHandDescription'))}</small></span>
        <button type="button" class="button button-secondary settings-toggle" data-setting="minimum-fan" role="switch"
          aria-labelledby="chicken-hand-label" aria-describedby="chicken-hand-description" aria-checked="${allowChickenHand}">
          ${escape(t(allowChickenHand ? 'on' : 'off'))}
        </button>
      </div>
      <div class="settings-row">
        <span><strong>${escape(t('newGame'))}</strong><small>${escape(t('newGameDescription'))}</small></span>
        <button type="button" class="button button-secondary" data-setting="new-game">${escape(t('newGame'))}</button>
      </div>
      <div class="dialog-actions">
        <button type="button" class="button button-primary" data-dialog-close>${escape(t('close'))}</button>
      </div>`;
    if (previousFocus) content.querySelector(`[data-setting="${previousFocus}"]`)?.focus();
  }

  function confirmAction(title, description, actionLabel, action) {
    const dialog = document.createElement('dialog');
    dialog.className = 'dialog confirm-dialog';
    dialog.innerHTML = `<div class="dialog-panel">${dialogHeader(title, 'confirm-action-title', description)}
      <div class="dialog-actions">
        <button type="button" class="button button-secondary" data-dialog-close autofocus>${escape(t('cancel'))}</button>
        <button type="button" class="button button-primary" data-confirm-action>${escape(t(actionLabel))}</button>
      </div></div>`;
    dialog.addEventListener('click', (event) => {
      if (event.target.closest('[data-dialog-close]')) dialog.close();
      if (event.target.closest('[data-confirm-action]')) {
        dialog.close();
        action();
      }
    });
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    document.body.append(dialog);
    openDialog(dialog, 'confirm-action-title');
  }

  function startWithLineup(ids) {
    preferences.opponents = [...ids];
    savePreferences();
    game.newGame(profiles());
    renderOpponents();
    if (isRulesRoute()) navigate('#play');
  }

  function randomize() {
    const available = Object.keys(styles);
    for (let index = available.length - 1; index > 0; index--) {
      const position = Math.floor(Math.random() * (index + 1));
      [available[index], available[position]] = [available[position], available[index]];
    }
    const next = available.slice(0, 3);
    if (next.every((id, index) => id === preferences.opponents[index])) next[0] = available[3];
    startWithLineup(next);
  }

  function playNewHand() {
    if (isRulesRoute()) navigate('#play');
    const board = game.getState();
    const underway = board?.phase !== 'ended' && board?.players.some(
      (player) => player.discards.length || player.melds.length
    );
    if (underway) confirmAction('endHandTitle', 'endHandDescription', 'newHand', () => game.newHand());
    else game.newHand();
  }

  function handlePickerClick(event) {
    const dialog = byId('opponents-dialog');
    const changeSeat = event.target.closest('[data-seat]');
    const choose = event.target.closest('[data-pick]');
    if (event.target.closest('[data-dialog-close]')) dialog.close();
    if (changeSeat) {
      activeSeat = Number(changeSeat.dataset.seat);
      renderPicker();
      byId('picker-content').querySelector(`[data-seat="${activeSeat}"]`)?.focus();
    }
    if (choose) {
      const id = choose.dataset.pick;
      const previousSeat = lineupDraft.indexOf(id);
      if (previousSeat >= 0) lineupDraft[previousSeat] = lineupDraft[activeSeat];
      lineupDraft[activeSeat] = id;
      renderPicker();
      byId('picker-content').querySelector(`[data-pick="${id}"]`)?.focus();
    }
    if (event.target.closest('[data-apply-lineup]')) {
      dialog.close();
      startWithLineup(lineupDraft);
    }
  }

  function handleSettingsClick(event) {
    const dialog = byId('settings-dialog');
    if (event.target.closest('[data-dialog-close]')) dialog.close();
    if (event.target.closest('[data-setting="sound"]')) applySettings({ sound: !preferences.sound });
    if (event.target.closest('[data-setting="minimum-fan"]')) {
      applySettings({ minimumFan: preferences.minimumFan === 0 ? 1 : 0 });
    }
    if (event.target.closest('[data-setting="new-game"]')) {
      confirmAction('confirmNewGame', 'newGameDescription', 'startGame', () => {
        dialog.close();
        startWithLineup(preferences.opponents);
      });
    }
  }

  function start() {
    game.init({ ...preferences, opponents: profiles() });
    localizePage();
    renderRoute();
    let dealer = game.getState()?.dealer ?? 0;
    document.addEventListener('mahjong:state', () => {
      const nextDealer = game.getState()?.dealer ?? 0;
      if (nextDealer === dealer) return;
      dealer = nextDealer;
      renderOpponents();
    });
    for (const [id, path] of [['play-nav', '#play'], ['rules-nav', '#rules']]) {
      byId(id).addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(path);
      });
    }
    byId('rules-content').addEventListener('click', (event) => {
      const jump = event.target.closest('a[data-rule]');
      if (!jump || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(jump.getAttribute('href'));
    });
    for (const link of document.querySelectorAll('[data-open-rules], a[href="#rules"]:not(#rules-nav)')) {
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate('#rules');
      });
    }
    window.addEventListener('hashchange', () => renderRoute(true));
    byId('lang-select').addEventListener('change', (event) => {
      if (languages.includes(event.target.value)) applySettings({ lang: event.target.value });
    });
    byId('sound-switch').addEventListener('click', () => applySettings({ sound: !preferences.sound }));
    byId('visibility-control').addEventListener('click', (event) => {
      const mode = event.target.closest('button[data-visibility]')?.dataset.visibility;
      if (visibilityOptions.includes(mode)) applySettings({ visibility: mode });
    });
    byId('hint-btn').addEventListener('click', () => game.hint());
    byId('sort-btn').addEventListener('click', () => game.sort());
    byId('new-hand-btn').addEventListener('click', playNewHand);
    byId('randomize-btn').addEventListener('click', randomize);
    byId('change-btn').addEventListener('click', () => {
      lineupDraft = [...preferences.opponents];
      activeSeat = 0;
      renderPicker();
      openDialog(byId('opponents-dialog'), 'picker-title');
    });
    byId('picker-content').addEventListener('click', handlePickerClick);
    byId('settings-btn').addEventListener('click', () => {
      renderSettings();
      openDialog(byId('settings-dialog'), 'settings-title');
    });
    byId('settings-content').addEventListener('click', handleSettingsClick);
    byId('settings-content').addEventListener('change', (event) => {
      if (event.target.dataset.setting === 'language' && languages.includes(event.target.value)) {
        applySettings({ lang: event.target.value });
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
