// Aurora Post — the 42-card courier deck: four suits plus six special parcels.
'use strict';
var AuroraPost = window.AuroraPost || (window.AuroraPost = {});

const SUIT_CARD_NAMES = {
  stamp: ['Pine Stamp', 'Fox Stamp', 'Moon Stamp', 'Harbour Stamp', 'Aurora Stamp',
    'Reindeer Stamp', 'Comet Stamp', 'Crown Stamp', 'North Star Stamp'],
  snow: ['First Snow', 'Soft Drift', 'Ice Letter', 'Frost Post', 'Snow Owl',
    'Glacier Run', 'Whiteout', 'Crystal Flake', 'Silent Blizzard'],
  ribbon: ['Red Ribbon', 'Gift Ribbon', 'Silk Ribbon', 'Parade Ribbon', 'Velvet Ribbon',
    'Golden Ribbon', 'Star Ribbon', 'Royal Ribbon', 'Aurora Ribbon'],
  bell: ['Tiny Bell', 'Sleigh Bell', 'Chapel Bell', 'Harbour Bell', 'Reindeer Bell',
    'Silver Bell', 'Aurora Bell', 'Great Bell', 'Midnight Bell'],
};

const SPECIAL_CARDS = [
  { id: 'fog-parcel', name: 'Fog Parcel', value: 2, cost: 1, special: 'fog',
    effect: 'Hide his lane totals this round' },
  { id: 'aurora-shift', name: 'Aurora Shift', value: 3, cost: 1, special: 'shift',
    effect: 'Move this target 2 toward your total' },
  { id: 'second-stamp', name: 'Second Stamp', value: 4, cost: 2, special: 'save',
    effect: 'Saves a bust by 1: counts exact' },
  { id: 'borrowed-postage', name: 'Borrowed Postage', value: 1, cost: 0, special: 'steal',
    effect: 'Steal 1 Postage, swap a hand card' },
  { id: 'reindeer-express', name: 'Reindeer Express', value: 5, cost: 2, special: 'express',
    effect: 'Gain 2 Postage at once' },
  { id: 'gift-wrap', name: 'Gift Wrap', value: 2, cost: 1, special: 'shield',
    effect: 'Shield: block the next 4 damage' },
];

AuroraPost.buildDeckDefinitions = function buildDeckDefinitions() {
  const definitions = [];
  for (const suit of Object.keys(SUIT_CARD_NAMES)) {
    SUIT_CARD_NAMES[suit].forEach((name, index) => {
      const value = index + 1;
      definitions.push({
        id: suit + '-' + value,
        name,
        suit,
        value,
        cost: AuroraPost.costForValue(value),
        special: null,
        effect: AuroraPost.Config.suits[suit].trait,
      });
    });
  }
  for (const special of SPECIAL_CARDS) {
    definitions.push({
      id: special.id,
      name: special.name,
      suit: 'parcel',
      value: special.value,
      cost: special.cost,
      special: special.special,
      effect: special.effect,
    });
  }
  return definitions;
};

AuroraPost.cardFaceLabel = function cardFaceLabel(card) {
  return card.name + ', value ' + card.value + ', cost ' + card.cost + ' Postage';
};
