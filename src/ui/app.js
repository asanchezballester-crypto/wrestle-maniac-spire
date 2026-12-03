// Punto de entrada. Parámetros de URL para depurar: ?run | ?enc=brutus, y &char=titan&seed=42&deck=test&speed=0.5
import { CHARACTERS } from '../data/characters.js';
import { ENEMIES, ENCOUNTERS } from '../data/enemies.js';
import { renderMenu } from './menu.js';
import { CombatView } from './combatView.js';
import { RunView } from './runView.js';
import { loadRun } from '../run/save.js';
import { UI_TIMING } from './fx.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
if (params.get('speed')) UI_TIMING.speed = Number(params.get('speed')) || 1;
const kid = CHARACTERS.kid_maniac;

function showMenu() {
  const saved = loadRun();
  renderMenu(root, {
    onFight: startFight,
    onRun: startRun,
    saved: saved && { run: saved, character: CHARACTERS[saved.characterId] },
    onContinue: () => new RunView(root, { character: CHARACTERS[saved.characterId], run: saved, onQuit: showMenu }).start(),
  });
}

function startRun(character = kid, seed, level = 0) {
  new RunView(root, { character, seed: seed ?? Date.now(), level, onQuit: showMenu }).start();
}

function startFight(encId, deck, character = kid, seed) {
  const enc = ENCOUNTERS[encId];
  const view = new CombatView(root, {
    character, deck, encounter: enc, enemies: enc.enemies.map((id) => ENEMIES[id]), seed,
    finishLabel: () => 'Volver al menú',
    onFinish: showMenu,
    onExit: showMenu,
  });
  // Depuración desde la consola: modifica __combat y llama a __view.render().
  window.__combat = view.combat;
  window.__view = view;
  view.start();
}

const enc = params.get('enc');
const ch = CHARACTERS[params.get('char')] ?? kid;
const seedParam = params.get('seed') ? Number(params.get('seed')) : undefined;
if (params.has('run')) startRun(ch, seedParam, Number(params.get('level')) || 0);
else if (enc && ENCOUNTERS[enc]) startFight(enc, params.get('deck') === 'test' ? ch.testDeck : ch.deck, ch, params.get('seed') ? Number(params.get('seed')) : undefined);
else showMenu();
