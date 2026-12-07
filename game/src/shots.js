// The deterministic screenshot scenes behind ?shot=start|play|end. Each one sets the
// stall to a fixed moment of a real playthrough — title over the fresh stall, mid-game
// with the key and the note already found and the box still locked, and the ending with
// the ring found — so the same seed always gives the same frame, and every frame shows
// the painted scene, the character, the hotspots, a dialogue line and the inventory.
import { ITEM_KEY, ITEM_NOTE, ITEM_RING, LINES } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it and the best steps to show.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  // Play the real chain forward: jar, then lantern, so the inventory holds the key
  // and the note and the dialogue tells the player what to do next.
  world.useHotspot('jar');
  world.useHotspot('lantern');
  if (name === 'end') {
    world.useHotspot('box');
    world.takeRing();
    return { screen: SCREEN_END, best: 4 };
  }
  state.dialogue = 'Rani: “The key fits the little box — but the note says the ring sleeps where the kettle sings.”';
  return { screen: SCREEN_PLAY, best: 0 };
}

/** The scenes' shared facts, for tests: what each shot must show. */
export const SHOT_EXPECTATIONS = {
  start: { screen: SCREEN_TITLE, inventory: [], dialogue: LINES.intro },
  play: { screen: SCREEN_PLAY, inventory: [ITEM_KEY, ITEM_NOTE], dialogueStarts: 'Rani:' },
  end: { screen: SCREEN_END, inventory: [ITEM_KEY, ITEM_NOTE, ITEM_RING], dialogue: LINES.ring },
};
