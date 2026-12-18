// Aurora Post — renders the polar post-office table, cards, lanes and overlays.
'use strict';
var AuroraPost = window.AuroraPost || (window.AuroraPost = {});

AuroraPost.postagePips = function postagePips(current, maximum) {
  let pips = '';
  for (let i = 0; i < maximum; i += 1) {
    pips += '<span class="pip' + (i < current ? ' on' : '') + '"></span>';
  }
  return pips;
};

AuroraPost.cardHtml = function cardHtml(card, options) {
  const opts = options || {};
  const suit = AuroraPost.Config.suits[card.suit];
  const classes = ['card', 'suit-' + card.suit];
  if (opts.mini) classes.push('mini');
  if (opts.selected) classes.push('selected');
  if (opts.unaffordable) classes.push('unaffordable');
  if (opts.fresh) classes.push('fresh');
  const pips = AuroraPost.postagePips(card.cost, 3);
  const keyHint = opts.keyHint ? '<span class="key-hint">' + opts.keyHint + '</span>' : '';
  return '<button type="button" class="' + classes.join(' ') + '" data-hand-index="' + (opts.handIndex ?? '') +
    '" style="--suit:' + suit.color + ';--suit-soft:' + suit.soft + ';--deal:' + (opts.dealIndex || 0) +
    '" aria-label="' + AuroraPost.cardFaceLabel(card) + '">' +
    '<span class="card-top"><span class="card-value">' + card.value + '</span>' +
    '<span class="card-cost" title="Postage cost">' + pips + '</span></span>' +
    '<span class="card-icon">' + AuroraPost.suitIcon(card.suit, opts.mini ? 19 : 33) + '</span>' +
    '<span class="card-name">' + card.name + '</span>' +
    (opts.mini ? '' : '<span class="card-effect">' + card.effect + '</span>') +
    '<span class="card-suit">' + suit.label + '</span>' + keyHint + '</button>';
};

AuroraPost.cardBackHtml = function cardBackHtml(index) {
  return '<span class="card-back" style="--deal:' + index + '" aria-hidden="true">' +
    AuroraPost.suitIcon('snow', 22) + '</span>';
};

AuroraPost.totalChip = function totalChip(label, cards, target, fogged, previewCard) {
  const shown = previewCard ? cards.concat([previewCard]) : cards;
  const state = AuroraPost.laneState(shown, target);
  const text = fogged && !previewCard ? '?' : String(state.total);
  const previewMark = previewCard ? ' preview' : '';
  return '<span class="total-chip ' + state.kind + previewMark + '">' + label + ' <strong>' + text +
    '</strong></span>';
};

AuroraPost.laneHtml = function laneHtml(state, ui, laneIndex) {
  const lane = state.lanes[laneIndex];
  const target = state.targets[laneIndex];
  const tide = state.tide[laneIndex];
  const tideText = tide > 0 ? '▲ +1' : tide < 0 ? '▼ −1' : '● steady';
  const activeCard = ui.previewCard || (ui.selected !== null ? state.player.hand[ui.selected] : null);
  const canPreview = activeCard && activeCard.cost <= state.player.postage;
  const freshUids = new Set(state.lastPlays.slice(-2).map((play) => play.uid));
  const miniCards = (cards) => cards.length
    ? cards.map((card) => AuroraPost.cardHtml(card, { mini: true, fresh: freshUids.has(card.uid) })).join('')
    : '<span class="empty-lane">no parcels yet</span>';
  const intentHere = state.postmaster.intent && state.postmaster.intent.laneIndex === laneIndex;
  return '<section class="lane' + (intentHere ? ' intent-target' : '') + '" data-lane-index="' + laneIndex +
    '" aria-label="' + AuroraPost.Config.laneNames[laneIndex] + '">' +
    '<header class="lane-head"><span class="lane-name">' + AuroraPost.Config.laneNames[laneIndex] +
    ' <kbd>' + 'QWE'[laneIndex] + '</kbd></span>' +
    '<span class="lane-target">TARGET <strong>' + target + '</strong> <em>' + tideText + '</em></span></header>' +
    '<div class="lane-row postmaster-row">' + miniCards(lane.postmaster) + '</div>' +
    '<div class="lane-totals">' +
    AuroraPost.totalChip('POST', lane.postmaster, target, state.fogOnPostmaster, null) +
    '<span class="versus">vs</span>' +
    AuroraPost.totalChip('YOU', lane.player, target, state.fogOnPlayer, canPreview ? activeCard : null) +
    '</div>' +
    '<div class="lane-row player-row">' + miniCards(lane.player) + '</div>' +
    (intentHere ? '<div class="intent-arrow">▼ his next card lands here</div>' : '<div class="intent-arrow quiet">·</div>') +
    '</section>';
};

