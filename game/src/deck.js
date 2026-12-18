// Aurora Post — draw pile, discard pile and hand refills for one duelist.
'use strict';
var AuroraPost = window.AuroraPost || (window.AuroraPost = {});

AuroraPost.makeDeck = function makeDeck(random) {
  const pile = {
    draw: random.shuffle(AuroraPost.buildDeckDefinitions()),
    discard: [],
    serial: 0,
  };
  function drawOne() {
    if (pile.draw.length === 0) {
      pile.draw = random.shuffle(pile.discard);
      pile.discard = [];
    }
    if (pile.draw.length === 0) return null;
    const card = pile.draw.pop();
    pile.serial += 1;
    return Object.assign({}, card, { uid: card.id + '#' + pile.serial });
  }
  function drawUpTo(hand, size) {
    while (hand.length < size) {
      const card = drawOne();
      if (!card) break;
      hand.push(card);
    }
    return hand;
  }
  function discardAll(cards) {
    for (const card of cards) pile.discard.push(card);
  }
  return { pile, drawOne, drawUpTo, discardAll };
};
