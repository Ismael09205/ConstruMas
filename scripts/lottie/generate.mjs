// Generates the brand Lottie animations into assets/lottie/.
// Run: node scripts/lottie/generate.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  animated,
  arc,
  color,
  composition,
  ease,
  ellipse,
  fill,
  group,
  morphingPath,
  nullLayer,
  path,
  rect,
  resetLayerIndex,
  shapeLayer,
  stroke,
  trim,
} from './lottie-builder.mjs';
import { loginSuccess } from './login-success.mjs';

const outputDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'assets', 'lottie');

/** Padlock shakes and turns to the error colour. */
function loginError() {
  resetLayerIndex();
  const toError = animated([[2, color.dark], [10, color.error]]);
  const shackle = path([
    [-24, 6],
    [-24, -18, [0, 0], [0, -arc(24)]],
    [0, -42, [-arc(24), 0], [arc(24), 0]],
    [24, -18, [0, -arc(24)], [0, 0]],
    [24, 6],
  ]);
  const lock = shapeLayer(
    'lock',
    [
      group('keyhole', [ellipse([14, 14], [0, -6]), rect([6, 18], 3, [0, 4]), fill(color.white)]),
      group('body', [rect([88, 70], 14, [0, 0]), fill(toError)]),
      group('shackle', [shackle, stroke(toError, 11)], { position: [0, -34] }),
    ],
    {
      position: [100, 116],
      rotation: animated([[4, 0], [10, -14], [16, 11], [22, -8], [28, 5], [34, -2], [40, 0]]),
    },
  );
  const pulse = shapeLayer('pulse', [group('ring', [ellipse([120, 120]), stroke(color.error, 4)])], {
    position: [100, 106],
    scale: animated([[4, [70, 70], ease.out], [40, [150, 150]]]),
    opacity: animated([[4, 70], [40, 0]]),
  });
  return composition('login-error', { width: 200, height: 200, frames: 60, layers: [lock, pulse] });
}

/** Small warning mark that draws itself next to a field error. */
function fieldWarning() {
  resetLayerIndex();
  const mark = shapeLayer(
    'mark',
    [
      group('dot', [ellipse([5, 5], [0, 9]), fill(color.error)], {
        scale: animated([[20, [0, 0], ease.out], [28, [130, 130]], [32, [100, 100]]]),
        position: [0, 0],
      }),
      group('bar', [path([[0, -9], [0, 2]]), trim(animated([[12, 0, ease.out], [22, 100]])), stroke(color.error, 4)]),
      group('ring', [ellipse([38, 38]), trim(animated([[0, 0, ease.out], [18, 100]])), stroke(color.error, 4)]),
    ],
    { position: [24, 24] },
  );
  return composition('field-warning', { width: 48, height: 48, frames: 36, layers: [mark] });
}

/** Envelope closes, gets a lime seal and lifts off with speed lines. */
function emailSent() {
  resetLayerIndex();
  const flight = nullLayer('flight', {
    op: 110,
    position: animated([[40, [0, 0], ease.out], [58, [12, -8]]]),
    rotation: animated([[40, 0, ease.out], [58, -6]]),
  });
  const parent = flight.ind;
  const seal = shapeLayer('seal', [group('seal', [ellipse([22, 22]), fill(color.green)])], {
    parent,
    position: [120, 112],
    scale: animated([[28, [0, 0], ease.out], [36, [125, 125]], [42, [100, 100]]]),
  });
  const flap = shapeLayer(
    'flap',
    [
      group('flap', [
        morphingPath(
          [
            [6, [[-60, 0], [0, -46], [60, 0]], ease.inOut],
            [26, [[-60, 0], [0, 42], [60, 0]]],
          ],
          true,
        ),
        fill(animated([[6, color.grey], [26, color.darkLight]])),
      ]),
    ],
    { parent, position: [120, 70] },
  );
  const folds = shapeLayer('folds', [group('folds', [path([[-60, 40], [0, 2], [60, 40]]), stroke(color.darkLight, 3)])], {
    parent,
    position: [120, 110],
  });
  const body = shapeLayer('body', [group('body', [rect([120, 80], 8), fill(color.dark)])], { parent, position: [120, 110] });
  const speedLine = (y, start) =>
    group(`line-${y}`, [path([[0, y], [-26, y]]), trim(animated([[start, 0, ease.out], [start + 14, 100]])), stroke(color.green, 4)]);
  const lines = shapeLayer('speed', [speedLine(-14, 46), speedLine(0, 50), speedLine(14, 54)], { position: [52, 112] });
  return composition('email-sent', { width: 240, height: 200, frames: 110, layers: [lines, seal, flap, folds, body, flight] });
}

