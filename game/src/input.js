// Aurora Post — mouse and keyboard controls: pick a card, choose a route, end the round.
'use strict';
var AuroraPost = window.AuroraPost || (window.AuroraPost = {});

AuroraPost.bindInput = function bindInput(handlers) {
  document.addEventListener('click', (event) => {
    const difficulty = event.target.closest('[data-difficulty]');
    if (difficulty) {
      handlers.onDifficulty(difficulty.dataset.difficulty);
      return;
    }
    const action = event.target.closest('[data-action]');
    if (action) {
      handlers.onAction(action.dataset.action);
      return;
    }
    const handCard = event.target.closest('.hand .card[data-hand-index]');
    if (handCard) {
      handlers.onPickCard(Number(handCard.dataset.handIndex));
      return;
    }
    const lane = event.target.closest('.lane[data-lane-index]');
    if (lane) handlers.onPickLane(Number(lane.dataset.laneIndex));
  });

  document.addEventListener('mouseover', (event) => {
    const handCard = event.target.closest('.hand .card[data-hand-index]');
    handlers.onHoverCard(handCard ? Number(handCard.dataset.handIndex) : null);
  });

  document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '6') handlers.onPickCard(Number(key) - 1);
    else if (key === 'q') handlers.onPickLane(0);
    else if (key === 'w') handlers.onPickLane(1);
    else if (key === 'e') handlers.onPickLane(2);
    else if (key === ' ' || key === 'spacebar') {
      event.preventDefault();
      handlers.onAction('end-round');
    } else if (key === 'enter') handlers.onAction('confirm');
    else if (key === 'r') handlers.onAction('restart');
    else if (key === 'm') handlers.onAction('mute');
    else if (key === 'p') handlers.onAction('pause');
    else if (key === 'h') handlers.onAction('help');
    else if (key === 'escape') handlers.onAction('escape');
  });
};
