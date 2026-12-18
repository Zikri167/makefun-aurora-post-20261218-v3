// Aurora Post — screenshot staging: a greedy autopilot plays real rules to each scene.
'use strict';
var AuroraPost = window.AuroraPost || (window.AuroraPost = {});

AuroraPost.greedyPlayerMove = function greedyPlayerMove(state) {
  let best = null;
  state.player.hand.forEach((card, handIndex) => {
    if (card.cost > state.player.postage) return;
    for (let laneIndex = 0; laneIndex < 3; laneIndex += 1) {
      const lane = state.lanes[laneIndex];
      const target = state.targets[laneIndex];
      const after = AuroraPost.laneState(lane.player.concat([card]), target);
      const his = AuroraPost.laneState(lane.postmaster, target);
      let score = -card.cost * 2 + card.value;
      if (after.kind === 'exact') score += 130;
      if (after.kind === 'bust') score -= 120;
      if (after.kind === 'under') {
        score += after.total * 2;
        if (his.kind === 'under' && after.total > his.total) score += 30;
        if (target - after.total <= 2) score += 16;
      }
      if (AuroraPost.pairBonusFor(lane.player.concat([card])) > AuroraPost.pairBonusFor(lane.player)) score += 18;
      if (AuroraPost.hasRun(lane.player.concat([card]))) score += 22;
      if (card.special) score += 9;
      if (!best || score > best.score) best = { handIndex, laneIndex, score };
    }
  });
  return best;
};

AuroraPost.autopilotRound = function autopilotRound(state, playsWanted) {
  let played = 0;
  while (played < playsWanted && state.screen === 'play') {
    const move = AuroraPost.greedyPlayerMove(state);
    if (!move || move.score < -40) break;
    if (!AuroraPost.playerPlay(state, move.handIndex, move.laneIndex)) break;
    played += 1;
  }
  return played;
};

AuroraPost.coverIsRich = function coverIsRich(state) {
  const everyLaneFilled = state.lanes.every(
    (lane) => lane.player.length >= 1 && lane.postmaster.length >= 1,
  );
  const totalCards = state.lanes.reduce(
    (sum, lane) => sum + lane.player.length + lane.postmaster.length, 0,
  );
  const battleWorn = state.player.hearts < AuroraPost.Config.playerHearts &&
    state.postmaster.hearts < AuroraPost.Config.difficulties.brisk.postmasterHearts;
  const comboVisible = state.lanes.some((lane) =>
    AuroraPost.pairBonusFor(lane.player) > 0 || AuroraPost.hasRun(lane.player) ||
    AuroraPost.laneState(lane.player, state.targets[state.lanes.indexOf(lane)]).kind === 'exact');
  const cleanTotals = !state.fogOnPlayer && !state.fogOnPostmaster && state.lanes.every((lane, index) =>
    AuroraPost.laneState(lane.player, state.targets[index]).kind !== 'bust' &&
    AuroraPost.laneState(lane.postmaster, state.targets[index]).kind !== 'bust');
  const playerExact = state.lanes.some((lane, index) =>
    AuroraPost.laneState(lane.player, state.targets[index]).kind === 'exact');
  return everyLaneFilled && totalCards >= 10 && state.player.hand.length === 6 &&
    state.postmaster.intent !== null && state.screen === 'play' && battleWorn && comboVisible &&
    cleanTotals && playerExact;
};

AuroraPost.stageCover = function stageCover(baseSeed) {
  for (let attempt = 0; attempt < 400; attempt += 1) {
    const state = AuroraPost.createGame(baseSeed + attempt * 7919, 'brisk');
    state.screen = 'play';
    AuroraPost.autopilotRound(state, 3);
    AuroraPost.endRound(state);
    AuroraPost.autopilotRound(state, 3);
    AuroraPost.endRound(state);
    AuroraPost.autopilotRound(state, 2);
    if (AuroraPost.coverIsRich(state)) return state;
  }
  const fallback = AuroraPost.createGame(baseSeed, 'brisk');
  fallback.screen = 'play';
  AuroraPost.autopilotRound(fallback, 3);
  return fallback;
};

AuroraPost.stageEnding = function stageEnding(baseSeed, wantedScreen) {
  const difficulty = wantedScreen === 'win' ? 'brisk' : 'blizzard';
  for (let attempt = 0; attempt < 300; attempt += 1) {
    const state = AuroraPost.createGame(baseSeed + attempt * 104729, difficulty);
    state.screen = 'play';
    let guard = 0;
    while (state.screen === 'play' && guard < 40) {
      AuroraPost.autopilotRound(state, 4);
      AuroraPost.endRound(state);
      guard += 1;
    }
    if (state.screen === wantedScreen) return state;
  }
  const fallback = AuroraPost.createGame(baseSeed, difficulty);
  fallback.screen = wantedScreen;
  return fallback;
};

AuroraPost.stageShot = function stageShot(name, seed) {
  if (name === 'title') return AuroraPost.createGame(seed, 'brisk');
  if (name === 'win') return AuroraPost.stageEnding(seed, 'win');
  if (name === 'loss') return AuroraPost.stageEnding(seed, 'loss');
  return AuroraPost.stageCover(seed);
};