AuroraPost.comboPanelHtml = function comboPanelHtml() {
  return '<aside class="combo-panel"><h3>COMBOS</h3>' +
    '<p><b>Pair Postage</b> — same suit twice in a lane: <strong>+2 total</strong></p>' +
    '<p><b>Ribbon Run</b> — 3 suits in sequence: <strong>+1 Postage</strong></p>' +
    '<p><b>Perfect Parcel</b> — exact target with 3 suits: <strong>double damage</strong></p></aside>';
};

AuroraPost.duelistPlate = function duelistPlate(state, side) {
  const duelist = state[side];
  const name = side === 'player' ? 'YOU · Fox Courier' : 'POSTMASTER · Bear';
  const shield = duelist.shield > 0 ? ' <span class="shield">🛡 ' + duelist.shield + '</span>' : '';
  return '<div class="plate ' + side + '"><div class="plate-name">' + name + '</div>' +
    '<div class="plate-stats"><span class="hearts">♥ ' + duelist.hearts + '</span>' +
    '<span class="score">Score ' + duelist.score + '</span>' + shield + '</div>' +
    '<div class="plate-postage">Postage ' + AuroraPost.postagePips(duelist.postage, 6) +
    ' <b>' + duelist.postage + '</b></div>' +
    '<div class="plate-deck">Deck ' + duelist.deck.pile.draw.length + ' · Discard ' +
    duelist.deck.pile.discard.length + '</div></div>';
};

AuroraPost.intentHtml = function intentHtml(state) {
  const intent = state.postmaster.intent;
  if (!intent) {
    return '<div class="intent-box"><span class="intent-label">HIS INTENT</span>' +
      '<span class="intent-none">No Postage — he must wait</span></div>';
  }
  const laneName = AuroraPost.Config.laneNames[intent.laneIndex];
  return '<div class="intent-box"><span class="intent-label">HIS INTENT → ' + laneName + '</span>' +
    AuroraPost.cardHtml(intent.card, { mini: true }) +
    '<span class="intent-note">Counter it, outbid it,<br>or let him bust.</span></div>';
};

AuroraPost.renderTable = function renderTable(state, ui) {
  const root = document.getElementById('table');
  const hand = state.player.hand.map((card, index) => AuroraPost.cardHtml(card, {
    handIndex: index,
    dealIndex: index,
    selected: ui.selected === index,
    unaffordable: card.cost > state.player.postage,
    keyHint: String(index + 1),
  })).join('');
  const backs = state.postmaster.hand.map((card, index) => AuroraPost.cardBackHtml(index)).join('');
  const logLines = state.log.slice(-3).map((line) => '<li>' + line + '</li>').join('');
  root.innerHTML =
    '<header class="topbar"><div class="brand">' + AuroraPost.reindeerArt() +
    '<div><h1>AURORA POST</h1><p>Reindeer Courier Card Duel</p></div></div>' +
    '<div class="round-box">ROUND <strong>' + state.round + '</strong><span>' +
    AuroraPost.Config.difficulties[state.difficulty].label + ' shift</span></div>' +
    '<div class="top-score"><span>YOU <b>' + state.player.score + '</b></span><em>score</em>' +
    '<span>POSTMASTER <b>' + state.postmaster.score + '</b></span></div>' +
    '<nav class="top-buttons"><button type="button" data-action="help">H Help</button>' +
    '<button type="button" data-action="pause">P Pause</button>' +
    '<button type="button" data-action="mute">' + (state.muted ? 'M Unmute' : 'M Mute') + '</button></nav></header>' +
    '<div class="banner" role="status">' + state.banner + '</div>' +
    '<main class="arena">' +
    '<div class="rail left-rail">' + AuroraPost.foxArt() + AuroraPost.duelistPlate(state, 'player') +
    AuroraPost.comboPanelHtml() + '</div>' +
    '<div class="centre">' +
    '<div class="opponent-strip"><span class="strip-label">His hand</span><div class="backs">' + backs +
    '</div>' + AuroraPost.intentHtml(state) + '</div>' +
    '<div class="lanes">' + [0, 1, 2].map((index) => AuroraPost.laneHtml(state, ui, index)).join('') + '</div>' +
    '</div>' +
    '<div class="rail right-rail">' + AuroraPost.bearArt(false) + AuroraPost.duelistPlate(state, 'postmaster') +
    '<ul class="log">' + logLines + '</ul>' +
    '<button type="button" class="end-round" data-action="end-round">END ROUND <kbd>Space</kbd></button></div>' +
    '</main>' +
    '<footer class="hand-zone"><div class="hand-label">Your hand — click a card, then a route' +
    '<span>Keys 1–6 pick · Q/W/E deliver · R restart</span></div>' +
    '<div class="hand">' + hand + '</div></footer>';
};

