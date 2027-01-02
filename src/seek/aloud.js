// How the phone's voice has to read some words to say them right. The family chose every form by ear, on their own device: do not "correct" them.
// Only the voice gets these, the screen always shows the normal word. [one, many after "Surask", many], the same order of forms for every word.
const SAY = {
  'avalynė avalynę': 'ava-lynė|ava-lynę',
  'astronautas astronautus astronautai': 'astro-nąutas|astro-nąutus|astro-nąutai',
  'aštuonkojis aštuonkojus aštuonkojai': 'aštuon kojis|aštuon kojus|aštuon kojai',
  'autokranas autokranus autokranai': 'auto krąnas|autokra-nus|auto kranai',
  'balionas balionus balionai': 'ba-lio-nas|ba-lio-nus|ba-lio-nai',
  'bananas bananus bananai': 'banąnas|banąnus|banąnai',
  'braškė braškes braškės': 'brąškė|brąškes|brąškės',
  'dažymo_volelis dažymo_volelius dažymo_voleliai': 'dąžymo volęlis|dąžymo volęlius|dąžymo volęeliai',
  'dėlionės_detalė dėlionės_detales dėlionės_detalės': 'dė-lio-nės de-tąlė|dė-lionės de-tą-les|dė-lio-nės de-tąlės',
  'drugelis drugelius drugeliai': 'drugęlis|drugęlius|drugęeliai',
  'duonos_kepalas duonos_kepalus duonos_kepalai': 'duonos kępalas|duonos kępalus|duonos kepalai',
  'kriaušė kriaušes kriaušės': 'kręušė|kręušes|kręušės',
  'krumpliaratis krumpliaračius krumpliaračiai': 'krum-plęratis|krum-plęračius|krum-plęračiai',
  'laivelis laivelius laiveliai': 'lai-vęlis|laivę-lius|lai-vęliai',
  'magnetas magnetus magnetai': 'mągnetas|mągnetus|mągnetai',
  'moliūgas moliūgus moliūgai': 'molijūgas|moliūgús|molijūgai',
  'oro_balionas oro_balionus oro_balionai': 'oro baliionas|oro baliionus|oro baliionai',
  'pica picas picos': 'pitsa|picas|picos',
  'plaktukas plaktukus plaktukai': 'plak-túkas|plak-TU-kus|plak-túkai',
  'puodelis puodelius puodeliai': 'puodęąlis|puo-DE-lius|puo-Dę-liai',
  'replės reples': 'ręplės|ręplias',
  'saulėgrąža saulėgrąžas saulėgrąžos': 'saulėėgrąža|sau-lė-grą-žas|sau-lė-grą-žos',
  'šlepetė šlepetes šlepetės': 'šle-pętė|šle-pe-tes|šle-pętės',
  'šalikas šalikus šalikai': 'šąlikas|šąlikus|šąlikai',
  'vilkelis vilkelius vilkeliai': 'vilkęęlis|vilke-lius|vilkęęliai',
};
export const ALOUD = Object.fromEntries(Object.entries(SAY).flatMap(([k, v]) => { const a = v.split('|'); return k.split(' ').map((w, i) => [w.replace('_', ' '), a[i]]); }));
const RE = new RegExp(`(^|[^\\p{L}])(${Object.keys(ALOUD).sort((a, b) => b.length - a.length).join('|')})(?!\\p{L})`, 'giu'); // the longest first: „oro balionas“ is not „balionas“; no lookbehind, older browsers stop at it
export const aloud = text => text.replace(RE, (_, before, w) => before + ALOUD[w.toLowerCase()]);
