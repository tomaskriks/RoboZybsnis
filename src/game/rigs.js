import { kit, MAT } from '../core/gfx.js'; import { Find, PARTS_F } from './rig-find.js'; import { Length, Weight, Ramp, Gear, PARTS_A } from './rigs-a.js'; import { Float, Tank, Sling, Wire, PARTS_B } from './rigs-b.js'; import { Slide, Pulley, Beat, Bridge, PARTS_C } from './rigs-c.js';
export const RIGS = { find: Find, length: Length, weight: Weight, ramp: Ramp, gear: Gear, float: Float, tank: Tank, sling: Sling, wire: Wire, slide: Slide, pulley: Pulley, beat: Beat, bridge: Bridge };
export const PARTS = { ...PARTS_A, ...PARTS_B, ...PARTS_C, ...PARTS_F };
export const partModel = (key, id) => kit(PARTS[key][id].make).mesh(MAT.toy, false);
