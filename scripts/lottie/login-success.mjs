// Sign-in celebration: a builder character drawn with the Positivus palette only.
import {
  animated,
  arc,
  color,
  composition,
  ease,
  ellipse,
  fill,
  group,
  nullLayer,
  path,
  rect,
  resetLayerIndex,
  shapeLayer,
  stroke,
  trim,
} from './lottie-builder.mjs';

const LINE = 2.5;
const skin = [fill(color.grey), stroke(color.dark, LINE)];
const shirt = [fill(color.white), stroke(color.dark, LINE)];
const lime = [fill(color.green), stroke(color.dark, LINE)];

/** Four-point sparkle, the star motif of the Positivus illustrations. */
function sparkle(size) {
  const t = size * 0.25;
  return path(
    [
      [0, -size],
      [t, -t],
      [size, 0],
      [t, t],
      [0, size],
      [-t, t],
      [-size, 0],
      [-t, -t],
    ],
    true,
  );
}

/** A limb drawn as one rounded stroke: Dark outline underneath, colour on top. */
function limb(name, points, colour, width) {
  return [
    group(`${name}-fill`, [path(points), stroke(colour, width)]),
    group(`${name}-outline`, [path(points), stroke(color.dark, width + LINE * 2)]),
  ];
}

/** Arm from the shoulder (0, 0): bare forearm, short sleeve over it, hand with thumb at the end. */
function arm([handX, handY]) {
  const elbow = [handX * 0.35, handY * 0.35];
  return [
    group('thumb', [ellipse([9, 15], [handX - 9, handY + 3]), ...skin], {}),
    group('hand', [ellipse([22, 24], [handX, handY]), ...skin]),
    ...limb('sleeve', [[0, 0], elbow], color.white, 22),
    ...limb('arm', [[0, 0], [handX, handY]], color.grey, 15),
  ];
}

/** Closed outline with rounded top corners: shoulders and vest panels. */
function shoulders(halfWidth, top, corner) {
  return path(
    [
      [-halfWidth, 0],
      [-halfWidth, top + corner, [0, 0], [0, -corner * 0.55]],
      [-halfWidth + corner, top, [-corner * 0.55, 0], [0, 0]],
      [halfWidth - corner, top, [0, 0], [corner * 0.55, 0]],
      [halfWidth, top + corner, [0, -corner * 0.55], [0, 0]],
      [halfWidth, 0],
    ],
    true,
  );
}

/** Vest panel for one side (direction 1 = viewer's right), with a V neckline. */
function vestPanel(direction) {
  const d = direction;
  return path(
    [
      [60 * d, 0],
      [60 * d, -66, [0, 0], [0, -14]],
      [36 * d, -92, [14 * d, 0], [0, 0]],
      [16 * d, -92],
      [7 * d, -60],
      [7 * d, 0],
    ],
    true,
  );
}

function torsoLayer(parent) {
  return shapeLayer(
    'torso',
    [
      group('pocket', [rect([18, 13], 3, [-33, -18]), ...lime]),
      group('stripes', [
        rect([50, 7], 2, [-34, -42]),
        rect([50, 7], 2, [34, -42]),
        rect([50, 7], 2, [-34, -26]),
        rect([50, 7], 2, [34, -26]),
        fill(color.white),
        stroke(color.dark, 1.5),
      ]),
      group('vest-right', [vestPanel(1), ...lime]),
      group('vest-left', [vestPanel(-1), ...lime]),
      group('shirt', [shoulders(64, -96, 30), ...shirt]),
      group('neck', [rect([24, 20], 8, [0, -100]), ...skin]),
    ],
    { parent },
  );
}

function faceLayer(parent) {
  const eye = (name, x) =>
    group(name, [ellipse([7, 9]), fill(color.dark)], {
      position: [x, -146],
      scale: animated([[100, [100, 100]], [103, [100, 10]], [106, [100, 100]]]),
    });
  const brow = (name, x, direction) => group(name, [path([[x - 5 * direction, -154], [x + 5 * direction, -156]]), stroke(color.dark, LINE)]);
  return shapeLayer(
    'face',
    [
      eye('eye-left', -13),
      eye('eye-right', 13),
      brow('brow-left', -13, 1),
      brow('brow-right', 13, -1),
      group('cheeks', [ellipse([11, 7], [-23, -134]), ellipse([11, 7], [23, -134]), fill(color.green)]),
      group('mouth', [
        path(
          [
            [-10, -131, [0, 0], [3, 10]],
            [10, -131, [-3, 10], [0, 0]],
          ],
          true,
        ),
        fill(color.dark),
      ]),
      group('nose', [path([[-1, -141, [0, 0], [4, 1]], [1, -136, [3, -1], [0, 0]]]), stroke(color.dark, 2)]),
      group('hair', [
        path(
          [
            [-34, -150, [0, 0], [0, -22]],
            [0, -186, [-20, 0], [20, 0]],
            [34, -150, [0, -22], [0, 0]],
            [22, -160, [4, -2], [-8, -4]],
            [0, -164, [8, 0], [-8, 0]],
            [-22, -160, [8, -4], [-4, -2]],
          ],
          true,
        ),
        fill(color.dark),
      ]),
      group('sideburns', [rect([7, 16], 3.5, [-31, -156]), rect([7, 16], 3.5, [31, -156]), fill(color.dark)]),
      group('head', [ellipse([70, 78], [0, -146]), ...skin]),
      group('ears', [ellipse([13, 18], [-35, -144]), ellipse([13, 18], [35, -144]), ...skin]),
    ],
    { parent },
  );
}

