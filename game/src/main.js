// Tidebound entry point: read ?seed= and ?shot=, then hand over to input.
import { createController } from './input.js';
import { stagedShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 20261218;
const root = document.getElementById('app');
const controller = createController(root, seed);

const shot = params.get('shot');
if (shot) {
  controller.setGame(stagedShot(shot, seed));
} else {
  controller.draw();
}

// Exposed for automated play-testing in a headless browser.
window.tidebound = controller;
