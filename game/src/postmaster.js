// Aurora Post — the Postmaster's readable intent: he telegraphs his next card.
'use strict';
var AuroraPost = window.AuroraPost || (window.AuroraPost = {});

AuroraPost.scorePostmasterMove = function scorePostmasterMove(state, card, laneIndex) {
  const lane = state.lanes[laneIndex];
  const target = state.targets[laneIndex];
  const after = AuroraPost.laneState(lane.postmaster.concat([card]), target);
  const mine = AuroraPost.laneState(lane.player, target);
  let score = -card.cost * 2;
  if (after.kind === 'exact') score += 120;
  if (after.kind === 'bust') score -= 90 + (after.total - target) * 6;
  if (after.kind === 'under') {
    score += after.total * 2;
    if (after.total > mine.total && mine.kind === 'under') score += 26;
    if (target - after.total <= 2) score += 14;
  }
  if (card.special) score += 10;
  if (AuroraPost.pairBonusFor(lane.postmaster.concat([card])) > AuroraPost.pairBonusFor(lane.postmaster)) {
    score += 12;
  }
  return score;
};

AuroraPost.choosePostmasterIntent = function choosePostmasterIntent(state) {
  const affordable = state.postmaster.hand
    .map((card, handIndex) => ({ card, handIndex }))
    .filter((entry) => entry.card.cost <= state.postmaster.postage);
  if (affordable.length === 0) return null;
  const moves = [];
  for (const entry of affordable) {
    for (let laneIndex = 0; laneIndex < 3; laneIndex += 1) {
      moves.push({
        handIndex: entry.handIndex,
        card: entry.card,
        laneIndex,
        score: AuroraPost.scorePostmasterMove(state, entry.card, laneIndex),
      });
    }
  }
  moves.sort((a, b) => b.score - a.score);
  const sharpness = AuroraPost.Config.difficulties[state.difficulty].aiSharpness;
  if (state.random.nextFloat() > sharpness && moves.length > 3) {
    return moves[state.random.nextInt(Math.min(6, moves.length))];
  }
  return moves[0];
};