AuroraPost.fanCardsHtml = function fanCardsHtml() {
  const definitions = AuroraPost.buildDeckDefinitions();
  const picks = ['stamp-7', 'snow-5', 'ribbon-8', 'bell-9']
    .map((id) => definitions.find((card) => card.id === id));
  return '<div class="fan">' + picks.map((card, index) =>
    '<div class="fan-slot" style="--fan:' + (index - 1.5) + '">' +
    AuroraPost.cardHtml(card, {}) + '</div>').join('') + '</div>';
};

AuroraPost.renderOverlay = function renderOverlay(state, ui) {
  const root = document.getElementById('overlay');
  if (state.helpOpen) {
    root.innerHTML = '<div class="overlay-card help-card"><h2>How the night shift works</h2>' +
      '<p>Play cards onto three snowy routes. Each route has a target that shifts every round.</p>' +
      '<p>Finish <b>under</b> the target but above the Postmaster to win the route. Land <b>exactly</b> ' +
      'on it for a Perfect Delivery. Go <b>over</b> and you bust: 3 damage to yourself.</p>' +
      '<p>Tied routes stay moored for next round. His next card is always face-up — counter it.</p>' +
      '<p>Combos: same-suit pair +2 total · three suits in sequence refunds Postage · ' +
      'exact with three suits doubles damage.</p>' +
      '<p class="keys">1–6 pick card · Q/W/E route · Space end round · R restart · M mute · P pause · H help</p>' +
      '<button type="button" class="big-button" data-action="help">Back to the table</button></div>';
    root.className = 'overlay show';
    return;
  }
  if (state.paused && state.screen === 'play') {
    root.innerHTML = '<div class="overlay-card"><h2>Paused</h2><p>The aurora waits.</p>' +
      '<button type="button" class="big-button" data-action="pause">Resume (P)</button></div>';
    root.className = 'overlay show';
    return;
  }
  if (state.screen === 'title') {
    const difficultyButtons = Object.keys(AuroraPost.Config.difficulties).map((key) => {
      const level = AuroraPost.Config.difficulties[key];
      return '<button type="button" class="difficulty' + (ui.difficulty === key ? ' chosen' : '') +
        '" data-difficulty="' + key + '"><b>' + level.label + '</b><span>' + level.note + '</span></button>';
    }).join('');
    root.innerHTML = '<div class="overlay-card title-card">' +
      '<div class="title-animals">' + AuroraPost.foxArt() + AuroraPost.bearArt(false) + '</div>' +
      '<h2 class="game-title">AURORA POST</h2><p class="game-subtitle">Reindeer Courier Card Duel</p>' +
      '<p class="rules">Deliver cards to 3 snowy routes — beat his total, never pass the target.<br>' +
      'Exact target = Perfect Delivery. Over = bust. His next card is always face-up.<br>' +
      'Pair suits, run sequences, and empty his 32 hearts before he empties yours.</p>' +
      '<div class="difficulties">' + difficultyButtons + '</div>' +
      '<button type="button" class="big-button start-button" data-action="start">START THE SHIFT</button>' +
      AuroraPost.fanCardsHtml() + '</div>';
    root.className = 'overlay show title-overlay';
    return;
  }
  if (state.screen === 'win' || state.screen === 'loss') {
    const won = state.screen === 'win';
    root.innerHTML = '<div class="overlay-card end-card ' + state.screen + '">' +
      '<div class="end-animals">' + (won ? AuroraPost.foxArt() : AuroraPost.bearArt(true)) + '</div>' +
      '<h2>' + (won ? 'ALL PARCELS DELIVERED!' : 'THE ROUTE GOES DARK') + '</h2>' +
      '<p>' + (won
        ? 'The Postmaster stamps your route card: PERFECT. Aurora lights over the whole harbour.'
        : 'The Postmaster locks the office and dims the lamps. The parcels will wait for dawn.') + '</p>' +
      '<div class="end-stats"><span>Final score <b>' + state.player.score + ' — ' + state.postmaster.score + '</b></span>' +
      '<span>Rounds <b>' + state.round + '</b></span>' +
      '<span>Perfect deliveries <b>' + state.stats.perfect + '</b></span>' +
      '<span>Hearts left <b>♥ ' + state.player.hearts + ' vs ♥ ' + state.postmaster.hearts + '</b></span></div>' +
      '<button type="button" class="big-button" data-action="restart">' +
      (won ? 'PLAY AGAIN' : 'RETRY THE ROUTE') + '</button></div>' +
      (won ? '<div class="confetti" aria-hidden="true">' +
        Array.from({ length: 36 }, (_, i) => '<i style="--i:' + i + '"></i>').join('') + '</div>' : '');
    root.className = 'overlay show';
    return;
  }
  root.innerHTML = '';
  root.className = 'overlay';
};
