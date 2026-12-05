import path from 'node:path';
import { writeJson } from './_registryUtils.mjs';
const outDir=process.argv[3]; const controls=[{controlProfileId:'default_keyboard_mouse',name:'Default Keyboard + Mouse',bindings:{move:'WASD',pulse:'Space',interact:'E'},provisionalSource:'fallback_seed'}]; writeJson(path.join(outDir,'controls.registry.json'),controls); console.log('Generated controls: 1');
