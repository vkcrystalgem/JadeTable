(function (scope) {
  'use strict';

  const languages = ['en', 'zh-Hant', 'zh-Hans'];
  const localized = Object.fromEntries(languages.map((language) => [language, {}]));

  const common = {
    brand: ['Jade Table', '翠玉牌桌', '翠玉牌桌'],
    title: ['Guangdong Mahjong', '廣東麻將', '广东麻将'],
    gameTitle: ['Guangdong Mahjong', '廣東麻將', '广东麻将'],
    subtitle: ['A four-seat game with Cantonese house rules.', '四人同枱，按廣東麻將規則開局。', '四人同桌，按广东麻将规则开局。'],
    english: ['English', 'English', 'English'],
    traditional: ['繁體中文', '繁體中文', '繁體中文'],
    simplified: ['简体中文', '简体中文', '简体中文'],
    play: ['Play', '開枱', '开桌'],
    rules: ['Rules & scoring', '規則與計番', '规则与计番'],
    learnRules: ['Learn the rules', '看看規則', '查看规则'],
    newHand: ['New hand', '新一局', '新一局'],
    newGame: ['New game', '開始新遊戲', '开始新游戏'],
    settings: ['Settings', '設定', '设置'],
    practice: ['Practice tools', '練習工具', '练习工具'],
    practiceDescription: ['Use hints and reveal tiles while you learn.', '用提示和亮牌功能練習。', '用提示和亮牌功能练习。'],
    tableTools: ['Table tools', '牌桌工具', '牌桌工具'],
    mahjongTable: ['Mahjong table', '麻將牌桌', '麻将牌桌'],
    opponents: ['Opponents', '對手', '对手'],
    opponentsDescription: ['Pick three opponents or deal a random lineup.', '選三位對手，或隨機配桌。', '选三位对手，或随机配桌。'],
    change: ['Change', '更換', '更换'],
    randomize: ['Shuffle', '隨機選擇', '随机选择'],
    randomLineup: ['Random lineup', '隨機配桌', '随机配桌'],
    chooseOpponents: ['Choose opponents', '選擇對手', '选择对手'],
    chooseOpponent: ['Choose an opponent', '選一位對手', '选一位对手'],
    applyLineup: ['Play this lineup', '用此陣容開局', '用此阵容开局'],
    cancel: ['Cancel', '取消', '取消'],
    hint: ['Hint', '提示', '提示'],
    hintDescription: ['Get a discard suggestion for your hand.', '取得打牌建議。', '获取打牌建议。'],
    visibility: ['Opponent tiles', '對手手牌', '对手手牌'],
    hidden: ['Hidden', '隱藏', '隐藏'],
    partial: ['Partial', '部分可見', '部分可见'],
    full: ['Full', '全部可見', '全部可见'],
    sortHand: ['Sort hand', '理牌', '理牌'],
    sound: ['Sound', '音效', '音效'],
    soundDescription: ['Play sounds at the table.', '播放牌桌音效。', '播放牌桌音效。'],
    on: ['On', '開', '开'],
    off: ['Off', '關', '关'],
    east: ['East', '東', '东'],
    south: ['South', '南', '南'],
    west: ['West', '西', '西'],
    north: ['North', '北', '北'],
    roundLabel: ['{wind} round', '{wind}風圈', '{wind}风圈'],
    handNumber: ['Hand {hand}', '第 {hand} 局', '第 {hand} 局'],
    wallLeft: ['Tiles left', '牌牆餘牌', '牌墙余牌'],
    yourTurn: ['Your turn', '輪到你', '轮到你'],
    selectDiscard: ['Select a tile to discard.', '選擇一張牌打出。', '选择一张牌打出。'],
    discardSelected: ['Discard selected tile', '打出所選牌', '打出所选牌'],
    waitingTurn: ['Waiting for your turn', '等候你的回合', '等待你的回合'],
    thinking: ['{player} is thinking…', '{player}正在考慮…', '{player}正在考虑…'],
    claimPrompt: ['{player} discarded {tile}. You can claim it.', '{player}打出{tile}，你可以要牌。', '{player}打出{tile}，你可以要牌。'],
    discard: ['Discard', '打牌', '打牌'],
    chow: ['Chow', '吃', '吃'],
    pung: ['Pung', '碰', '碰'],
    kong: ['Kong', '槓', '杠'],
    win: ['Win', '食糊', '胡牌'],
    pass: ['Pass', '過', '过'],
    you: ['You', '你', '你'],
    handLabel: ['Your hand', '你的手牌', '你的手牌'],
    tableLog: ['Table log', '牌局紀錄', '牌局记录'],
    discards: ['Discards', '捨牌', '弃牌'],
    noDiscards: ['No discards yet', '還未打牌', '还未出牌'],
    lastDiscard: ['Last discard', '最新打出的牌', '最新打出的牌'],
    drawEnd: ['Drawn hand', '流局', '流局'],
    youWin: ['You win!', '你食糊了！', '你胡牌了！'],
    opponentWins: ['{player} wins!', '{player}食糊了！', '{player}胡牌了！'],
    discardWin: ['Discard win', '食出銃', '点炮胡牌'],
    nextHand: ['Next hand', '下一局', '下一局'],
    backToTable: ['Back to table', '返回牌桌', '返回牌桌'],
    gameSettings: ['Game settings', '遊戲設定', '游戏设置'],
    allowChickenHand: ['Allow chicken hands', '允許雞糊', '允许鸡胡'],
    allowChickenHandDescription: ['When off, a hand needs at least 1 fan to win.', '關閉後，至少要有 1 番才可食糊。', '关闭后，至少要有 1 番才可胡牌。'],
    minimumFanAllow: ['The current setting allows wins at 0 fan.', '目前設定允許零番食糊。', '当前设置允许零番胡牌。'],
    minimumFanRequire: [
      'The current setting requires at least 1 fan to win. A 0-fan hand cannot win on a discard.',
      '目前設定至少要有 1 番才可食糊。零番牌不能食出銃。',
      '当前设置至少要有 1 番才可胡牌。零番牌不能点炮胡牌。'
    ],
    language: ['Language', '語言', '语言'],
    scoring: ['Scoring', '計番', '计番'],
    tiles: ['Tiles', '牌張', '牌张'],
    fan: ['Fan', '番', '番'],
    points: ['Points', '分', '分'],
    total: ['Total', '合計', '合计'],
    dismiss: ['Dismiss', '收起', '收起'],
    noHint: ['Hints are available when it’s your turn to discard.', '輪到你打牌時可以使用提示。', '轮到你出牌时可以使用提示。'],
    hintText: ['Try discarding {tile}.', '可以試打{tile}。', '可以试打{tile}。'],
    hintWaits: ['{tiles} can complete your hand after this discard.', '打出這張牌後，可等{tiles}食糊。', '打出这张牌后，可等{tiles}胡牌。'],
    hintWaitSelfDrawOnly: ['{tile} (self-draw only)', '{tile}（只可自摸）', '{tile}（仅可自摸）'],
    hintWin: ['You can declare Mahjong.', '你可以食糊。', '你可以胡牌。'],
    hintClaim: ['Consider calling {claim}.', '建議{claim}。', '建议{claim}。'],
    hintSelected: ['Press Discard or select the tile again.', '按「打牌」，或再選一次這張牌。', '按“打牌”，或再选一次这张牌。'],
    scorePoints: ['{points} pts', '{points} 分', '{points} 分'],
    winsHand: ['{player} wins', '{player}食糊', '{player}胡牌'],
    viewResult: ['View result', '查看結果', '查看结果'],
    reactionLost: ['Another player had priority on that tile.', '另一家優先取得這張牌。', '另一家优先获得这张牌。'],
    winningTile: ['Winning tile', '食糊牌', '胡牌用牌'],
    wholeHand: ['Winning hand', '食糊手牌', '胡牌牌型'],
    scoreChange: ['Score changes', '分數變動', '分数变化'],
    outcome: ['Hand result', '本局結果', '本局结果'],
    lineup: ['Lineup', '陣容', '阵容'],
    selected: ['Selected', '已選', '已选'],
    tileBack: ['Concealed tile', '蓋牌', '盖牌'],
    resetScores: ['Reset scores', '重設分數', '重置分数'],
    close: ['Close', '關閉', '关闭'],
    keepsDealer: ['{player} keeps the deal.', '{player}連莊。', '{player}连庄。'],
    roundStart: ['Hand {hand} begins with {player} as dealer.', '第 {hand} 局開始，{player}坐莊。', '第 {hand} 局开始，{player}坐庄。'],
    logDiscard: ['{player} discards {tile}.', '{player}打出{tile}。', '{player}打出{tile}。'],
    logDraw: ['{player} draws a tile.', '{player}摸牌。', '{player}摸牌。'],
    logClaim: ['{player} calls {claim} on {tile}.', '{player}{claim}{tile}。', '{player}{claim}{tile}。'],
    logWin: ['{player} wins on {tile} from {from}.', '{player}食糊，{from}打出{tile}。', '{player}胡牌，{from}打出{tile}。'],
    logDrawEnd: ['The wall is empty. The hand is a draw.', '牌牆已摸完，本局流局。', '牌墙已摸完，本局流局。'],
    navLabel: ['Main navigation', '主選單', '主菜单'],
    lineupTitle: ['Choose your opponents', '選擇你的對手', '选择你的对手'],
    lineupDescription: ['Pick three opponents for your table.', '選三位對手同枱打牌。', '选三位对手同桌打牌。'],
    confirmNewGame: ['Start new game', '開始新遊戲', '开始新游戏'],
    newGameDescription: ['Start with a fresh hand and reset the table scores.', '開啟新一局，並重設牌桌分數。', '开启新一局，并重置牌桌分数。'],
    muteSound: ['Mute sound', '關閉音效', '关闭音效'],
    'event.deal': ['{player} deals.', '{player}坐莊。', '{player}坐庄。'],
    'event.discard': ['{player} discards {tile}.', '{player}打出{tile}。', '{player}打出{tile}。'],
    'event.chow': ['{player} chows {tile}.', '{player}吃{tile}。', '{player}吃{tile}。'],
    'event.pung': ['{player} pungs {tile}.', '{player}碰{tile}。', '{player}碰{tile}。'],
    'event.kong': ['{player} declares a kong of {tile}.', '{player}槓{tile}。', '{player}杠{tile}。'],
    'event.selfDraw': ['{player} wins by self-draw with {tile}.', '{player}自摸{tile}食糊。', '{player}自摸{tile}胡牌。'],
    'event.win': ['{player} wins on {tile} from {from}.', '{player}食糊，{from}打出{tile}。', '{player}胡牌，{from}打出{tile}。'],
    'event.drawGame': ['The wall is empty. The hand is a draw.', '牌牆已摸完，本局流局。', '牌墙已摸完，本局流局。'],
    chicken: ['Chicken hand', '雞糊', '鸡胡'],
    selfDraw: ['Self-draw', '自摸', '自摸'],
    allPungs: ['All pungs', '對對糊', '碰碰胡'],
    halfFlush: ['Half flush', '混一色', '混一色'],
    fullFlush: ['Full flush', '清一色', '清一色'],
    sevenPairs: ['Seven pairs', '七對子', '七对子'],
    dragonPung: ['Dragon pung or kong', '三元牌刻子或槓', '三元牌刻子或杠'],
    seatWind: ['Seat wind pung or kong', '門風刻子或槓', '门风刻子或杠'],
    roundWind: ['Round wind pung or kong', '圈風刻子或槓', '圈风刻子或杠'],
    kongDraw: ['Win on a kong draw', '槓上開花', '杠上开花']
  };

  const npc = {
    mei: {
      name: ['Mei', '阿梅', '阿梅'],
      style: ['The Patient One', '步步為營', '步步为营'],
      description: ['Mei keeps her options open and plays carefully as the table fills up.', '阿梅會保留進張選擇，牌局越往後，落牌越謹慎。', '阿梅会保留进张选择，牌局越往后，出牌越谨慎。'],
      skill: ['Safe discards', '擅打安全牌', '擅打安全牌']
    },
    jin: {
      name: ['Jin', '阿晉', '阿晋'],
      style: ['The Fast Hand', '快手出擊', '快手出击'],
      description: ['Jin calls early to build sets and get to a winning wait quickly.', '阿晉常在早段就吃碰，盡快組牌叫糊。', '阿晋常在早段就吃碰，尽快组牌听牌。'],
      skill: ['Quick chows', '擅吃順子', '擅吃顺子']
    },
    wu: {
      name: ['Wu', '伍師傅', '伍师傅'],
      style: ['The Strategist', '靈活佈局', '灵活布局'],
      description: ['Wu adapts to the hand and balances speed, safety, and potential fan.', '伍師傅見牌行事，兼顧速度、安全和潛在番數。', '伍师傅根据手牌调整打法，兼顾速度、安全和潜在番数。'],
      skill: ['Flexible play', '擅變陣', '擅变阵']
    },
    lan: {
      name: ['Lan', '阿蘭', '阿兰'],
      style: ['The Bold One', '敢搏敢打', '敢拼敢打'],
      description: ['Lan takes chances on calls and goes for kongs whenever an opportunity opens up.', '阿蘭敢於要牌，有機會便開槓。', '阿兰敢于要牌，有机会便开杠。'],
      skill: ['Aggressive kongs', '擅開槓', '擅开杠']
    },
    bo: {
      name: ['Bo', '阿博', '阿博'],
      style: ['The Collector', '集刻成糊', '集刻成胡'],
      description: ['Bo holds on to pairs and looks to turn them into pungs, especially with honors.', '阿博喜歡留對子做刻子，尤其重視字牌。', '阿博喜欢留对子做刻子，尤其重视字牌。'],
      skill: ['Pungs and honors', '擅碰字牌', '擅碰字牌']
    },
    lin: {
      name: ['Lin', '阿琳', '阿琳'],
      style: ['The Purist', '專攻一色', '专攻一色'],
      description: ['Lin commits to the strongest suit in her hand and works toward a flush.', '阿琳偏好手牌中最強的一門，專攻一色牌型。', '阿琳偏好手牌中最强的一门，专攻一色牌型。'],
      skill: ['Flush building', '擅組一色', '擅组一色']
    }
  };

  const sections = [
    {
      id: 'tiles',
      title: ['Tiles and setup', '牌張與開局', '牌张与开局'],
      paragraphs: [
        [
          'Four players use 136 tiles. Characters, bamboo, and dots each run from 1 to 9. The honors are four winds and three dragons. Each tile appears four times. Flower and season tiles are left out of this variant.',
          '四人使用 136 張牌。萬子、索子、筒子各有一至九，字牌包括四種風牌及三種三元牌，每款牌各有四張。這個玩法省略花牌和季節牌。',
          '四人使用 136 张牌。万子、条子、筒子各有一至九，字牌包括四种风牌和三种三元牌，每种牌各有四张。这个玩法省略花牌和季节牌。'
        ],
        [
          'The dealer starts with 14 tiles and takes the first turn. Everyone else starts with 13. Turns proceed counterclockwise from East to South, West, and North. The prevailing wind is always East.',
          '莊家有 14 張牌，先行牌。其餘各家有 13 張，依東、南、西、北的次序逆時針輪流出牌。圈風固定為東。',
          '庄家有 14 张牌，先行牌。其余各家有 13 张，按东、南、西、北的顺序逆时针轮流出牌。圈风固定为东。'
        ],
        [
          'You start as the East dealer. The dealer stays after winning or drawing the hand. Otherwise the deal passes to the next player, who becomes the new East. The other seat winds rotate accordingly.',
          '第一局由你坐東做莊。莊家食糊或流局時連莊，其他情況由下家接莊並坐東。其餘門風亦隨之輪轉。',
          '第一局由你坐东做庄。庄家胡牌或流局时连庄，其他情况由下家接庄并坐东。其余门风也随之轮转。'
        ]
      ]
    },
    {
      id: 'turn',
      title: ['Draw and discard', '摸牌與打牌', '摸牌与打牌'],
      paragraphs: [
        [
          'On your turn, draw from the wall. You can discard one tile, declare a kong, or win if your hand qualifies. Four matching tiles in your hand form a concealed kong. You can also add a fourth tile to an exposed pung. To declare any kong, the wall must have a replacement tile. Draw it from the back.',
          '輪到你時，從牌牆摸一張牌，再選一張打出，亦可在符合條件時開槓或食糊。手上有四張相同的牌可開暗槓，有第四張牌也可將已碰的牌加槓。牌牆有餘牌才可開槓，開槓後從牆尾補一張。',
          '轮到你时，从牌墙摸一张牌，再选一张打出，也可在符合条件时开杠或胡牌。手中有四张相同的牌可开暗杠，有第四张牌也可将已碰的牌加杠。牌墙有余牌才可开杠，开杠后从墙尾补一张。'
        ],
        [
          'When a required draw cannot be made because the wall is empty, the hand ends in a draw.',
          '需要摸牌而牌牆已空時，本局流局。',
          '需要摸牌而牌墙已空时，本局流局。'
        ]
      ]
    },
    {
      id: 'claims',
      title: ['Claim a discard', '吃、碰、槓與食糊', '吃、碰、杠与胡牌'],
      paragraphs: [
        [
          'A chow uses three consecutive numbers in one suit. Only the next player may chow the latest discard. Any opponent may pung with two matching tiles or declare a kong with three. Show the claimed set, then discard. A kong also gives you a replacement draw before you discard.',
          '吃牌要湊成同一花色的三張連號牌，只有下家可以吃。任何一家手上有兩張相同的牌都可碰，有三張則可開明槓。吃、碰或槓後把牌組亮出，然後打出一張牌。開槓須先補牌。',
          '吃牌要凑成同一花色的三张连续牌，只有下家可以吃。任何一家手中有两张相同的牌都可碰，有三张则可开明杠。吃、碰或杠后把牌组亮出，再打出一张牌。开杠须先补牌。'
        ],
        [
          'A win takes priority over a pung or kong, which take priority over a chow. For claims of equal priority, the first eligible player in turn order gets the tile. There is one winner per hand. This variant omits robbing the kong.',
          '食糊優先於碰和槓，碰和槓優先於吃。同一優先級以出牌者之後最先輪到的一家為準。每局只設一位勝者，此玩法省略搶槓。',
          '胡牌优先于碰和杠，碰和杠优先于吃。同一优先级以出牌者之后最先轮到的一家为准。每局只有一位胜者，此玩法省略抢杠。'
        ]
      ]
    },
    {
      id: 'winning',
      title: ['Build a winning hand', '食糊牌型', '胡牌牌型'],
      paragraphs: [
        [
          'Win with four sets and a pair, or seven distinct concealed pairs. A set can be a chow, pung, or kong. Seven pairs uses seven different tile types. You may win by drawing the final tile yourself or by claiming it from another player’s discard.',
          '湊成四組面子加一對將眼，或七種不同的門前對子，即可食糊。面子可以是順子、刻子或槓。最後一張牌可由自己摸入，也可由別家打出。',
          '凑成四组面子加一对将牌，或七种不同的门前对子，即可胡牌。面子可以是顺子、刻子或杠。最后一张牌可以自己摸进，也可以由其他玩家打出。'
        ],
        [
          'Turn on Allow chicken hands in Settings to allow 0-fan wins. With the switch off, a complete hand needs at least 1 fan. Self-draw earns 1 fan.',
          '在設定開啟「允許雞糊」，即可零番食糊。關閉後，完整牌型至少要有 1 番才可食糊。自摸得 1 番。',
          '在设置中开启“允许鸡胡”，即可零番胡牌。关闭后，完整牌型至少要有 1 番才可胡牌。自摸得 1 番。'
        ]
      ]
    }
  ];

  const patterns = [
    ['chicken', 0, ['A complete hand with no scoring bonuses.', '完整牌型，沒有加番。', '完整牌型，没有加番。']],
    ['selfDraw', 1, ['You draw your own winning tile.', '自己摸入食糊的一張牌。', '自己摸进胡牌的一张牌。']],
    ['allPungs', 3, ['Four pungs or kongs and a pair.', '四組刻子或槓，加一對將眼。', '四组刻子或杠，加一对将牌。']],
    ['halfFlush', 3, ['Tiles from one suit with honors.', '全手只用一門花色，外加字牌。', '全手只用一门花色，外加字牌。']],
    ['fullFlush', 6, ['Every tile belongs to the same numbered suit.', '全手都是同一門數牌。', '全手都是同一门数牌。']],
    ['sevenPairs', 4, ['Seven distinct concealed pairs.', '門前七種不同的對子。', '门前七种不同的对子。']],
    ['dragonPung', 1, ['Awarded for each pung or kong of red, green, or white dragons.', '中、發、白的刻子或槓，每組各計一次。', '中、发、白的刻子或杠，每组各计一次。'], 'dragon'],
    ['seatWind', 1, ['A pung or kong matching your seat wind.', '與自己座位風相同的刻子或槓。', '与自己座位风相同的刻子或杠。']],
    ['roundWind', 1, ['A pung or kong of East. It can also score for seat wind.', '東風刻子或槓。門風同為東風時，可同時計番。', '东风刻子或杠。门风同为东风时，可同时计番。']],
    ['kongDraw', 1, ['Win on the replacement tile after declaring a kong.', '開槓後補入的牌剛好食糊。', '开杠后补进的牌刚好胡牌。']]
  ];

  const handDescriptions = {
    chicken: [
      'A discarded North completes the pair alongside four chows. With chicken hands allowed, this 0-fan win earns 3 points from the discarder.',
      '別家打出的北風湊成對子，配上四組順子。允許雞糊時，這副零番牌可食糊，由出銃者付 3 分。',
      '别家打出的北风凑成对子，配上四组顺子。允许鸡胡时，这副零番牌可胡牌，由放铳者付 3 分。'
    ],
    selfDraw: [
      'Draw a Green Dragon to complete the pair. Self-draw earns 1 fan, so each opponent pays 2 points.',
      '摸到發財湊成對子。自摸得 1 番，其他三家各付 2 分。',
      '摸到发财凑成对子。自摸得 1 番，其他三家各付 2 分。'
    ],
    allPungs: [
      'A discarded West completes the pair. All four sets are pungs, earning 3 fan.',
      '別家打出的西風湊成對子。全手四組面子都是刻子，得 3 番。',
      '别家打出的西风凑成对子。全手四组面子都是刻子，得 3 番。'
    ],
    halfFlush: [
      'A discarded Red Dragon completes the pair. Four character chows plus the dragon pair earn 3 fan.',
      '別家打出的紅中湊成對子。四組萬子順子配一對字牌，得 3 番。',
      '别家打出的红中凑成对子。四组万子顺子配一对字牌，得 3 番。'
    ],
    fullFlush: [
      'A discarded 9 Bamboo completes the pair. All 14 tiles are bamboo, earning 6 fan.',
      '別家打出的九索湊成對子。全手 14 張牌都是索子，得 6 番。',
      '别家打出的九条凑成对子。全手 14 张牌都是条子，得 6 番。'
    ],
    sevenPairs: [
      'A discarded Red Dragon completes the seventh pair. The seven distinct pairs earn 4 fan.',
      '別家打出的紅中湊成第七對。七對各用不同款的牌，得 4 番。',
      '别家打出的红中凑成第七对。七对各用不同种类的牌，得 4 番。'
    ],
    dragon: [
      'A discarded North completes the pair. A pung of Red Dragons earns 1 fan.',
      '別家打出的北風湊成對子。紅中刻子得 1 番。',
      '别家打出的北风凑成对子。红中刻子得 1 番。'
    ],
    seatWind: [
      'A discarded Green Dragon completes the pair. The South pung matches the winner’s seat wind and earns 1 fan.',
      '別家打出的發財湊成對子。南風刻子與勝者的門風相同，得 1 番。',
      '别家打出的发财凑成对子。南风刻子与胜者的门风相同，得 1 番。'
    ],
    roundWind: [
      'A discarded West completes the pair. The East pung matches the prevailing wind and earns 1 fan.',
      '別家打出的西風湊成對子。東風刻子與圈風相同，得 1 番。',
      '别家打出的西风凑成对子。东风刻子与圈风相同，得 1 番。'
    ],
    kongDraw: [
      'After a 9 Dots kong, the replacement North completes the pair. The kong draw and self-draw earn 1 fan each, for 2 fan.',
      '開九筒槓後補到北風，湊成對子。槓上開花和自摸各得 1 番，共 2 番。',
      '开九筒杠后补到北风，凑成对子。杠上开花和自摸各得 1 番，共 2 番。'
    ]
  };

  const scoring = {
    title: ['Fan and payouts', '計番與結算', '计番与结算'],
    intro: [
      'Add qualifying fan and cap the total at 8. If multiple arrangements of the winning hand qualify, use the one that earns the most fan. The base payment is 2 raised to the power of the fan total. On a self-draw, each of the three opponents pays the base. On a discard win, the discarder pays three times the base. Kongs carry no separate payment.',
      '將符合條件的番數相加，上限為 8 番。手牌可分成多種食糊牌型時，採用番數最高的組合。基本分是 2 的番數次方。自摸時，其他三家各付一份基本分。食出銃時，出銃者獨付三倍基本分。開槓沒有額外結算。',
      '将符合条件的番数相加，上限为 8 番。手牌可以组成多种胡牌牌型时，采用番数最高的组合。基本分是 2 的番数次方。自摸时，其他三家各付一份基本分。点炮胡牌时，放铳者独付三倍基本分。开杠没有额外结算。'
    ],
    columns: [['Pattern', '牌型', '牌型'], ['Condition', '條件', '条件'], ['Fan', '番數', '番数']],
    examplesTitle: ['Example winning hands', '食糊牌型示例', '胡牌牌型示例'],
    examplesIntro: [
      'The gold outline marks the winning tile. Every example shows a South-seat winner in the East round.',
      '金色外框標出食糊的一張牌。以下例子都是東風圈，由南家食糊。',
      '金色边框标出胡牌的一张牌。以下示例都是东风圈，由南家胡牌。'
    ],
    exampleLabel: ['Example of {pattern}', '「{pattern}」示例', '“{pattern}”示例'],
    exampleTitle: ['Scoring examples', '計分例子', '计分示例'],
    example: [
      'A self-drawn half flush gives 3 + 1 = 4 fan. The base is 2⁴ = 16 points, so the winner collects 48 points. Each opponent pays 16.',
      '混一色自摸得 3 + 1 = 4 番。基本分為 2⁴ = 16 分，其他三家各付 16 分，勝者共得 48 分。',
      '混一色自摸得 3 + 1 = 4 番。基本分为 2⁴ = 16 分，其他三家各付 16 分，胜者共得 48 分。'
    ],
    discardExample: [
      'An all-pungs hand with no other bonuses wins from a discard at 3 fan. The base is 2³ = 8 points, so the discarder alone pays 24 points.',
      '對對糊食出銃且沒有其他加番時，得 3 番。基本分為 2³ = 8 分，出銃者獨付 24 分。',
      '碰碰胡点炮且没有其他加番时，得 3 番。基本分为 2³ = 8 分，放铳者独付 24 分。'
    ]
  };

  const dragonNames = [['Red Dragon', '紅中', '红中'], ['Green Dragon', '發財', '发财'], ['White Dragon', '白板', '白板']];
  const windNames = [['East Wind', '東風', '东风'], ['South Wind', '南風', '南风'], ['West Wind', '西風', '西风'], ['North Wind', '北風', '北风']];
  const suitNames = [['Characters', '萬', '万'], ['Bamboo', '索', '条'], ['Dots', '筒', '筒']];
  const chineseNumbers = '一二三四五六七八九';

  for (const [position, language] of languages.entries()) {
    const translations = localized[language];
    for (const [key, values] of Object.entries(common)) translations[key] = values[position];
    translations.npc = Object.fromEntries(Object.entries(npc).map(([id, info]) => [
      id, Object.fromEntries(Object.entries(info).map(([key, values]) => [key, values[position]]))
    ]));
    translations.rulesData = {
      title: ['Rules & scoring', '規則與計番', '规则与计番'][position],
      intro: [
        'Play the Jade Table house rules for Guangdong Mahjong. Learn how to draw and claim tiles, build a winning hand, and calculate the payout.',
        '翠玉牌桌採用以下廣東麻將玩法。了解如何摸牌與吃碰槓、湊成食糊牌型，以及計番和結算。',
        '翠玉牌桌采用以下广东麻将玩法。了解如何摸牌与吃碰杠、凑成胡牌牌型，以及计番和结算。'
      ][position],
      sections: sections.map((section) => ({
        id: section.id,
        title: section.title[position],
        paragraphs: section.paragraphs.map((paragraph) => paragraph[position])
      })),
      scoring: {
        id: 'scoring',
        title: scoring.title[position],
        intro: scoring.intro[position],
        columns: scoring.columns.map((column) => column[position]),
        rows: patterns.map(([key, fan, condition]) => [translations[key], condition[position], fan]),
        examplesTitle: scoring.examplesTitle[position],
        examplesIntro: scoring.examplesIntro[position],
        winningTile: translations.winningTile,
        examples: patterns.map(([key, , , id = key]) => ({
          id,
          label: scoring.exampleLabel[position].replace('{pattern}', translations[key]),
          description: handDescriptions[id][position]
        })),
        exampleTitle: scoring.exampleTitle[position],
        example: scoring.example[position],
        discardExample: scoring.discardExample[position]
      }
    };
  }

  function translate(language, key, values = {}) {
    const template = localized[language]?.[key] ?? localized.en[key] ?? key;
    return typeof template === 'string' ? template.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match) : template;
  }

  function tileLabel(language, tile) {
    const position = Math.max(0, languages.indexOf(language));
    if (!Number.isInteger(tile) || tile < 0 || tile > 33) return '';
    if (tile >= 31) return dragonNames[tile - 31][position];
    if (tile >= 27) return windNames[tile - 27][position];
    const suit = suitNames[Math.floor(tile / 9)][position];
    const rank = tile % 9;
    return position === 0 ? `${rank + 1} ${suit}` : `${chineseNumbers[rank]}${suit}`;
  }

  scope.MahjongLocale = Object.assign(localized, { languages, translate, tileLabel });
})(globalThis);
