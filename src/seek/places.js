// The ten places, six levels each: one path from 1 to 60. Every place starts a bit easier than the last one ended, but harder than the last one started
// (test/seek.test.mjs checks that curve). A level is a list of rounds; a round is the boxes shown together (1 or 3).
// A box: kind | group | group(kinds to use) | kind:COLOUR, and *n for how many (otherwise the level's n).
// red(kinds), blue, green, yellow: everything of that colour, whatever it is. Level 4 is about colours: first the colour alone, in later places colour and thing together.
// mode: pairs (find two the same), dark (a torch follows the finger). wide: the place is 2 or 3 screens wide, one drags it. roomy: no furniture and much more floor, everything at the same scale. into: what the things are put in. plus: one more kind for the pairs when a child gets more things (grade in level.js).
// sticker: the drawing he gets for the garage once all six are done.
const L = (n, rounds, more) => ({ n, rounds: rounds.split(' / ').map(r => r.trim().split(' ')), ...more });
export const PLACES = [
  { id: 'garage', sticker: ['helmet', 0], name: 'Garažas', color: '#3f8cf0', hi: 'Garaže tikra netvarka!', done: 'Garažas sutvarkytas!', levels: [
    L(3, 'tyre / cone / helmet'), L(4, 'hammer / battery / gear'), L(2, 'tyre tools helmet / cone spring battery'),
    L(4, 'red(helmet,bucket,hardhat,car,canister) / blue(helmet,bucket,cap,car,canister) / yellow(bucket,hardhat,car,canister,boot) / green(helmet,bucket,cap,car,canister)', { roomy: true }), L(3, 'battery / wheel / tools', { mode: 'dark', power: true, beam: 1.15, hi: 'Dingo elektra! Reikia baterijų!' }),
    L(3, 'tyre helmet battery / spring*2 cone*2 bucket*2 / tools*2 cap*2 bulb*2', { roomy: true })] },
  { id: 'bedroom', sticker: ['teddy', 0], name: 'Vaikų kambarys', color: '#e9559b', hi: 'Kambaryje tikra netvarka!', done: 'Kambarys sutvarkytas!', levels: [
    L(4, 'teddy / sock / book'), L(4, 'clock / cup / shoes / gift'), L(3, 'pencil lamp sock / toys shoes scissors'),
    L(5, 'green(sock,balloon,book,shirt,backpack) / red(sock,balloon,book,dress,backpack) / blue(sock,balloon,book,shirt,trousers) / yellow(sock,balloon,book,puzzle,shirt)', { roomy: true }), L(8, 'sock,glove,slipper', { mode: 'pairs', plus: 'cap' }),
    L(3, 'shoes hats(cap,winterhat) book / clothes sketch(pencil,marker) gift / toys cup umbrella', { roomy: true, into: 'case', hi: 'Ruošiamės į kelionę! Kraunamės lagaminus!', done: 'Lagaminai sukrauti!' })] },
  { id: 'kitchen', sticker: ['pizza', 0], name: 'Virtuvė', color: '#ff8a1f', hi: 'Virtuvėje viskas susimaišė!', done: 'Virtuvė sutvarkyta!', levels: [
    L(4, 'apple / cup / carrot / pizza'), L(5, 'egg / spoon / veg(carrot,cucumber,cabbage,pepper) / fruit(apple,banana,pear,pineapple)'), L(4, 'spoon egg pizza / fruit(banana,pear,orange,apple) dishes sweets(candy,cookie,cake,icecream)'),
    L(5, 'yellow(banana,lemon,cheese,cup,pepper) / red(apple,tomato,strawberry,cup,pot) / blue(cup,pot,teapot,pan,plate) / green(apple,pepper,cup,pot,teapot)', { roomy: true }), L(4, 'banana*3 bread*2 cheese*3 / egg*4 carrot*3 icecream*2 / donut*3 tomato*3 cabbage*2', { into: 'basket', hi: 'Einame į parduotuvę! Dėk viską į krepšius!', done: 'Visi pirkiniai krepšiuose!' }),
    L(4, 'berries(strawberry,blueberry) fork corn / veg(carrot,cucumber,cabbage,pepper) dishes(cup,pot,pan,plate) egg / fruit(apple,banana,pear,orange,pineapple) sweets(candy,cookie,cake,icecream) cheese', { wide: 2 })] },
  { id: 'track', sticker: ['trophy', 0], name: 'Lenktynių trasa', color: '#e5382c', hi: 'Po lenktynių liko tikra netvarka!', done: 'Trasa sutvarkyta!', levels: [
    L(4, 'cone / flag / tyre / stopwatch'), L(5, 'helmet / trophy / racecar / canister'), L(4, 'racecar flag stopwatch / tools(wrench,hammer,pliers,drill) cone glove'),
    L(6, 'red(racecar,helmet,cap,canister,bicycle,hardhat) / blue(racecar,helmet,cap,canister,bicycle,bus) / green(racecar,helmet,cap,canister,bicycle,bus) / yellow(racecar,canister,bus,hardhat,car)', { roomy: true }), L(6, 'flag / prizes / hats(helmet,cap) / wheels(racecar,bicycle,scooter,skateboard)', { roomy: true }),
    L(5, 'flag helpers canister / prizes lights helmet / tools cone headphones', { wide: 2 })] },
  { id: 'garden', sticker: ['ladybird', 0], name: 'Sodas', color: '#2fb257', hi: 'Sode daug darbo!', done: 'Sodas sutvarkytas!', levels: [
    L(5, 'tulip / carrot / watercan / birdhouse'), L(6, 'flowers / veg / snail / rake'), L(5, 'flowers bugs veg / shovel birdhouse acorn', { roomy: true }),
    L(3, 'watercan:RED rake:BLUE tulip:YELLOW / watercan:BLUE rake:GREEN tulip:PURPLE / watercan:GREEN rake:RED tulip:PINK', { roomy: true }), L(7, 'fly(bee,butterfly,bird) / animals(cat,hedgehog,frog,rabbit) / eat(strawberry,carrot,cucumber,apple) / watercan', { roomy: true }),
    L(5, 'flowers bugs(bee,butterfly) watercan / berries birdhouse shovel / animals(cat,dog,rabbit,hedgehog) veg(carrot,cabbage,cucumber,pumpkin) acorn', { wide: 2, roomy: true })] },
  { id: 'lab', sticker: ['robot', 0], name: 'Robotų dirbtuvės', color: '#8f5bd8', hi: 'Robotai viską išmėtė!', done: 'Dirbtuvės sutvarkytos!', levels: [
    L(5, 'robot / bolt / magnet / headphones'), L(6, 'battery / gear / spring / bulb', { mode: 'dark', power: true, beam: 1, hi: 'Dingo elektra! Reikia baterijų!' }), L(5, 'robot camera battery / tools(wrench,hammer,saw,pliers) light(bulb,lamp) gear', { roomy: true }),
    L(4, 'robot:RED headphones:BLUE car:GREEN / robot:BLUE headphones:GREEN car:RED / robot:GREEN headphones:RED car:BLUE', { roomy: true }), L(11, 'robot,rocket,gear,bulb', { mode: 'pairs', plus: 'car' }),
    L(5, 'robot battery gear / bolt magnet spring / tools(wrench,hammer,saw,pliers) bulb headphones', { wide: 2 })] },
  { id: 'beach', sticker: ['crab', 0], name: 'Paplūdimys', color: '#1fa7c9', hi: 'Paplūdimyje pilna daiktų!', done: 'Paplūdimys sutvarkytas!', levels: [
    L(5, 'shell / crab / ball / lifebuoy'), L(6, 'sea / glasses / sandal / balls(ball,football)'), L(5, 'sailboat anchor fruit(orange,banana,pineapple,pear) / turtle shell glasses', { roomy: true }),
    L(4, 'umbrella:RED sandal:BLUE fish:YELLOW / umbrella:BLUE sandal:GREEN fish:RED / umbrella:YELLOW sandal:RED fish:BLUE', { roomy: true }), L(7, 'sea / eat(icecream,apple,banana) / fly(kite,bird,plane) / bucket', { roomy: true }),
    L(6, 'sea(fish,crab,octopus,whale) ball glasses / umbrella sandal bucket / lifebuoy sweets(icecream,lollipop,cookie) kite', { wide: 3 })] },
  { id: 'site', sticker: ['excavator', 0], name: 'Statybos', color: '#e0a400', hi: 'Statybose viskas išmėtyta!', done: 'Statybų aikštelė sutvarkyta!', levels: [
    L(4, 'hardhat brick shovel / cone bucket nail'), L(6, 'barrow / diggers / nail / tools(hammer,saw,pliers,wrench)'), L(6, 'brick hardhat eat(bread,apple,banana,carrot) / diggers tape bucket', { roomy: true }),
    L(11, 'hardhat,bucket,tractor,barrow', { mode: 'pairs' }), L(5, 'battery / hardhat cone brick / diggers', { mode: 'dark', power: true, beam: .9, hi: 'Statybose dingo elektra! Reikia baterijų!' }),
    L(6, 'wheels(dumper,mixer,crane,tractor) nail hardhat / brick stopsign bucket / tools(hammer,saw,pliers,drill) lights cone', { wide: 3 })] },
  { id: 'camp', sticker: ['tent', 0], name: 'Stovykla', color: '#37a06a', hi: 'Metas sutvarkyti stovyklą!', done: 'Stovykla sutvarkyta!', levels: [
    L(4, 'tent mushroom lantern / drum cup leaf'), L(6, 'rain / music(guitar,drum,maraca,trumpet) / animals(hedgehog,rabbit,frog,dog) / leaf'), L(6, 'mushrooms leaf thermos / map axe pinecone', { roomy: true }),
    L(3, 'tent:RED backpack:GREEN thermos:BLUE / tent:BLUE backpack:RED thermos:GREEN / tent:GREEN backpack:BLUE thermos:RED', { roomy: true }), L(4, 'light(torch,lantern)*6 / animals(hedgehog,rabbit,frog,dog) tent backpack', { mode: 'dark', beam: .86, hi: 'Stovykloje jau naktis!' }),
    L(6, 'animals(hedgehog,rabbit,frog,dog) light(torch,lantern) map / mushrooms backpack music(guitar,drum,maraca,trumpet) / rain binoculars cup', { wide: 2, roomy: true })] },
  { id: 'space', sticker: ['rocket', 0], name: 'Kosminė stotis', color: '#4a5fd0', hi: 'Kosminėje stotyje viskas išsimėtė!', done: 'Kosminė stotis sutvarkyta!', levels: [
    L(4, 'rocket planet star / robot ufo battery'), L(5, 'satellite astronaut battery / fly(rocket,ufo,heli) telescope tools(wrench,hammer,saw,pliers)', { roomy: true }), L(5, 'robot:GREEN planet:RED rocket:BLUE / robot:RED planet:BLUE rocket:GREEN / robot:BLUE planet:GREEN rocket:RED', { wide: 2, roomy: true }),
    L(11, 'ufo,rocket,planet,robot', { mode: 'pairs' }), L(4, 'battery / star planet rocket / alien astronaut robot', { mode: 'dark', power: true, beam: .8, hi: 'Kosminėje stotyje dingo elektra! Reikia baterijų!' }),
    L(7, 'planet:RED robot:BLUE astronaut / planet:GREEN robot:RED star / fly(rocket,ufo,heli) battery tools(wrench,hammer,saw,pliers)', { wide: 3, roomy: true })] },
];
export const COUNT = 60, placeOf = id => PLACES[Math.floor((id - 1) / 6)], levelOf = id => placeOf(id).levels[(id - 1) % 6];