function helmetLayer(parent) {
  const r = 40;
  const dome = path(
    [
      [-r, 0, [0, 0], [0, -arc(r) * 1.1]],
      [0, -r, [-arc(r), 0], [arc(r), 0]],
      [r, 0, [0, -arc(r) * 1.1], [0, 0]],
    ],
    true,
  );
  return shapeLayer(
    'helmet',
    [
      group('shine', [path([[-26, -12, [0, 0], [3, -10]], [-12, -30, [-8, 4], [0, 0]]]), stroke(color.white, 3.5)]),
      group('ridge', [rect([12, 34], 6, [0, -22]), fill(color.white), stroke(color.dark, 2)]),
      group('brim', [rect([102, 13], 6.5, [0, 2]), ...lime]),
      group('dome', [dome, ...lime]),
    ],
    {
      parent,
      position: animated([[20, [0, -236], ease.in], [34, [0, -168], ease.out], [40, [0, -162]], [46, [0, -166]]]),
      scale: animated([[32, [100, 100]], [35, [114, 86], ease.out], [42, [96, 104]], [48, [100, 100]]]),
      opacity: animated([[20, 0], [27, 100]]),
    },
  );
}

/**
 * A builder rises inside a Dark card, the hard hat drops onto their head, they wave
 * and a check is stamped. Grey skin, White shirt, Green vest and hat.
 */
export function loginSuccess() {
  resetLayerIndex();
  // Body parts are drawn around this point: the bottom centre of the card, so nothing spills below it.
  const character = nullLayer('character', {
    op: 140,
    position: [120, 226],
    scale: animated([[6, [0, 0], ease.out], [20, [105, 105]], [27, [100, 100]]]),
  });
  const body = character.ind;

  const card = shapeLayer('card', [group('card', [rect([212, 212], 44), fill(color.dark)])], {
    position: [120, 120],
    scale: animated([[0, [0, 0], ease.out], [12, [104, 104]], [18, [100, 100]]]),
  });

  const restingArm = shapeLayer('arm-left', arm([-14, 44]).slice(1), { parent: body, position: [-58, -80] });

  // Raised arm pivots at the shoulder: it swings up, then waves three times.
  const wavingArm = shapeLayer(
    'arm-right',
    arm([14, -54]),
    {
      parent: body,
      position: [56, -82],
      rotation: animated([
        [24, 70, ease.out],
        [40, 0],
        [50, 20],
        [60, -8],
        [70, 20],
        [80, -8],
        [90, 16],
        [102, 0],
      ]),
    },
  );

  const pop = (start) => animated([[start, [0, 0], ease.out], [start + 9, [125, 125]], [start + 15, [100, 100]]]);
  const sparkles = shapeLayer('sparkles', [
    group('big', [sparkle(11), fill(color.green)], { position: [44, 62], scale: pop(56), rotation: animated([[56, -30], [90, 0]]) }),
    group('small', [sparkle(7), fill(color.white)], { position: [62, 34], scale: pop(64) }),
    group('low', [sparkle(8), fill(color.green)], { position: [204, 150], scale: pop(72) }),
  ]);

  const check = shapeLayer(
    'check',
    [
      group('mark', [
        path([
          [-10, 0],
          [-3, 8],
          [11, -8],
        ]),
        trim(animated([[78, 0, ease.out], [92, 100]])),
        stroke(color.dark, 5),
      ]),
      group('badge', [ellipse([46, 46]), fill(color.green), stroke(color.dark, 3)]),
    ],
    {
      position: [192, 52],
      scale: animated([[68, [0, 0], ease.out], [78, [116, 116]], [84, [100, 100]]]),
    },
  );

  return composition('login-success', {
    width: 240,
    height: 240,
    frames: 140,
    layers: [check, sparkles, helmetLayer(body), wavingArm, faceLayer(body), torsoLayer(body), restingArm, character, card],
  });
}
