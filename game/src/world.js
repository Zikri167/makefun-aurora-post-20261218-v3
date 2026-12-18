// Aurora Post — duel state machine: rounds, plays, specials, resolution, endings.
'use strict';
var AuroraPost = window.AuroraPost || (window.AuroraPost = {});

AuroraPost.createGame = function createGame(seed, difficulty) {
  const random = AuroraPost.makeRandom(seed);
  const level = AuroraPost.Config.difficulties[difficulty] || AuroraPost.Config.difficulties.brisk;
  const state = {
    seed,
    difficulty: difficulty || 'brisk',
    random,
    screen: 'title',
    round: 1,
    targets: AuroraPost.Config.laneTargets.slice(),
    tide: [0, 1, 0],
    lanes: [0, 1, 2].map(() => ({ player: [], postmaster: [] })),
    player: {
      hearts: AuroraPost.Config.playerHearts, score: 0, postage: AuroraPost.Config.postageStart,
      hand: [], deck: AuroraPost.makeDeck(random), shield: 0, bonusPostage: 0,
    },
    postmaster: {
      hearts: level.postmasterHearts, score: 0, postage: AuroraPost.Config.postageStart,
      hand: [], deck: AuroraPost.makeDeck(random), shield: 0, bonusPostage: 0, intent: null,
    },
    fogOnPostmaster: false,
    fogOnPlayer: false,
    banner: 'Deliver closer to the target than the Postmaster — never over it.',
    log: ['The night shift begins. Three routes, three targets.'],
    runClaimed: new Set(),
    lastPlays: [],
    stats: { perfect: 0, busts: 0, combos: 0, cardsPlayed: 0 },
    paused: false,
    helpOpen: false,
    muted: false,
  };
  state.player.deck.drawUpTo(state.player.hand, AuroraPost.Config.handSize);
  state.postmaster.deck.drawUpTo(state.postmaster.hand, AuroraPost.Config.handSize);
  state.postmaster.intent = AuroraPost.choosePostmasterIntent(state);
  return state;
};

AuroraPost.pushLog = function pushLog(state, line) {
  state.log.push(line);
  if (state.log.length > 6) state.log.splice(0, state.log.length - 6);
};

AuroraPost.sideLabel = function sideLabel(side) {
  return side === 'player' ? 'You' : 'Postmaster';
};

AuroraPost.applySpecial = function applySpecial(state, side, card, laneIndex) {
  const me = state[side];
  const foe = side === 'player' ? state.postmaster : state.player;
  if (card.special === 'fog') {
    if (side === 'player') state.fogOnPostmaster = true;
    else state.fogOnPlayer = true;
    AuroraPost.pushLog(state, 'Fog Parcel hides ' + (side === 'player' ? 'his' : 'your') + ' lane totals.');
  } else if (card.special === 'shift') {
    const total = AuroraPost.laneTotal(state.lanes[laneIndex][side]);
    const before = state.targets[laneIndex];
    const direction = total < before ? -1 : total > before ? 1 : 0;
    state.targets[laneIndex] = Math.max(
      AuroraPost.Config.targetFloor,
      Math.min(AuroraPost.Config.targetCeiling, before + direction * 2),
    );
    AuroraPost.pushLog(state, 'Aurora Shift moves ' + AuroraPost.Config.laneNames[laneIndex] +
      ' target ' + before + ' → ' + state.targets[laneIndex] + '.');
  } else if (card.special === 'steal') {
    const taken = Math.min(1, foe.postage);
    foe.postage -= taken;
    me.postage = Math.min(AuroraPost.Config.postageMax + 2, me.postage + taken);
    if (me.hand.length > 0) {
      const swapped = me.hand.splice(state.random.nextInt(me.hand.length), 1)[0];
      me.deck.discardAll([swapped]);
      me.deck.drawUpTo(me.hand, AuroraPost.Config.handSize);
    }
    AuroraPost.pushLog(state, AuroraPost.sideLabel(side) + ' borrowed ' + taken + ' Postage and swapped a card.');
  } else if (card.special === 'express') {
    me.postage = Math.min(AuroraPost.Config.postageMax + 2, me.postage + 2);
    AuroraPost.pushLog(state, 'Reindeer Express: +2 Postage for ' + AuroraPost.sideLabel(side).toLowerCase() + '.');
  } else if (card.special === 'shield') {
    me.shield += 4;
    AuroraPost.pushLog(state, 'Gift Wrap shields ' + AuroraPost.sideLabel(side).toLowerCase() + ' for 4.');
  } else if (card.special === 'save') {
    AuroraPost.pushLog(state, 'Second Stamp waits: a bust by 1 will count exact.');
  }
};

