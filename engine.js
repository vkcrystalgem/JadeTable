(function (root) {
  'use strict';

  const TILE_TYPES = 34;
  const EAST = 27;
  const FAN_CAP = 8;
  const priority = { win: 3, kong: 2, pung: 2, chow: 1 };
  const compareTiles = (a, b) => a - b;
  const nextSeat = (seat) => (seat + 1) % 4;
  const distanceFrom = (from, player) => (player - from + 4) % 4;
  const tileSuit = (tile) => ['characters', 'bamboo', 'dots', 'honors'][Math.min(3, Math.floor(tile / 9))];
  const seatWind = (state, player) => EAST + (player - state.dealer + 4) % 4;

  const styles = {
    balanced: { claim: 0.15, defense: 0.30, pungs: 0, flush: 0, pairs: 0, effects: 0.17 },
    speed:    { claim: 0.65, defense: 0.11, pungs: 0, flush: 0, pairs: -1, effects: 0.30 },
    defense:  { claim: -0.5, defense: 1.25, pungs: 0, flush: 0, pairs: 0, effects: 0.16 },
    pungs:    { claim: 0.25, defense: 0.30, pungs: 1.6, flush: 0, pairs: 0, effects: 0.14 },
    flush:    { claim: 0.10, defense: 0.22, pungs: 0, flush: 1.75, pairs: 0, effects: 0.15 },
    closed:   { claim: -1.4, defense: 0.38, pungs: 0, flush: 0, pairs: 1.5, effects: 0.18 },
    bold:     { claim: 0.80, defense: 0.04, pungs: 0.9, flush: 0.62, pairs: 0, effects: 0.19 },
    adaptive: { claim: 0.30, defense: 0.58, pungs: 0.35, flush: 0.48, pairs: 0.40, effects: 0.28 },
    // Used for human discard suggestions.
    hint:     { defense: 0, pungs: 0, flush: 0, pairs: 0, effects: 0 }
  };

  function countTiles(tiles) {
    const counts = Array(TILE_TYPES).fill(0);
    for (const tile of tiles) counts[tile]++;
    return counts;
  }

  function removeTiles(hand, tiles) {
    const result = hand.slice();
    for (const tile of tiles) result.splice(result.indexOf(tile), 1);
    return result;
  }

  function createWall(random) {
    const wall = Array.from({ length: 136 }, (_, index) => index % TILE_TYPES);
    for (let last = wall.length - 1; last > 0; last--) {
      const chosen = Math.floor(random() * (last + 1));
      [wall[last], wall[chosen]] = [wall[chosen], wall[last]];
    }
    return wall;
  }

  function newGame({ opponents = [], dealer = 0, round = 1, scores = [0, 0, 0, 0], minimumFan = 0, random = Math.random } = {}) {
    const state = {
      players: scores.map((score, seat) => ({
        profile: seat === 0 ? null : opponents[seat - 1] ?? null,
        hand: [], melds: [], discards: [], score
      })),
      wall: createWall(random),
      turn: dealer,
      dealer,
      round,
      minimumFan: minimumFan === 1 ? 1 : 0,
      phase: 'turn',
      pending: null,
      drawn: null,
      drawSource: null,
      lastDiscard: null,
      result: null,
      log: [{ key: 'deal', player: dealer }]
    };
    for (let tile = 0; tile < 13; tile++) {
      for (let offset = 0; offset < 4; offset++) {
        state.players[(dealer + offset) % 4].hand.push(state.wall.pop());
      }
    }
    for (const player of state.players) player.hand.sort(compareTiles);
    startTurn(state, dealer);
    return state;
  }

  function decompositions(hand, openCount) {
    const needed = 4 - openCount;
    if (hand.length !== needed * 3 + 2) return [];
    const counts = countTiles(hand);
    const results = [];
    const groups = [];

    function collect(from, pair) {
      let tile = from;
      while (tile < TILE_TYPES && counts[tile] === 0) tile++;
      if (tile === TILE_TYPES) {
        if (groups.length === needed) results.push({ pair, groups: groups.slice() });
        return;
      }

      if (groups.length === needed) return;
      if (counts[tile] >= 3) {
        counts[tile] -= 3;
        groups.push({ type: 'pung', tiles: [tile, tile, tile] });
        collect(tile, pair);
        groups.pop();
        counts[tile] += 3;
      }
      if (tile < EAST && tile % 9 < 7 && counts[tile + 1] && counts[tile + 2]) {
        counts[tile]--;
        counts[tile + 1]--;
        counts[tile + 2]--;
        groups.push({ type: 'chow', tiles: [tile, tile + 1, tile + 2] });
        collect(tile, pair);
        groups.pop();
        counts[tile]++;
        counts[tile + 1]++;
        counts[tile + 2]++;
      }
    }

    for (let pair = 0; pair < TILE_TYPES; pair++) {
      if (counts[pair] < 2) continue;
      counts[pair] -= 2;
      collect(0, pair);
      counts[pair] += 2;
    }
    if (openCount === 0 && counts.filter((count) => count === 2).length === 7) {
      results.push({ sevenPairs: true, groups: [] });
    }
    return results;
  }

  function scoreHand(hand, melds = [], { selfDraw = false, kongDraw = false, seat = EAST, prevailing = EAST } = {}) {
    const shapes = decompositions(hand, melds.length);
    if (shapes.length === 0) return null;
    const allTiles = hand.concat(melds.flatMap((meld) => meld.tiles));
    const suits = new Set(allTiles.filter((tile) => tile < EAST).map((tile) => Math.floor(tile / 9)));
    const shared = [];
    if (selfDraw) shared.push({ key: 'selfDraw', fan: 1 });
    if (suits.size === 1) {
      const honors = allTiles.some((tile) => tile >= EAST);
      shared.push(honors ? { key: 'halfFlush', fan: 3 } : { key: 'fullFlush', fan: 6 });
    }
    if (selfDraw && kongDraw) shared.push({ key: 'kongDraw', fan: 1 });

    let best = null;
    for (const shape of shapes) {
      const groups = shape.groups.concat(melds);
      const patterns = shared.slice();
      if (shape.sevenPairs) patterns.push({ key: 'sevenPairs', fan: 4 });
      if (!shape.sevenPairs && groups.every((group) => group.type !== 'chow')) {
        patterns.push({ key: 'allPungs', fan: 3 });
      }
      for (const group of groups) {
        const tile = group.tiles[0];
        if (tile >= 31) patterns.push({ key: 'dragonPung', fan: 1, tile });
        if (tile === seat) patterns.push({ key: 'seatWind', fan: 1, tile });
        if (tile === prevailing) patterns.push({ key: 'roundWind', fan: 1, tile });
      }
      if (patterns.length === 0) patterns.push({ key: 'chicken', fan: 0 });
      const rawFan = patterns.reduce((sum, pattern) => sum + pattern.fan, 0);
      if (!best || rawFan > best.rawFan) {
        const fan = Math.min(FAN_CAP, rawFan);
        best = { patterns, rawFan, fan, base: 2 ** fan };
      }
    }
    return best;
  }

  function winOptions(state, player, tile, selfDraw) {
    const current = state.players[player];
    const hand = selfDraw ? current.hand : current.hand.concat(tile);
    const score = scoreHand(hand, current.melds, {
      selfDraw,
      kongDraw: selfDraw && state.drawSource === 'kong',
      seat: seatWind(state, player)
    });
    return score && score.fan >= (state.minimumFan ?? 0) ? score : null;
  }

  function finish(state, winner, from, tile, scoring) {
    const payments = [0, 0, 0, 0];
    const selfDraw = winner !== null && winner === from;
    if (winner !== null) {
      for (let player = 0; player < 4; player++) {
        if (player === winner) payments[player] = 3 * scoring.base;
        else if (selfDraw) payments[player] = -scoring.base;
        else if (player === from) payments[player] = -3 * scoring.base;
        state.players[player].score += payments[player];
      }
    }
    state.phase = 'ended';
    state.pending = null;
    state.result = {
      type: winner === null ? 'draw' : 'win',
      winner,
      from,
      tile,
      selfDraw,
      ...(scoring ?? { patterns: [], rawFan: 0, fan: 0, base: 0 }),
      payments,
      nextDealer: winner === null || winner === state.dealer ? state.dealer : nextSeat(state.dealer)
    };
    const key = winner === null ? 'drawGame' : selfDraw ? 'selfDraw' : 'win';
    state.log.push({ key, player: winner, tile, from });
    return true;
  }

  function startTurn(state, player, replacement = false) {
    state.turn = player;
    state.pending = null;
    state.phase = 'turn';
    state.drawn = null;
    state.drawSource = null;
    const hand = state.players[player].hand;
    hand.sort(compareTiles);
    if (state.wall.length === 0) return finish(state, null, null, null, null);

    const tile = replacement ? state.wall.shift() : state.wall.pop();
    hand.push(tile);
    state.drawn = tile;
    state.drawSource = replacement ? 'kong' : 'wall';
    return true;
  }

  function ownActions(state, player) {
    const actions = [];
    if (state.drawn === null) return actions;
    if (winOptions(state, player, state.drawn, true)) actions.push({ type: 'win', tile: state.drawn });
    if (state.wall.length === 0) return actions;

    const { hand, melds } = state.players[player];
    const counts = countTiles(hand);
    for (let tile = 0; tile < TILE_TYPES; tile++) {
      if (counts[tile] === 4) {
        actions.push({ type: 'kong', tile, tiles: [tile, tile, tile, tile], variant: 'concealed' });
      }
    }
    for (const [meldIndex, meld] of melds.entries()) {
      const tile = meld.tiles[0];
      if (meld.type === 'pung' && counts[tile] >= 1) {
        actions.push({ type: 'kong', tile, tiles: [tile, tile, tile, tile], variant: 'added', meldIndex });
      }
    }
    return actions;
  }

  function discardActions(state, player, from, tile) {
    const actions = [];
    if (winOptions(state, player, tile, false)) actions.push({ type: 'win', tile });
    const counts = countTiles(state.players[player].hand);
    if (counts[tile] >= 3 && state.wall.length > 0) {
      actions.push({ type: 'kong', tile, tiles: [tile, tile, tile, tile], variant: 'exposed' });
    }
    if (counts[tile] >= 2) actions.push({ type: 'pung', tile, tiles: [tile, tile, tile] });
    if (player === nextSeat(from) && tile < EAST) {
      const first = Math.max(tile - (tile % 9), tile - 2);
      const last = Math.min(tile - (tile % 9) + 6, tile);
      for (let low = first; low <= last; low++) {
        const tiles = [low, low + 1, low + 2];
        if (tiles.every((member) => member === tile || counts[member] > 0)) {
          actions.push({ type: 'chow', tile, tiles });
        }
      }
    }
    return actions;
  }

  const shantenCache = new Map();

  function shanten(counts, open = 0) {
    const key = open + ':' + counts.join('');
    if (shantenCache.has(key)) return shantenCache.get(key);

    let best = 8;
    if (open === 0) {
      const pairCount = counts.filter((count) => count >= 2).length;
      const uniqueCount = counts.filter(Boolean).length;
      best = 6 - pairCount + Math.max(0, 7 - uniqueCount);
    }

    function search(from, melds, waits, pair) {
      let tile = from;
      while (tile < TILE_TYPES && counts[tile] === 0) tile++;
      if (tile === TILE_TYPES) {
        best = Math.min(best, 8 - 2 * melds - Math.min(waits, 4 - melds) - pair);
        return;
      }
      if (best === -1) return;

      if (melds < 4 && counts[tile] >= 3) {
        counts[tile] -= 3;
        search(tile, melds + 1, waits, pair);
        counts[tile] += 3;
      }
      const suited = tile < EAST;
      const rank = tile % 9;
      if (melds < 4 && suited && rank < 7 && counts[tile + 1] && counts[tile + 2]) {
        counts[tile]--;
        counts[tile + 1]--;
        counts[tile + 2]--;
        search(tile, melds + 1, waits, pair);
        counts[tile]++;
        counts[tile + 1]++;
        counts[tile + 2]++;
      }
      if (counts[tile] >= 2) {
        counts[tile] -= 2;
        if (!pair) search(tile, melds, waits, 1);
        if (waits < 4 - melds) search(tile, melds, waits + 1, pair);
        counts[tile] += 2;
      }
      if (waits < 4 - melds && suited) {
        for (let gap = 1; gap <= 2; gap++) {
          if (rank + gap > 8 || counts[tile + gap] === 0) continue;
          counts[tile]--;
          counts[tile + gap]--;
          search(tile, melds, waits + 1, pair);
          counts[tile]++;
          counts[tile + gap]++;
        }
      }
      counts[tile]--;
      search(tile, melds, waits, pair);
      counts[tile]++;
    }

    search(0, open, 0, 0);
    if (shantenCache.size >= 32000) shantenCache.clear();
    shantenCache.set(key, best);
    return best;
  }

  function publicCounts(state) {
    return countTiles(state.players.flatMap((player) =>
      player.discards.concat(player.melds.flatMap((meld) => meld.tiles))
    ));
  }

  function improvingTiles(counts, open, target, visible) {
    const result = [];
    for (let tile = 0; tile < TILE_TYPES; tile++) {
      const remaining = 4 - visible[tile];
      if (remaining <= 0) continue;
      counts[tile]++;
      const next = shanten(counts, open);
      counts[tile]--;
      if (next < target) result.push({ tile, count: remaining });
    }
    return result;
  }

  function bestDiscards(state, player, hand, melds, style, exposed = publicCounts(state)) {
    const counts = countTiles(hand);
    const visible = counts.map((count, tile) => count + exposed[tile]);
    const suitSizes = [0, 0, 0];
    for (let tile = 0; tile < EAST; tile++) suitSizes[Math.floor(tile / 9)] += counts[tile];
    for (const meld of melds) {
      if (meld.tiles[0] < EAST) suitSizes[Math.floor(meld.tiles[0] / 9)] += meld.tiles.length;
    }
    const strongestSuit = suitSizes.indexOf(Math.max(...suitSizes));
    const candidates = [];
    for (let tile = 0; tile < TILE_TYPES; tile++) {
      if (counts[tile] === 0) continue;
      counts[tile]--;
      const target = shanten(counts, melds.length);
      const honor = tile >= EAST;
      const terminal = !honor && (tile % 9 === 0 || tile % 9 === 8);
      const prevalent = tile >= 31 || tile === EAST || tile === seatWind(state, player);
      const known = exposed[tile];
      const later = state.wall.length <= 30;
      const safety = style.defense * (later ? 2.3 : 0.85) * (known * 1.4 + Number(honor || terminal));
      const flush = !honor && Math.floor(tile / 9) !== strongestSuit ? 2.65 * style.flush : 0;
      const pairValue = honor && style === styles.pungs ? 4 : 2.7;
      const pungs = counts[tile] === 1 ? -pairValue * style.pungs - 2.2 * style.pairs : 0;
      const honorValue = style !== styles.hint && prevalent && counts[tile] > 0 ? -1.7 : 0;
      counts[tile]++;

      candidates.push({
        type: 'discard',
        tile,
        index: hand.lastIndexOf(tile),
        shanten: target,
        value: -25 * target + safety + flush + pungs + honorValue
      });
    }
    const nearest = Math.min(...candidates.map((candidate) => candidate.shanten));
    for (const candidate of candidates) {
      if (candidate.shanten > nearest) continue;
      counts[candidate.tile]--;
      candidate.improving = improvingTiles(counts, melds.length, nearest, visible);
      candidate.total = candidate.improving.reduce((sum, tile) => sum + tile.count, 0);
      counts[candidate.tile]++;
      candidate.value += (candidate.total ?? 0) * style.effects;
    }
    return candidates.sort((a, b) => b.value - a.value || (b.total ?? 0) - (a.total ?? 0) || b.tile - a.tile);
  }

  function getStyle(state, player) {
    const style = state.players[player].profile?.style;
    return Object.hasOwn(styles, style) && style !== 'hint' ? styles[style] : styles.balanced;
  }

  function evaluateClaim(state, player, actions) {
    if (actions.length === 0) return null;
    if (actions[0].type === 'win') return actions[0];

    const current = state.players[player];
    const open = current.melds.length;
    const baseline = shanten(countTiles(current.hand), open);
    const style = getStyle(state, player);
    const strongestSuit = favoredSuit(current);
    let best = null;
    let bestValue = 0;
    for (const action of actions) {
      const needed = action.tiles.slice();
      needed.splice(needed.indexOf(action.tile), 1);
      const left = countTiles(removeTiles(current.hand, needed));
      let after = Infinity;
      if (action.type === 'kong') {
        after = shanten(left, open + 1);
      } else {
        for (let tile = 0; tile < TILE_TYPES; tile++) {
          if (left[tile] === 0) continue;
          left[tile]--;
          after = Math.min(after, shanten(left, open + 1));
          left[tile]++;
        }
      }

      const valueTile = action.tile >= 31 || action.tile === EAST || action.tile === seatWind(state, player);
      const pung = action.type === 'pung' || action.type === 'kong';
      let value = (baseline - after) * 1.8 + style.claim;
      if (pung) value += style.pungs * 0.75 + (valueTile ? 0.65 : 0);
      if (pung && action.tile >= EAST && style === styles.pungs) value += 0.7;
      if (action.type === 'chow' && style === styles.speed) value += 0.45;
      if (style.flush > 0 && action.tile < EAST) {
        value += (Math.floor(action.tile / 9) === strongestSuit ? 0.4 : -1.2) * style.flush;
      }
      if (action.type === 'kong') value += 0.6;
      if (open === 0 && baseline <= 1 && !valueTile) value -= 0.55;
      if (value > bestValue) {
        bestValue = value;
        best = action;
      }
    }
    return best;
  }

  function favoredSuit(player) {
    const counts = [0, 0, 0];
    const tiles = player.hand.concat(player.melds.flatMap((meld) => meld.tiles));
    for (const tile of tiles) if (tile < EAST) counts[Math.floor(tile / 9)]++;
    return counts.indexOf(Math.max(...counts));
  }

  function rankClaim(candidate, other, from) {
    return priority[other.action.type] - priority[candidate.action.type] ||
      distanceFrom(from, candidate.player) - distanceFrom(from, other.player);
  }

  function discard(state, index) {
    if (state.phase !== 'turn' || !Number.isInteger(index)) return false;
    const from = state.turn;
    const current = state.players[from];
    if (index < 0 || index >= current.hand.length) return false;
    const [tile] = current.hand.splice(index, 1);
    current.hand.sort(compareTiles);
    current.discards.push(tile);
    state.drawn = null;
    state.drawSource = null;
    state.lastDiscard = { tile, from };
    state.log.push({ key: 'discard', player: from, tile });
    state.phase = 'claim';
    updatePendingClaims(state, from, tile);
    return true;
  }

  function updatePendingClaims(state, from, tile) {
    const automatic = [];
    for (let player = 1; player < 4; player++) {
      if (player === from) continue;
      const action = evaluateClaim(state, player, discardActions(state, player, from, tile));
      if (action) automatic.push({ player, action });
    }
    automatic.sort((a, b) => rankClaim(a, b, from));
    const best = automatic[0] ?? null;
    const options = from === 0 ? [] : discardActions(state, 0, from, tile).filter((action) =>
      !best || rankClaim({ player: 0, action }, best, from) < 0
    );
    state.pending = { tile, from, options, automatic: best };
  }

  function setMinimumFan(state, minimumFan) {
    const next = minimumFan === 1 ? 1 : 0;
    if ((state.minimumFan ?? 0) === next) return false;
    state.minimumFan = next;
    if (state.phase === 'claim') {
      const { from, tile } = state.pending;
      updatePendingClaims(state, from, tile);
    }
    return true;
  }

  function sameAction(candidate, choice) {
    if (typeof choice === 'string') return candidate.type === choice;
    if (!choice || candidate.type !== choice.type) return false;
    if (choice.tile !== undefined && candidate.tile !== choice.tile) return false;
    if (choice.variant && candidate.variant !== choice.variant) return false;
    return !choice.tiles || candidate.tiles?.join(',') === choice.tiles.join(',');
  }

  function getActions(state) {
    if (state.phase === 'claim' && state.pending.options.length) {
      return state.pending.options.concat({ type: 'pass' });
    }
    if (state.phase === 'turn' && state.turn === 0) return ownActions(state, 0);
    return [];
  }

  function resolveDiscard(state, selected = state.pending.automatic) {
    const { from, tile } = state.pending;
    if (!selected) return startTurn(state, nextSeat(from));

    const { player, action } = selected;
    state.players[from].discards.pop();
    const current = state.players[player];
    if (action.type === 'win') {
      const score = winOptions(state, player, tile, false);
      current.hand = current.hand.concat(tile).sort(compareTiles);
      state.turn = player;
      return finish(state, player, from, tile, score);
    }

    const needed = action.tiles.slice();
    needed.splice(needed.indexOf(tile), 1);
    current.hand = removeTiles(current.hand, needed);
    current.melds.push({ type: action.type, tiles: action.tiles, from, claimed: tile, variant: action.variant });
    state.log.push({ key: action.type, player, tile, from });
    if (action.type === 'kong') return startTurn(state, player, true);

    state.turn = player;
    state.phase = 'turn';
    state.pending = null;
    return true;
  }

  function executeOwnAction(state, player, action) {
    const current = state.players[player];
    const tile = action.tile;
    if (action.type === 'win') return finish(state, player, player, tile, winOptions(state, player, tile, true));

    const meld = { type: 'kong', tiles: action.tiles, from: player, claimed: null, variant: action.variant };
    if (action.variant === 'added') {
      current.hand = removeTiles(current.hand, [tile]);
      const previous = current.melds[action.meldIndex];
      current.melds[action.meldIndex] = { ...meld, from: previous.from, claimed: previous.claimed };
    } else {
      current.hand = removeTiles(current.hand, action.tiles);
      current.melds.push(meld);
    }
    state.log.push({ key: 'kong', player, tile });
    return startTurn(state, player, true);
  }

  function pass(state) {
    if (state.phase !== 'claim' || state.pending.options.length === 0) return false;
    return resolveDiscard(state);
  }

  function claim(state, choice) {
    if (choice === 'pass' || choice?.type === 'pass') return pass(state);
    const action = getActions(state).find((entry) => sameAction(entry, choice));
    if (!action) return false;
    if (state.phase === 'claim') return resolveDiscard(state, { player: 0, action });
    return executeOwnAction(state, 0, action);
  }

  function wantsOwnKong(state, player, action, style) {
    if (style === styles.bold) return true;
    const { hand, melds } = state.players[player];
    if (style === styles.closed && melds.length === 0 && state.wall.length <= 30) return false;
    const added = action.variant === 'added';
    const remaining = removeTiles(hand, added ? [action.tile] : action.tiles);
    const open = melds.length + Number(!added);
    return shanten(countTiles(remaining), open) <= shanten(countTiles(hand), melds.length);
  }

  function step(state) {
    if (state.phase === 'claim') {
      if (state.pending.options.length) return false;
      return resolveDiscard(state);
    }
    if (state.phase !== 'turn' || state.turn === 0) return false;
    const player = state.turn;
    const current = state.players[player];
    const style = getStyle(state, player);
    const actions = ownActions(state, player);
    if (actions[0]?.type === 'win') return executeOwnAction(state, player, actions[0]);
    const kong = actions.find((action) => wantsOwnKong(state, player, action, style));
    if (kong) return executeOwnAction(state, player, kong);
    const [recommended] = bestDiscards(state, player, current.hand, current.melds, style);
    return discard(state, recommended.index);
  }

  function hint(state) {
    if (state.phase === 'claim') {
      if (state.pending.options.length === 0) return null;
      const recommended = evaluateClaim(state, 0, state.pending.options);
      return recommended ?? { type: 'pass' };
    }
    if (state.phase !== 'turn' || state.turn !== 0) return null;
    const win = ownActions(state, 0).find((action) => action.type === 'win');
    if (win) return win;
    const { hand, melds } = state.players[0];
    const [recommended] = bestDiscards(state, 0, hand, melds, styles.hint);
    if (state.minimumFan === 1 && recommended.shanten === 0) {
      const waitingHand = removeTiles(hand, [recommended.tile]);
      const seat = seatWind(state, 0);
      for (const wait of recommended.improving) {
        const score = scoreHand(waitingHand.concat(wait.tile), melds, { seat });
        if (score?.fan === 0) wait.selfDrawOnly = true;
      }
    }
    return recommended;
  }

  root.Mahjong = { newGame, getActions, discard, claim, pass, step, hint, scoreHand, seatWind, tileSuit, setMinimumFan, FAN_CAP };
})(globalThis);
