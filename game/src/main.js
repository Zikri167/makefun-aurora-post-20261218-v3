// Aurora Post — boot, screen flow and the bridge between input, world and render.
'use strict';
var AuroraPost = window.AuroraPost || (window.AuroraPost = {});

AuroraPost.boot = function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed')) || 20261218;
  const ui = { selected: null, previewCard: null, hoverIndex: null, difficulty: 'brisk' };
  let state = shot
    ? AuroraPost.stageShot(shot, seed)
    : AuroraPost.createGame((Date.now() % 2147483647) || seed, ui.difficulty);
  if (shot) document.body.classList.add('shot-mode');

  function draw() {
    AuroraPost.renderTable(state, ui);
    AuroraPost.renderOverlay(state, ui);
    window.AuroraPostGame = { state, ui };
  }

  function freshGame(screen) {
    state = AuroraPost.createGame(shot ? seed : (Date.now() % 2147483647) || seed, ui.difficulty);
    state.screen = screen;
    ui.selected = null;
    ui.previewCard = null;
    ui.hoverIndex = null;
  }

  function afterRound(results) {
    const bust = results.some((result) => result.playerKind === 'bust');
    const perfect = results.some(
      (result) => result.playerKind === 'exact' && result.postmasterKind !== 'exact',
    );
    if (state.screen === 'win') AuroraPost.Audio.win();
    else if (state.screen === 'loss') AuroraPost.Audio.loss();
    else if (perfect) AuroraPost.Audio.exact();
    else if (bust) AuroraPost.Audio.bust();
    else AuroraPost.Audio.deal();
  }

  const handlers = {
    onDifficulty(key) {
      ui.difficulty = key;
      AuroraPost.Audio.click();
      draw();
    },
    onPickCard(index) {
      if (state.screen !== 'play' || state.paused || state.helpOpen) return;
      const card = state.player.hand[index];
      if (!card) return;
      ui.selected = ui.selected === index ? null : index;
      ui.previewCard = ui.selected === null ? null : card;
      AuroraPost.Audio.click();
      draw();
    },
    onHoverCard(index) {
      if (state.screen !== 'play' || ui.hoverIndex === index) return;
      ui.hoverIndex = index;
      if (ui.selected === null) {
        ui.previewCard = index === null ? null : state.player.hand[index];
        draw();
      }
    },
    onPickLane(laneIndex) {
      if (state.screen !== 'play' || state.paused || state.helpOpen) return;
      if (ui.selected === null) return;
      const before = state.banner;
      const played = AuroraPost.playerPlay(state, ui.selected, laneIndex);
      if (!played) {
        state.banner = 'Not enough Postage for that card — pick a cheaper parcel.';
        AuroraPost.Audio.bust();
      } else if (state.banner.includes('RUN') || state.banner.includes('PAIR')) {
        AuroraPost.Audio.combo();
      } else if (state.banner.includes('PERFECT')) {
        AuroraPost.Audio.exact();
      } else if (state.banner.includes('BUST')) {
        AuroraPost.Audio.bust();
      } else {
        AuroraPost.Audio.place();
        if (state.banner === before) {
          state.banner = 'Delivered to ' + AuroraPost.Config.laneNames[laneIndex] +
            '. His intent card is face-up — counter it.';
        }
      }
      ui.selected = null;
      ui.previewCard = null;
      ui.hoverIndex = null;
      draw();
    },
    onAction(action) {
      if (action === 'start') {
        freshGame('play');
        AuroraPost.Audio.deal();
      } else if (action === 'restart') {
        freshGame(state.screen === 'title' ? 'title' : 'play');
        AuroraPost.Audio.deal();
      } else if (action === 'confirm') {
        if (state.screen === 'title') handlers.onAction('start');
        else if (state.screen === 'win' || state.screen === 'loss') handlers.onAction('restart');
        else if (ui.selected !== null) {
          const move = AuroraPost.greedyPlayerMove(state);
          handlers.onPickLane(move ? move.laneIndex : 0);
          return;
        }
      } else if (action === 'end-round') {
        if (state.screen !== 'play' || state.paused || state.helpOpen) return;
        const results = AuroraPost.endRound(state);
        ui.selected = null;
        ui.previewCard = null;
        afterRound(results);
      } else if (action === 'mute') {
        state.muted = !state.muted;
        AuroraPost.Audio.muted = state.muted;
      } else if (action === 'pause') {
        if (state.screen === 'play') state.paused = !state.paused;
      } else if (action === 'help') {
        state.helpOpen = !state.helpOpen;
      } else if (action === 'escape') {
        state.helpOpen = false;
        state.paused = false;
      }
      draw();
    },
  };

  AuroraPost.bindInput(handlers);
  draw();
  window.__shotReady = true;
};

document.addEventListener('DOMContentLoaded', AuroraPost.boot);