AuroraPost.checkCombos = function checkCombos(state, side, laneIndex) {
  const cards = state.lanes[laneIndex][side];
  const pairBonus = AuroraPost.pairBonusFor(cards);
  if (pairBonus > 0) {
    state.banner = 'PAIR POSTAGE! Same-suit pair adds +' + pairBonus + ' on ' +
      AuroraPost.Config.laneNames[laneIndex] + '.';
  }
  const key = side + ':' + laneIndex + ':' + state.round;
  if (AuroraPost.hasRun(cards) && !state.runClaimed.has(key)) {
    state.runClaimed.add(key);
    state[side].postage = Math.min(AuroraPost.Config.postageMax + 2, state[side].postage + 1);
    state[side].score += 2;
    if (side === 'player') state.stats.combos += 1;
    state.banner = 'RIBBON RUN! Three suits in sequence: +1 Postage, +2 score.';
    AuroraPost.pushLog(state, 'Ribbon Run on ' + AuroraPost.Config.laneNames[laneIndex] + ' refunds 1 Postage.');
  }
};

AuroraPost.playCard = function playCard(state, side, handIndex, laneIndex) {
  const me = state[side];
  const card = me.hand[handIndex];
  if (!card || state.screen !== 'play') return null;
  if (card.cost > me.postage) return null;
  me.hand.splice(handIndex, 1);
  me.postage -= card.cost;
  state.lanes[laneIndex][side].push(card);
  state.lastPlays.push({ side, uid: card.uid, laneIndex });
  if (side === 'player') state.stats.cardsPlayed += 1;
  AuroraPost.pushLog(state, AuroraPost.sideLabel(side) + ' played ' + card.name + ' (' + card.value +
    ') to ' + AuroraPost.Config.laneNames[laneIndex] + '.');
  if (card.special) AuroraPost.applySpecial(state, side, card, laneIndex);
  AuroraPost.checkCombos(state, side, laneIndex);
  me.deck.drawUpTo(me.hand, AuroraPost.Config.handSize);
  const laneState = AuroraPost.laneState(state.lanes[laneIndex][side], state.targets[laneIndex]);
  if (laneState.kind === 'exact') {
    state.banner = (side === 'player' ? 'PERFECT DELIVERY brewing' : 'His perfect delivery brewing') +
      ' on ' + AuroraPost.Config.laneNames[laneIndex] + ' — exactly ' + state.targets[laneIndex] + '!';
  } else if (laneState.kind === 'bust') {
    state.banner = (side === 'player' ? 'BUST!' : 'He busts!') + ' ' + laneState.total +
      ' over target ' + state.targets[laneIndex] + ' on ' + AuroraPost.Config.laneNames[laneIndex] + '.';
  }
  return card;
};

AuroraPost.postmasterTurn = function postmasterTurn(state) {
  const intent = state.postmaster.intent;
  if (!intent) {
    AuroraPost.pushLog(state, 'The Postmaster has no Postage left and waits.');
    return null;
  }
  const handIndex = state.postmaster.hand.findIndex((card) => card.uid === intent.card.uid);
  const played = handIndex >= 0
    ? AuroraPost.playCard(state, 'postmaster', handIndex, intent.laneIndex)
    : null;
  state.postmaster.intent = AuroraPost.choosePostmasterIntent(state);
  return played;
};

AuroraPost.playerPlay = function playerPlay(state, handIndex, laneIndex) {
  const played = AuroraPost.playCard(state, 'player', handIndex, laneIndex);
  if (!played) return null;
  AuroraPost.postmasterTurn(state);
  return played;
};

