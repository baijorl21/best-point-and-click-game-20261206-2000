// The fixed stage: one painted dusk scene, 1280 by 800 logical pixels, scaled to the
// window. Every hotspot is a circle or rectangle in this space, so the input, the world
// and the renderer all agree on where things are.
export const VIEW = { width: 1280, height: 800 };

// The strip along the bottom that holds the inventory and the dialogue line.
export const STRIP = { y: 668, height: 132 };
export const DIALOGUE = { x: 24, y: 692, width: 760, height: 84 };
export const INVENTORY = { x: 812, y: 692, slots: 3, slot: 76, gap: 14 };

// Hotspot ids, in the order Tab cycles them.
export const HOTSPOT_BOX = 'box';
export const HOTSPOT_JAR = 'jar';
export const HOTSPOT_KETTLE = 'kettle';
export const HOTSPOT_LANTERN = 'lantern';
export const HOTSPOT_CAT = 'cat';
export const HOTSPOT_DARMA = 'darma';

// Where each hotspot lives on the stage, and the short label the hover tooltip shows.
export const HOTSPOTS = [
  { id: HOTSPOT_LANTERN, label: 'Hanging lantern', shape: 'circle', x: 640, y: 298, r: 55 },
  { id: HOTSPOT_JAR, label: 'Jar of coffee beans', shape: 'circle', x: 214, y: 472, r: 58 },
  { id: HOTSPOT_BOX, label: 'Old wooden box', shape: 'rect', x: 470, y: 470, w: 150, h: 92 },
  { id: HOTSPOT_DARMA, label: 'Pak Darma', shape: 'circle', x: 1090, y: 420, r: 62 },
  { id: HOTSPOT_KETTLE, label: 'Brass kettle', shape: 'circle', x: 990, y: 490, r: 54 },
  { id: HOTSPOT_CAT, label: 'Sleeping cat', shape: 'circle', x: 130, y: 590, r: 48 },
];

// Inventory objects, in the order they are collected.
export const ITEM_KEY = 'key';
export const ITEM_NOTE = 'note';
export const ITEM_RING = 'ring';
export const ITEMS = {
  [ITEM_KEY]: { label: 'Brass key', hint: 'Small, warm from the beans.' },
  [ITEM_NOTE]: { label: 'Folded note', hint: '“The ring sleeps where the kettle sings.”' },
  [ITEM_RING]: { label: 'Silver ring', hint: 'Her ring. Found at last.' },
};

// Dusk palette: deep violet sky, warm stall light, dark wood.
export const PALETTE = {
  skyTop: '#241640',
  skyMid: '#5b2a52',
  skyLow: '#c65f3c',
  sun: '#ffb347',
  sunCore: '#ffe6a3',
  hillFar: '#3a2140',
  hillNear: '#2a1830',
  ground: '#241428',
  stallRoof: '#7a3b2e',
  stallRoofEdge: '#a85438',
  stallWall: '#4a2c22',
  stallWood: '#6b4226',
  stallWoodDark: '#4a2c1a',
  counter: '#8a5a34',
  counterEdge: '#c98d54',
  cloth: '#7e2f3d',
  clothTrim: '#e8b04b',
  brass: '#d9a441',
  brassDark: '#9c6f22',
  glass: '#f7e8c8',
  ink: '#241428',
  paper: '#f2e3c2',
  dialogueBg: 'rgba(24, 12, 32, 0.88)',
  dialogueEdge: '#e8b04b',
  text: '#f7ead0',
  textDim: '#d8b98a',
  highlight: '#ffd76a',
  raniSkin: '#e8b48c',
  raniHair: '#2b1a12',
  raniShirt: '#3f6b4f',
  raniApron: '#f2e3c2',
  darmaSkin: '#c98d5f',
  darmaShirt: '#4a6b8a',
  darmaCap: '#5b3a24',
  cat: '#c9c2b4',
  catDark: '#8a8172',
};

// The lines the characters speak, keyed by moment.
export const LINES = {
  intro: 'Rani: “Dusk already. Pak Darma’s bus leaves at nightfall — and his ring is still lost.”',
  darmaFirst: 'Pak Darma: “Forty years I wore it beside hers. It must be here, in this stall, somewhere.”',
  darmaHint: 'Pak Darma: “The cat keeps staring at the bean jar. Cats know things, child.”',
  cat: 'The cat opens one eye, meows softly, and looks pointedly at the bean jar.',
  jarFirst: 'Rani: “Something glints among the beans — a small brass key!”',
  jarAgain: 'Rani: “Only beans now. Dark, oily, smelling of mornings.”',
  lanternFirst: 'Rani: “A folded note, tucked behind the lantern. ‘The ring sleeps where the kettle sings.’”',
  lanternAgain: 'Rani: “The lantern swings gently. Nothing else hides behind it.”',
  kettleLocked: 'Rani: “The kettle sings on the stove. Something rattles inside — but the lid is stuck fast.”',
  kettleHint: 'Rani: “The note was right — the ring sleeps where the kettle sings. But the lid won’t budge.”',
  boxLocked: 'Rani: “Locked tight. It needs a small brass key.”',
  boxNoKey: 'Rani: “Locked tight. If only I had the key…”',
  boxOpen: 'Rani: “It opens! Inside, wrapped in cloth — her silver ring.”',
  boxAgain: 'Rani: “The little box stands open and empty now.”',
  ring: 'Pak Darma: “Her ring… Oh, thank you, child. Forty years, and it never left this stall.”',
  end: 'The bus will wait a little longer tonight. Some things are worth finding.',
  win: 'You found the ring!',
};

export const BEST_KEY = 'kopi-senja-best-steps';
export const STEP = 1 / 60;
