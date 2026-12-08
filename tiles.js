(function (root) {
  const numbers = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const honors = ['東', '南', '西', '北', '中', '發'];

  // Coordinates are percentages within the tile face, with a small inset around the artwork.
  const bamboo = {
    2: [[50, 29], [50, 71]],
    3: [[50, 25, 'red'], [30, 71], [70, 71]],
    4: [[30, 26], [70, 26], [30, 74], [70, 74]],
    5: [[25, 23], [75, 23], [50, 50, 'red'], [25, 77], [75, 77]],
    6: [[23, 27], [50, 27], [77, 27], [23, 73], [50, 73], [77, 73]],
    7: [[50, 18, 'red'], [23, 50], [50, 50], [77, 50], [23, 82], [50, 82], [77, 82]],
    8: [[33, 22], [67, 22], [27, 41], [73, 41], [27, 59], [73, 59], [33, 78], [67, 78]],
    9: [[23, 19], [50, 19], [77, 19], [23, 50, 'red'], [50, 50, 'red'], [77, 50, 'red'], [23, 81], [50, 81], [77, 81]],
  };

  const circles = {
    1: [[50, 50]],
    2: [[50, 28], [50, 72, 'red']],
    3: [[26, 23], [50, 50, 'red'], [74, 77, 'blue']],
    4: [[26, 27], [74, 27, 'blue'], [26, 73, 'blue'], [74, 73]],
    5: [[23, 23, 'blue'], [77, 23, 'blue'], [50, 50, 'red'], [23, 77, 'blue'], [77, 77, 'blue']],
    6: [[28, 20], [72, 20], [28, 50, 'red'], [72, 50, 'red'], [28, 80, 'red'], [72, 80, 'red']],
    7: [[22, 15], [50, 29], [78, 43], [26, 63, 'red'], [74, 63, 'red'], [26, 84, 'red'], [74, 84, 'red']],
    8: [[29, 15, 'blue'], [71, 15, 'blue'], [29, 38, 'blue'], [71, 38, 'blue'], [29, 62, 'blue'], [71, 62, 'blue'], [29, 85, 'blue'], [71, 85, 'blue']],
    9: [[20, 20], [50, 20], [80, 20], [20, 50, 'red'], [50, 50, 'red'], [80, 50, 'red'], [20, 80, 'blue'], [50, 80, 'blue'], [80, 80, 'blue']],
  };

  function escapeAttribute(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character]);
  }

  function marks(pattern, type, rank) {
    const pips = pattern[rank].map(([x, y, color = 'jade']) =>
      `<i class="tile-mark tile-mark--${type} tile-ink--${color}" style="--pip-x:${x}%;--pip-y:${y}%"></i>`,
    ).join('');
    return `<span class="tile-pips tile-pips--${type} tile-pips--rank-${rank}">${pips}</span>`;
  }

  function face(id) {
    const rank = id % 9 + 1;
    if (id < 9) {
      return `<span class="tile-characters"><b>${numbers[id]}</b><b lang="zh-Hant">萬</b></span>`;
    }
    if (id === 9) {
      return '<span class="tile-bird"><i></i><i></i><i></i><i></i></span>';
    }
    if (id < 18) return marks(bamboo, 'bamboo', rank);
    if (id < 27) return marks(circles, 'circle', rank);
    if (id === 33) return '<span class="tile-white-dragon"></span>';
    const color = id === 31 ? 'red' : id === 32 ? 'jade' : 'ink';
    return `<span class="tile-honor tile-ink--${color}" lang="zh-Hant">${honors[id - 27]}</span>`;
  }

  function render(id, { back = false, label = '', className = '' } = {}) {
    const hidden = back || !Number.isInteger(id) || id < 0 || id > 33;
    const extra = className ? ` ${escapeAttribute(className)}` : '';
    const accessibility = label ? `role="img" aria-label="${escapeAttribute(label)}"` : 'aria-hidden="true"';
    const side = hidden ? 'back' : 'face';
    return `<span class="mahjong-tile mahjong-tile--${side}${extra}" ${accessibility}><span class="tile-surface">${hidden ? '' : face(id)}</span></span>`;
  }

  root.MahjongTiles = { render };
})(globalThis);