AuroraPost.applyDamage = function applyDamage(state, side, amount) {
  const target = state[side];
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const dealt = amount - blocked;
  target.hearts = Math.max(0, target.hearts - dealt);
  return { dealt, blocked };
};

AuroraPost.endRound = function endRound(state) {
  if (state.screen !== 'play') return [];
  AuroraPost.postmasterTurn(state);
  const results = [];
  let headline = '';
  for (let laneIndex = 0; laneIndex < 3; laneIndex += 1) {
    const lane = state.lanes[laneIndex];
    const result = AuroraPost.resolveLane(lane.player, lane.postmaster, state.targets[laneIndex]);
    results.push(result);
    if (result.playerKind === 'exact' && result.postmasterKind !== 'exact') {
      state.stats.perfect += 1;
      state.player.bonusPostage += 1;
      if (lane.player.some((card) => card.suit === 'snow')) state.player.bonusPostage += 1;
    }
    if (result.postmasterKind === 'exact' && result.playerKind !== 'exact') {
      state.postmaster.bonusPostage += 1;
      if (lane.postmaster.some((card) => card.suit === 'snow')) state.postmaster.bonusPostage += 1;
    }
    if (result.playerKind === 'bust') state.stats.busts += 1;
    const toPostmaster = AuroraPost.applyDamage(state, 'postmaster', result.damageToPostmaster);
    const toPlayer = AuroraPost.applyDamage(state, 'player', result.damageToPlayer);
    state.player.score += toPostmaster.dealt + (result.playerKind === 'exact' ? 5 : 0);
    state.postmaster.score += toPlayer.dealt + (result.postmasterKind === 'exact' ? 5 : 0);
    AuroraPost.pushLog(state, AuroraPost.Config.laneNames[laneIndex] + ' ' + result.playerTotal +
      ' vs ' + result.postmasterTotal + ' (target ' + state.targets[laneIndex] + '): ' + result.headline + '.');
    if (result.damageToPostmaster >= 6) headline = 'PERFECT DELIVERY! ' + AuroraPost.Config.laneNames[laneIndex] +
      ' deals ' + toPostmaster.dealt + ' to the Postmaster.';
    if (result.damageToPlayer >= 6 && state.player.hearts <= toPlayer.dealt + 6) {
      headline = 'His PERFECT DELIVERY on ' + AuroraPost.Config.laneNames[laneIndex] +
        ' deals ' + toPlayer.dealt + ' to you.';
    }
    if (!result.moored) {
      state.player.deck.discardAll(lane.player);
      state.postmaster.deck.discardAll(lane.postmaster);
      lane.player = [];
      lane.postmaster = [];
    }
  }
  if (state.player.hearts <= 0) headline = 'His final delivery empties your hearts.';
  state.banner = headline || 'Round ' + state.round + ' sorted. Targets shift with the aurora.';
  state.fogOnPostmaster = false;
  state.fogOnPlayer = false;
  state.runClaimed.clear();
  if (state.postmaster.hearts <= 0 && state.player.hearts > 0) {
    state.screen = 'win';
    return results;
  }
  if (state.player.hearts <= 0) {
    state.screen = 'loss';
    return results;
  }
  state.round += 1;
  const basePostage = Math.min(AuroraPost.Config.postageMax, AuroraPost.Config.postageStart + state.round - 1);
  for (const side of ['player', 'postmaster']) {
    state[side].postage = Math.min(AuroraPost.Config.postageMax + 2, basePostage + state[side].bonusPostage);
    state[side].bonusPostage = 0;
    state[side].deck.drawUpTo(state[side].hand, AuroraPost.Config.handSize);
  }
  state.tide = state.targets.map((target, index) => {
    const shift = state.random.nextInt(3) - 1;
    state.targets[index] = Math.max(
      AuroraPost.Config.targetFloor,
      Math.min(AuroraPost.Config.targetCeiling, target + shift),
    );
    return shift;
  });
  state.postmaster.intent = AuroraPost.choosePostmasterIntent(state);
  AuroraPost.pushLog(state, 'Round ' + state.round + ': Postage refilled to ' + basePostage + '.');
  return results;
};
