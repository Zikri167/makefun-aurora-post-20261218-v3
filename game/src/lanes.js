// Aurora Post — lane totals, combo detection and round resolution rules.
'use strict';
var AuroraPost = window.AuroraPost || (window.AuroraPost = {});

AuroraPost.laneRawTotal = function laneRawTotal(cards) {
  return cards.reduce((sum, card) => sum + card.value, 0);
};

AuroraPost.pairBonusFor = function pairBonusFor(cards) {
  const counts = {};
  for (const card of cards) {
    if (card.suit !== 'parcel') counts[card.suit] = (counts[card.suit] || 0) + 1;
  }
  let bonus = 0;
  for (const suit of Object.keys(counts)) {
    if (counts[suit] >= 2) bonus += AuroraPost.Config.pairBonus;
  }
  return bonus;
};

AuroraPost.laneTotal = function laneTotal(cards) {
  return AuroraPost.laneRawTotal(cards) + AuroraPost.pairBonusFor(cards);
};

AuroraPost.distinctSuits = function distinctSuits(cards) {
  const seen = new Set();
  for (const card of cards) if (card.suit !== 'parcel') seen.add(card.suit);
  return seen.size;
};

AuroraPost.hasRun = function hasRun(cards) {
  const plain = cards.filter((card) => card.suit !== 'parcel');
  for (const a of plain) {
    for (const b of plain) {
      for (const c of plain) {
        const values = [a.value, b.value, c.value].sort((x, y) => x - y);
        const suits = new Set([a.suit, b.suit, c.suit]);
        if (suits.size === 3 && values[1] === values[0] + 1 && values[2] === values[1] + 1) {
          return [a, b, c];
        }
      }
    }
  }
  return null;
};

AuroraPost.laneState = function laneState(cards, target) {
  const total = AuroraPost.laneTotal(cards);
  const saved = cards.some((card) => card.special === 'save') && total === target + 1;
  if (total === target || saved) return { total, kind: 'exact', saved };
  if (total > target) return { total, kind: 'bust', saved: false };
  return { total, kind: 'under', saved: false };
};

AuroraPost.resolveLane = function resolveLane(playerCards, postmasterCards, target) {
  const mine = AuroraPost.laneState(playerCards, target);
  const his = AuroraPost.laneState(postmasterCards, target);
  const result = {
    playerTotal: mine.total,
    postmasterTotal: his.total,
    playerKind: mine.kind,
    postmasterKind: his.kind,
    damageToPostmaster: 0,
    damageToPlayer: 0,
    moored: false,
    headline: '',
  };
  const exactDamage = (cards) => {
    let damage = AuroraPost.Config.exactDamage;
    damage += cards.filter((card) => card.suit === 'bell').length * 2;
    if (AuroraPost.distinctSuits(cards) >= 3) damage *= 2;
    return Math.min(14, damage);
  };
  if (mine.kind === 'bust') result.damageToPlayer += AuroraPost.Config.bustDamage;
  if (his.kind === 'bust') result.damageToPostmaster += AuroraPost.Config.bustDamage;
  if (mine.kind === 'exact' && his.kind === 'exact') {
    result.moored = true;
    result.headline = 'Both exact — parcels stay moored';
  } else if (mine.kind === 'exact') {
    result.damageToPostmaster += exactDamage(playerCards);
    result.headline = 'Perfect delivery!';
  } else if (his.kind === 'exact') {
    result.damageToPlayer += exactDamage(postmasterCards);
    result.headline = 'His perfect delivery';
  } else if (mine.kind === 'under' && his.kind === 'under') {
    if (mine.total === his.total && mine.total > 0) {
      result.moored = true;
      result.headline = 'Tied lane — cards stay moored';
    } else if (mine.total > his.total) {
      result.damageToPostmaster += Math.min(AuroraPost.Config.laneWinCap, mine.total - his.total);
      result.headline = 'Route won';
    } else if (his.total > mine.total) {
      result.damageToPlayer += Math.min(AuroraPost.Config.laneWinCap, his.total - mine.total);
      result.headline = 'Route lost';
    } else {
      result.headline = 'Quiet route';
    }
  } else if (mine.kind === 'bust' && his.kind === 'under' && his.total > 0) {
    result.damageToPlayer += Math.min(AuroraPost.Config.laneWinCap, his.total);
    result.headline = 'Bust — he takes the route';
  } else if (his.kind === 'bust' && mine.kind === 'under' && mine.total > 0) {
    result.damageToPostmaster += Math.min(AuroraPost.Config.laneWinCap, mine.total);
    result.headline = 'He busts — route is yours';
  } else {
    result.headline = mine.kind === 'bust' || his.kind === 'bust' ? 'Bust!' : 'Quiet route';
  }
  return result;
};