/** Paper plane flies out of the send button and a new one slides back in. */
function chatSend() {
  resetLayerIndex();
  const plane = shapeLayer(
    'plane',
    [group('plane', [path([[-11, -1], [12, -10], [3, 11], [0, 3]], true), fill(color.white)])],
    {
      position: animated([
        [0, [24, 24], ease.inOut],
        [6, [21, 27], ease.in],
        [20, [52, -6]],
        [21, [-4, 52], ease.out],
        [36, [24, 24]],
      ]),
      opacity: animated([[16, 100], [20, 0], [21, 0], [30, 100]]),
    },
  );
  return composition('chat-send', { width: 48, height: 48, frames: 36, layers: [plane] });
}

/** Two bubbles answer each other; loops seamlessly. */
function chatEmpty() {
  resetLayerIndex();
  const dot = (x, delay) =>
    shapeLayer(`dot-${x}`, [group('dot', [ellipse([9, 9]), fill(color.dark)])], {
      position: animated([
        [14 + delay, [86 + x, 64]],
        [24 + delay, [86 + x, 58]],
        [34 + delay, [86 + x, 64]],
        [44 + delay, [86 + x, 58]],
        [54 + delay, [86 + x, 64]],
      ]),
      opacity: animated([[10, 0], [16, 100], [124, 100], [136, 0]]),
    });
  const fadeOut = animated([[0, 0], [8, 100], [124, 100], [136, 0]]);
  const question = shapeLayer('question', [group('bubble', [rect([104, 52], 22), fill(color.grey)])], {
    position: [86, 64],
    scale: animated([[0, [0, 0], ease.out], [12, [104, 104]], [18, [100, 100]]]),
    opacity: fadeOut,
  });
  const answer = shapeLayer(
    'answer',
    [
      group('text', [rect([46, 6], 3, [-12, -7]), rect([30, 6], 3, [-20, 7]), fill(color.white)]),
      group('bubble', [rect([96, 48], 22), fill(color.dark)]),
    ],
    {
      position: [140, 114],
      scale: animated([[62, [0, 0], ease.out], [74, [104, 104]], [80, [100, 100]]]),
      opacity: animated([[60, 0], [66, 100], [124, 100], [136, 0]]),
    },
  );
  return composition('chat-empty', {
    width: 220,
    height: 160,
    frames: 150,
    layers: [dot(-18, 0), dot(0, 5), dot(18, 10), question, answer],
  });
}

/** Three bricks drop and stack, then clear; loops. */
function loadingBricks() {
  resetLayerIndex();
  const brick = (name, fillColor, x, y, start) =>
    shapeLayer(name, [group('brick', [rect([42, 20], 4), fill(fillColor)])], {
      position: animated([[start, [x, y - 44], ease.in], [start + 12, [x, y], ease.out], [start + 16, [x, y - 3]], [start + 20, [x, y]]]),
      opacity: animated([[start, 0], [start + 6, 100], [84, 100], [98, 0]]),
    });
  const ground = shapeLayer('ground', [group('line', [path([[22, 0], [98, 0]]), stroke(color.grey, 3)])], { position: [0, 104] });
  return composition('loading-bricks', {
    width: 120,
    height: 120,
    frames: 108,
    layers: [
      brick('top', color.green, 60, 70, 26),
      brick('right', color.dark, 82, 92, 13),
      brick('left', color.dark, 38, 92, 0),
      ground,
    ],
  });
}

/** Magnifier sweeps over a block of material; loops. */
function emptySearch() {
  resetLayerIndex();
  const magnifier = shapeLayer(
    'magnifier',
    [
      group('handle', [path([[17, 17], [34, 34]]), stroke(color.dark, 9)]),
      group('ring', [ellipse([48, 48]), stroke(color.dark, 7)]),
      group('lens', [ellipse([48, 48]), fill(color.white)]),
    ],
    {
      position: animated([[0, [78, 72]], [60, [146, 66]], [120, [100, 84]], [180, [78, 72]]]),
      rotation: animated([[0, -6], [60, 8], [120, -2], [180, -6]]),
    },
  );
  const block = shapeLayer(
    'block',
    [
      group('seams', [path([[-60, 0], [60, 0]]), path([[-20, -26], [-20, 0]]), path([[24, 0], [24, 26]]), stroke(color.dark, 2, 35)]),
      group('block', [rect([120, 52], 6), fill(color.grey)]),
    ],
    { position: [110, 112] },
  );
  return composition('empty-search', { width: 220, height: 160, frames: 180, layers: [magnifier, block] });
}

const animations = {
  'login-success': loginSuccess(),
  'login-error': loginError(),
  'field-warning': fieldWarning(),
  'email-sent': emailSent(),
  'chat-send': chatSend(),
  'chat-empty': chatEmpty(),
  'loading-bricks': loadingBricks(),
  'empty-search': emptySearch(),
};

mkdirSync(outputDir, { recursive: true });
for (const [name, json] of Object.entries(animations)) {
  writeFileSync(join(outputDir, `${name}.json`), JSON.stringify(json));
  console.log(`assets/lottie/${name}.json`);
}
