(function (scope) {
  'use strict';

  const seatNames = ['east', 'south', 'west', 'north'];
  const seatPositions = ['bottom', 'right', 'top', 'left'];
  const actionKeys = ['win', 'kong', 'pung', 'chow', 'pass'];
  const controls = { lang: 'en', visibility: 'hidden', sound: true, opponents: [], minimumFan: 0 };
  const byId = (id) => document.getElementById(id);
  let state;
  let turnTimer;
  let selectedIndex = null;
  let recommendation = null;
  let actionChoice = null;
  let sortedDraw = false;
  let soundContext;

  const t = (key, values) => scope.MahjongLocale.translate(controls.lang, key, values);
  const tileName = (tile) => scope.MahjongLocale.tileLabel(controls.lang, tile);
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (letter) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[letter]));
  const html = (id, value) => {
    const node = byId(id);
    if (node) node.innerHTML = value;
  };
  const text = (id, value) => {
    const node = byId(id);
    if (node) node.textContent = value;
  };
  const localeNpc = (seat) => {
    const profile = state.players[seat].profile;
    return scope.MahjongLocale[controls.lang]?.npc?.[profile?.id] ?? {};
  };
  const windName = (seat) => t(seatNames[scope.Mahjong.seatWind(state, seat) - 27]);
  const playerName = (seat) => {
    if (!Number.isInteger(seat)) return '';
    return seat === 0 ? t('you') : localeNpc(seat).name ?? windName(seat);
  };
  const tile = (id, options = {}) => scope.MahjongTiles.render(id, {
    label: options.back ? t('tileBack') : tileName(id), ...options
  });
  const signed = (number) => number > 0 ? `+${number}` : number < 0 ? `−${Math.abs(number)}` : '0';
  const onHumanTurn = () => state.phase === 'turn' && state.turn === 0;
  const hasHumanClaim = () => state.phase === 'claim' && state.pending.options.length > 0;

  function meldTiles(melds, conceal = false) {
    return melds.map((meld) => {
      const isConcealedKong = meld.type === 'kong' && meld.variant === 'concealed';
      return `<span class="meld" aria-label="${escapeHtml(t(meld.type))}">${meld.tiles.map((id, index) =>
        tile(id, { back: conceal && isConcealedKong && (index === 0 || index === 3) })
      ).join('')}</span>`;
    }).join('');
  }

  function shownOpponentTiles(hand) {
    if (controls.visibility === 'full') return hand.map((id) => tile(id)).join('');
    const revealed = new Set();
    if (controls.visibility === 'partial' && hand.length) {
      const count = Math.min(5, hand.length);
      for (let index = 0; index < count; index++) {
        revealed.add(Math.round(index * (hand.length - 1) / Math.max(1, count - 1)));
      }
    }
    return hand.map((id, index) => tile(id, { back: !revealed.has(index) })).join('');
  }

  function renderSeat(seat) {
    const player = state.players[seat];
    const npc = localeNpc(seat);
    const profileId = player.profile?.id ?? 'guest';
    const active = state.phase !== 'ended' && state.turn === seat;
    const score = player.score === 0 ? '' : `<span class="seat-score">${escapeHtml(signed(player.score))}</span>`;
    const melds = meldTiles(player.melds, controls.visibility !== 'full');
    html(`seat-${seatPositions[seat]}`, `<div class="seat-identity${active ? ' active' : ''}">
      <span class="avatar avatar-${escapeHtml(profileId)}" aria-hidden="true"></span>
      <span class="seat-copy"><strong>${escapeHtml(playerName(seat))}</strong>
        <small>${escapeHtml(windName(seat))}${npc.style ? ` · ${escapeHtml(npc.style)}` : ''}</small></span>${score}
      </div><div class="opponent-rack">${shownOpponentTiles(player.hand)}</div>${melds ? `<div class="seat-melds">${melds}</div>` : ''}`);
  }

  function renderRiver() {
    const recent = state.log.at(-1)?.key === 'discard' ? state.lastDiscard : null;
    html('table-pool', state.players.map((player, seat) => {
      const discards = player.discards.map((id, index) => tile(id, {
        className: recent?.from === seat && recent?.tile === id && index === player.discards.length - 1 ? 'recent' : ''
      })).join('');
      return `<div class="river river-${seatPositions[seat]}" aria-label="${escapeHtml(playerName(seat))}">${discards}</div>`;
    }).join(''));
    const node = byId('last-tile');
    if (node) {
      node.hidden = !state.lastDiscard;
      html('last-tile', state.lastDiscard ? `${tile(state.lastDiscard.tile)}<span>${escapeHtml(t('lastDiscard'))}</span>` : '');
    }
  }

  function renderHand(restoreFocus) {
    const player = state.players[0];
    const active = onHumanTurn();
    const drawnIndex = active && state.drawn !== null ? player.hand.length - 1 : -1;
    const focusIndex = restoreFocus ? document.activeElement?.closest('#hand-tiles [data-index]')?.dataset.index : null;
    const displayHand = player.hand.map((id, index) => ({ id, index }));
    if (sortedDraw) displayHand.sort((left, right) => left.id - right.id || left.index - right.index);
    html('hand-tiles', displayHand.map(({ id, index }) => {
      const selected = index === selectedIndex;
      const hinted = recommendation?.type === 'discard' && recommendation.index === index;
      const classes = ['hand-tile', selected && 'selected', hinted && 'hinted', index === drawnIndex && !sortedDraw && 'drawn'].filter(Boolean).join(' ');
      return `<button class="${classes}" type="button" data-index="${index}" aria-label="${escapeHtml(tileName(id))}" aria-pressed="${selected}"${active ? '' : ' disabled'}>${tile(id, { label: '' })}</button>`;
    }).join(''));
    if (focusIndex !== null && focusIndex !== undefined) {
      byId('hand-tiles')?.querySelector(`[data-index="${focusIndex}"]`)?.focus({ preventScroll: true });
    }
    html('your-melds', meldTiles(player.melds));
    html('your-details', `<span class="you-icon" aria-hidden="true">${escapeHtml(['東', '南', '西', '北'][scope.Mahjong.seatWind(state, 0) - 27])}</span>
      <span class="your-copy"><strong>${escapeHtml(t('you'))}</strong> <small>${escapeHtml(windName(0))}${player.score ? ` · ${escapeHtml(t('scorePoints', { points: signed(player.score) }))}` : ''}</small></span>`);
  }

  function statusLine() {
    if (state.phase === 'ended') {
      const title = state.result.type === 'draw' ? t('drawEnd')
        : state.result.winner === 0 ? t('youWin') : t('opponentWins', { player: playerName(state.result.winner) });
      return [title, '', 'finished'];
    }
    if (hasHumanClaim()) {
      const { from, tile: claimedTile } = state.pending;
      const claim = recommendation ? t('hintClaim', { claim: t(recommendation.type) }) : '';
      return [t('claimPrompt', { player: playerName(from), tile: tileName(claimedTile) }), claim, 'active'];
    }
    if (onHumanTurn()) {
      let subtitle = selectedIndex === null ? t('selectDiscard') : t('hintSelected');
      if (recommendation?.type === 'win') subtitle = t('hintWin');
      if (recommendation?.type === 'discard') {
        const waits = recommendation.shanten === 0 ? recommendation.improving.map(({ tile, selfDrawOnly }) => {
          const name = tileName(tile);
          return selfDrawOnly ? t('hintWaitSelfDrawOnly', { tile: name }) : name;
        }) : [];
        subtitle = t('hintText', { tile: tileName(recommendation.tile) });
        if (waits.length) subtitle += ` ${t('hintWaits', { tiles: waits.join(' · ') })}`;
      }
      return [t('yourTurn'), subtitle, 'active'];
    }
    const title = state.phase === 'claim' ? t('waitingTurn') : t('thinking', { player: playerName(state.turn) });
    return [title, '', 'waiting'];
  }

  function renderStatus() {
    const [title, subtitle, mode] = statusLine();
    const node = byId('table-status');
    if (node) node.dataset.mode = mode;
    html('table-status', `<span class="status-dot" aria-hidden="true"></span><span><strong>${escapeHtml(title)}</strong>${
      subtitle ? ` <small class="status-copy">${escapeHtml(subtitle)}</small>` : ''
    }</span>`);
  }

  function actionButton(label, action, primary = false, disabled = false, extra = '') {
    return `<button class="button ${primary ? 'button-primary' : 'button-secondary'}${extra}" type="button" data-board-action="${escapeHtml(action)}"${disabled ? ' disabled' : ''}>${escapeHtml(label)}</button>`;
  }

  function renderActions() {
    if (state.phase === 'ended') {
      html('game-actions', actionButton(t('viewResult'), 'result') + actionButton(t('nextHand'), 'next', true));
      return;
    }
    const actions = scope.Mahjong.getActions(state);
    if (actionChoice !== null) {
      const markup = actions.map((action, index) => {
        if (action.type !== actionChoice) return '';
        const labels = action.tiles.map(tileName).join(' · ');
        return `<button class="button button-secondary action-choice" type="button" data-board-action="${index}" aria-label="${escapeHtml(`${t(action.type)} ${labels}`)}">${
          action.tiles.map((id) => tile(id, { label: '' })).join('')
        }</button>`;
      }).join('');
      html('game-actions', `${markup}${actionButton(t('cancel'), 'cancel')}`);
      return;
    }
    const markup = actionKeys.map((type) => {
      const matches = actions.filter((action) => action.type === type);
      if (!matches.length) return '';
      const action = matches.length === 1 ? actions.indexOf(matches[0]) : `choices:${type}`;
      const hinted = recommendation?.type === type ? ' is-recommended' : '';
      return actionButton(t(type), String(action), type === 'win', false, hinted);
    }).join('');
    if (state.phase === 'claim' && hasHumanClaim()) {
      html('game-actions', markup);
      return;
    }
    html('game-actions', markup + actionButton(t('discard'), 'discard', true, !onHumanTurn() || selectedIndex === null));
  }

  function renderLog() {
    const log = state.log.slice(-16).reverse();
    html('log-list', log.map((entry) => {
      const entryText = t(`event.${entry.key}`, {
        player: entry.player === null ? '' : playerName(entry.player),
        tile: tileName(entry.tile), from: playerName(entry.from)
      });
      const marker = Number.isInteger(entry.tile) ? tile(entry.tile, { label: '' }) : '<span class="log-dot" aria-hidden="true"></span>';
      return `<li class="log-entry">${marker}<span>${escapeHtml(entryText)}</span></li>`;
    }).join(''));
  }

  function renderResult() {
    const result = state.result;
    if (!result) return;
    const isDraw = result.type === 'draw';
    const title = isDraw ? t('drawEnd') : result.winner === 0 ? t('youWin') : t('opponentWins', { player: playerName(result.winner) });
    const reason = isDraw ? t('event.drawGame') : t(result.selfDraw ? 'event.selfDraw' : 'event.win', {
      player: playerName(result.winner), tile: tileName(result.tile), from: playerName(result.from)
    });
    const player = isDraw ? null : state.players[result.winner];
    const hand = player ? `<div class="result-winning-hand" aria-label="${escapeHtml(t('wholeHand'))}">
      ${player.hand.map((id) => tile(id)).join('')}${meldTiles(player.melds)}
    </div>` : '';
    const scoring = isDraw ? '' : `<dl class="result-patterns">${result.patterns.map((pattern) =>
      `<div><dt>${escapeHtml(t(pattern.key))}${Number.isInteger(pattern.tile) ? ` · ${escapeHtml(tileName(pattern.tile))}` : ''}</dt><dd>${escapeHtml(pattern.fan)} ${escapeHtml(t('fan'))}</dd></div>`
    ).join('')}<div class="result-total"><dt>${escapeHtml(t('total'))}</dt><dd>${result.rawFan > result.fan ? `${result.rawFan} → ` : ''}${result.fan} ${escapeHtml(t('fan'))} · 2<sup>${result.fan}</sup> = ${result.base}</dd></div></dl>`;
    const scores = `<div class="result-scores"><h3>${escapeHtml(t('scoreChange'))}</h3><dl>${result.payments.map((payment, seat) =>
      `<div><dt>${escapeHtml(playerName(seat))}</dt><dd class="${payment > 0 ? 'positive' : payment < 0 ? 'negative' : ''}">${escapeHtml(signed(payment))}</dd></div>`
    ).join('')}</dl></div>`;
    html('result-content', `<h2 id="result-title">${escapeHtml(title)}</h2><p>${escapeHtml(reason)}</p>
      ${hand}${scoring}${scores}<div class="dialog-actions">${actionButton(t('backToTable'), 'close-result')}${actionButton(t('nextHand'), 'next', true)}</div>`);
  }

  function openResult() {
    if (!state.result) return;
    renderResult();
    const dialog = byId('result-dialog');
    if (!dialog || dialog.open) return;
    dialog.setAttribute('aria-labelledby', 'result-title');
    dialog.showModal();
  }

  function render({ restoreFocus = false } = {}) {
    renderSeat(3);
    renderSeat(2);
    renderSeat(1);
    renderRiver();
    renderHand(restoreFocus);
    renderStatus();
    renderActions();
    renderLog();
    text('wall-count', state.wall.length);
    text('hand-count', t('handNumber', { hand: state.round }));
    text('round-label', t('roundLabel', { wind: t('east') }));
    if (byId('result-dialog')?.open) renderResult();
  }

  function unlockSound() {
    if (!controls.sound) return;
    const AudioApi = scope.AudioContext ?? scope.webkitAudioContext;
    if (!AudioApi) return;
    try {
      soundContext ??= new AudioApi();
      if (soundContext.state === 'suspended') soundContext.resume().catch(() => {});
    } catch {
      soundContext = null;
    }
  }

  function playSound(kind = 'tap') {
    if (!controls.sound || soundContext?.state !== 'running') return;
    const notes = kind === 'win' ? [440, 554, 659] : kind === 'claim' ? [360, 530] : [270];
    notes.forEach((frequency, index) => {
      const when = soundContext.currentTime + index * 0.08;
      const oscillator = soundContext.createOscillator();
      oscillator.type = 'triangle';
      oscillator.frequency.value = frequency;
      const gain = soundContext.createGain();
      gain.gain.setValueAtTime(0.055, when);
      gain.gain.exponentialRampToValueAtTime(0.001, when + 0.12);
      oscillator.connect(gain).connect(soundContext.destination);
      oscillator.start(when);
      oscillator.stop(when + 0.13);
    });
  }

  function queueTurn() {
    if (turnTimer || state.phase === 'ended' || onHumanTurn() || hasHumanClaim()) return;
    turnTimer = setTimeout(() => {
      turnTimer = null;
      const logSize = state.log.length;
      if (scope.Mahjong.step(state)) refresh(logSize);
    }, state.phase === 'claim' ? 350 : 670);
  }

  function refresh(previousLogSize = 0) {
    selectedIndex = null;
    recommendation = null;
    actionChoice = null;
    sortedDraw = false;
    render();
    if (state.log.length > previousLogSize) {
      const key = state.log.at(-1).key;
      if (key !== 'deal') playSound(key === 'win' || key === 'selfDraw' ? 'win' : key === 'discard' ? 'tap' : 'claim');
    }
    document.dispatchEvent(new CustomEvent('mahjong:state', { detail: { state } }));
    if (state.phase === 'ended' && !byId('play-view')?.hidden && !document.querySelector('dialog[open]')) openResult();
    queueTurn();
  }

  function replaceHand(options) {
    clearTimeout(turnTimer);
    turnTimer = null;
    byId('result-dialog')?.close();
    state = scope.Mahjong.newGame({
      opponents: controls.opponents,
      minimumFan: controls.minimumFan,
      ...options
    });
    refresh();
  }

  function newHand() {
    if (!state) return;
    replaceHand({ dealer: state.result?.nextDealer ?? state.dealer, round: state.round + 1, scores: state.players.map((player) => player.score) });
  }

  function newGame(opponents = controls.opponents) {
    controls.opponents = opponents;
    replaceHand({});
  }

  function discard(index) {
    const logSize = state.log.length;
    if (scope.Mahjong.discard(state, index)) refresh(logSize);
  }

  function onBoardClick(event) {
    const item = event.target.closest('#hand-tiles button[data-index], [data-board-action]');
    if (!item || !state || item.disabled) return;
    unlockSound();
    if (item.dataset.index !== undefined) {
      if (!onHumanTurn()) return;
      const index = Number(item.dataset.index);
      if (selectedIndex === index) {
        discard(index);
      } else {
        selectedIndex = index;
        recommendation = null;
        renderHand(true);
        renderStatus();
        renderActions();
        playSound();
      }
      return;
    }
    const action = item.dataset.boardAction;
    if (action === 'discard') return discard(selectedIndex);
    if (action === 'result') return openResult();
    if (action === 'next') return newHand();
    if (action === 'close-result') return byId('result-dialog')?.close();
    if (action === 'cancel' || action.startsWith('choices:')) {
      actionChoice = action === 'cancel' ? null : action.slice('choices:'.length);
      renderActions();
      byId('game-actions')?.querySelector('button:not(:disabled)')?.focus();
      return;
    }
    const logSize = state.log.length;
    const choice = scope.Mahjong.getActions(state)[Number(action)];
    if (choice && scope.Mahjong.claim(state, choice)) refresh(logSize);
  }

  function init(config) {
    Object.assign(controls, config);
    if (!state) document.addEventListener('click', onBoardClick);
    newGame(controls.opponents);
  }

  function configure(config) {
    Object.assign(controls, config);
    if (!state) return;
    const ruleChanged = config.minimumFan !== undefined && scope.Mahjong.setMinimumFan(state, controls.minimumFan);
    if (ruleChanged) {
      clearTimeout(turnTimer);
      turnTimer = null;
      recommendation = null;
      actionChoice = null;
    }
    render({ restoreFocus: true });
    if (ruleChanged) {
      document.dispatchEvent(new CustomEvent('mahjong:state', { detail: { state } }));
      queueTurn();
    }
  }

  function hint() {
    if (!state) return;
    unlockSound();
    recommendation = scope.Mahjong.hint(state);
    if (recommendation?.type === 'discard') selectedIndex = recommendation.index;
    renderHand(true);
    renderStatus();
    renderActions();
    if (!recommendation) {
      const status = byId('table-status');
      status?.lastElementChild?.insertAdjacentHTML('beforeend', ` <small class="status-copy">${escapeHtml(t('noHint'))}</small>`);
    }
  }

  function sort() {
    if (!state) return;
    sortedDraw = true;
    renderHand(true);
  }

  scope.MahjongGameUI = { init, configure, newHand, newGame, hint, sort, getState: () => state };
})(globalThis);
