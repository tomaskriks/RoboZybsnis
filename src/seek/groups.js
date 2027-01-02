// What a box can ask for besides one kind of thing.
// t: name on the box. a: after "Surask" (many). g: m or f; one: a single word for all of it (visa avalynė). Clues start with "viską," and have no gender.
// yes: surely belongs. may: somebody could argue that it belongs, so such a thing is never in the picture
// while this box is asked for (two independent judges went through all things for every box).
const G = {
  tools: ['Įrankiai', 'įrankius', 'm', 'wrench hammer driver saw pliers drill', 'brush roller shovel rake scissors nail bolt nut key spray torch magnet barrow fork spoon glue watercan compass bucket stopwatch axe tape pencil marker hardhat binoculars'],
  clothes: ['Drabužiai', 'drabužius', 'm', 'shirt trousers jumper jacket dress sock', 'raincoat scarf winterhat cap glove boot sneaker sandal slipper glasses helmet hardhat crown backpack'],
  shoes: ['Avalynė', 'avalynę', 'one', 'boot sneaker sandal slipper', ''],
  toys: ['Žaislai', 'žaislus', 'm', 'teddy doll blocks top pyramid duck puzzle', 'car bus tractor excavator dumper mixer crane firetruck police ambulance racecar train ball robot rocket kite balloon robodog football basketball tennis skateboard scooter bicycle plane heli sailboat hotair ufo crown drum piano maraca trumpet guitar bell book cat dog rabbit alien astronaut dino bucket shovel gift tent flag magnet palette cone'],
  fruit: ['Vaisiai', 'vaisius', 'm', 'apple banana pear orange lemon pineapple', 'strawberry cherry blueberry tomato pumpkin pepper cucumber corn acorn'],
  berries: ['Uogos', 'uogas', 'f', 'strawberry cherry blueberry', 'tomato'],
  veg: ['Daržovės', 'daržoves', 'f', 'carrot tomato cucumber cabbage pepper pumpkin', 'corn mushroom lemon'],
  sweets: ['Saldumynai', 'saldumynus', 'm', 'candy lollipop icecream cake cookie donut', ''],
  dishes: ['Indai', 'indus', 'm', 'cup plate pot pan teapot', 'spoon fork thermos bucket trophy flowerpot watercan canister'],
  flowers: ['Gėlės', 'gėles', 'f', 'tulip daisy sunflower rose', 'flowerpot leaf'],
  animals: ['Gyvūnai', 'gyvūnus', 'm', 'cat dog rabbit hedgehog frog turtle', 'bird fish crab octopus whale seastar snail bee butterfly ladybird teddy duck dino robodog shell alien'],
  bugs: ['Vabzdžiai', 'vabzdžius', 'm', 'bee butterfly ladybird', 'snail crab octopus'],
  sea: ['Jūros gyvūnai', 'jūros gyvūnus', 'm', 'fish crab seastar octopus whale', 'turtle shell duck frog snail sailboat anchor'],
  mushrooms: ['Grybai', 'grybus', 'm', 'mushroom flyagaric', ''],
  diggers: ['Statybinės mašinos', 'statybines mašinas', 'f', 'excavator dumper mixer crane', 'tractor barrow firetruck drill shovel hardhat brick cone'],
  helpers: ['Su švyturėliais', 'mašinas su švyturėliais', '', 'firetruck police ambulance', 'heli crane tractor racecar'],
  music: ['Muzikos instrumentai', 'muzikos instrumentus', 'm', 'guitar drum trumpet maraca piano', 'bell headphones'],
  balls: ['Kamuoliai', 'kamuolius', 'm', 'ball football basketball', 'tennis planet balloon orange'],
  fly: ['Skraido', 'viską, kas skraido', '', 'plane heli rocket hotair ufo bee butterfly bird kite ladybird', 'balloon satellite star planet leaf astronaut alien duck robodog dino ball football basketball'],
  wheels: ['Su ratais', 'viską, kas turi ratus', '', 'car bus tractor dumper mixer crane firetruck police ambulance racecar bicycle scooter skateboard train barrow', 'excavator plane heli suitcase tyre wheel robot robodog backpack lifebuoy gear roller'],
  light: ['Šviečia', 'viską, kas šviečia', '', 'bulb torch lantern lamp lights', 'car bus tractor excavator dumper mixer crane firetruck police ambulance racecar train star cake planet ufo camera robot robodog rocket astronaut satellite battery plane heli hotair headphones bicycle scooter clock stopwatch hardhat sunflower'],
  hats: ['Ant galvos', 'viską, ką dedamės ant galvos', '', 'cap winterhat helmet hardhat crown', 'headphones glasses scarf raincoat'],
  rain: ['Nuo lietaus', 'viską, kas saugo nuo lietaus', '', 'umbrella boot raincoat', 'jacket cap winterhat backpack car bus tent helmet jumper trousers bucket'],
  eat: ['Valgoma', 'viską, ką galima valgyti', '', 'apple banana pear orange lemon pineapple strawberry cherry blueberry carrot tomato cucumber cabbage pepper pumpkin corn candy lollipop icecream cake cookie donut bread cheese egg pizza', 'mushroom flyagaric acorn fish crab octopus sunflower spoon fork leaf shell snail'],
  sketch: ['Piešiame', 'viską, kuo piešiame', '', 'pencil marker brush', 'palette roller spray bucket scissors glue book'],
  prizes: ['Taurės ir medaliai', 'taures ir medalius', '', 'trophy medal', 'crown gift flag cake star tulip daisy rose sunflower candy balloon teddy ball'],
};
export const GROUPS = Object.fromEntries(Object.entries(G).map(([k, [t, a, g, yes, may]]) => [k, { t, a, g, yes: yes.split(' '), may: may ? may.split(' ') : [] }]));
// Things a small child could take for each other: never in different boxes of one picture.
export const ALIKE = ['tomato apple', 'orange basketball', 'orange ball', 'planet ball', 'planet basketball', 'tyre gear', 'donut tyre', 'donut lifebuoy', 'tyre lifebuoy', 'helmet hardhat', 'cap hardhat', 'cap winterhat', 'key wrench', 'nut gear', 'bolt nail', 'bolt driver', 'car racecar', 'car police', 'police ambulance', 'boot sneaker', 'sneaker slipper', 'sandal slipper', 'robot robodog', 'balloon hotair', 'plane rocket', 'lantern thermos', 'torch thermos', 'pencil marker', 'star seastar', 'jacket raincoat', 'jacket jumper', 'watercan teapot', 'pot teapot', 'lollipop candy', 'spoon fork', 'cherry tomato', 'cherry apple', 'bulb pear', 'canister thermos', 'wheel tyre', 'compass clock', 'compass stopwatch', 'clock stopwatch', 'mushroom flyagaric', 'snail shell', 'ladybird turtle', 'bird duck', 'cheese pizza', 'flag kite', 'wheel lifebuoy', 'torch marker', 'plate donut', 'plate ufo', 'shovel spoon', 'rake fork', 'lemon banana', 'acorn pinecone', 'dumper mixer', 'crane excavator', 'excavator dumper', 'mixer crane', 'dumper crane', 'mixer excavator', 'satellite plane', 'telescope binoculars', 'binoculars camera', 'football basketball'].map(s => s.split(' '));
