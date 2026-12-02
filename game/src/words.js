// LAST-LETTER LEAGUE — the word list.
//
// Every entry is an original word with an original absurd definition, written
// for this game. The engine chains words: the last letter of the word you just
// solved is the first letter of the next one, so the list is grouped by first
// letter and covers every letter that commonly ends a word (A, D, E, G, K, L,
// M, N, O, R, S, T, U, W, Y) plus the rare ones (J, Q, X, Z) so a chain never
// runs dry. Words are plain A-Z, no spaces, no repeats.

export const WORDS = [
  // A
  { word: 'ANCHOR', definition: 'A heavy metal pet that keeps boats from wandering off.' },
  { word: 'APPLE', definition: 'A fruit that keeps doctors employed, allegedly.' },
  { word: 'ASTRONAUT', definition: 'Someone whose job is literally out of this world.' },
  { word: 'ALARM', definition: 'A tiny rooster that lives inside your phone.' },
  // B
  { word: 'BANANA', definition: 'A yellow boomerang you can peel and eat.' },
  { word: 'BRIDGE', definition: 'A road that got tired of the river and walked over it.' },
  { word: 'BALLOON', definition: 'A bag of air with big dreams of floating away.' },
  { word: 'BEE', definition: 'A tiny flying worker in a striped uniform.' },
  // C
  { word: 'CANDLE', definition: 'A stick of wax that eats fire for a living.' },
  { word: 'CAMEL', definition: 'A desert ship that never needs fuel, only snacks.' },
  { word: 'CLOUD', definition: 'A floating pillow that sometimes cries on everyone.' },
  { word: 'CLOCK', definition: 'A face with hands that never stops pointing.' },
  // D
  { word: 'DOLPHIN', definition: 'A sea mammal that smiles for a living.' },
  { word: 'DRAGON', definition: 'A flying lizard with a serious fire-breathing problem.' },
  { word: 'DESK', definition: 'A flat wooden field where homework goes to wait.' },
  { word: 'DONUT', definition: 'A cake that learned to swim in a ring.' },
  // E
  { word: 'ELEPHANT', definition: 'A grey giant with a built-in garden hose.' },
  { word: 'EAGLE', definition: 'A bird with the eyesight of a detective.' },
  { word: 'ECHO', definition: 'The only friend who repeats everything you say.' },
  { word: 'ENGINE', definition: 'A metal heart that drinks oil and hums.' },
  // F
  { word: 'FROG', definition: 'A green jumper that croaks karaoke at night.' },
  { word: 'FEATHER', definition: "A bird's lightweight umbrella." },
  { word: 'FLASHLIGHT', definition: 'A pocket sun for people afraid of the dark.' },
  { word: 'FROST', definition: "Winter's glitter, left on the grass overnight." },
  // G
  { word: 'GUITAR', definition: 'A wooden box with six strings and a lot of feelings.' },
  { word: 'GHOST', definition: 'A sheet with unfinished business.' },
  { word: 'GARDEN', definition: 'A slow restaurant where the food grows itself.' },
  { word: 'GIRAFFE', definition: 'A horse that stretched to reach the top shelf.' },
  // H
  { word: 'HAMMOCK', definition: 'A bed that hangs out between two trees.' },
  { word: 'HELICOPTER', definition: "A dragonfly with a pilot's license." },
  { word: 'HONEY', definition: 'Bee-made gold you can spread on toast.' },
  { word: 'HARBOR', definition: 'A parking lot for boats.' },
  // I
  { word: 'IGLOO', definition: 'A freezer you can live in.' },
  { word: 'ISLAND', definition: 'A mountain that decided to go swimming.' },
  { word: 'INK', definition: 'Liquid midnight for pens.' },
  { word: 'IVY', definition: 'A plant that climbs walls for a living.' },
  // J
  { word: 'JELLY', definition: 'A wobble you can eat with a spoon.' },
  { word: 'JACKET', definition: 'A portable hug with pockets.' },
  { word: 'JUNGLE', definition: 'A forest that never learned to whisper.' },
  { word: 'JUMP', definition: 'A brief argument with gravity.' },
  // K
  { word: 'KITE', definition: 'A diamond that flies on a string.' },
  { word: 'KOALA', definition: 'A sleepy grey bear that hugs trees for a living.' },
  { word: 'KEY', definition: 'A tiny metal password.' },
  { word: 'KETTLE', definition: 'A pot that whistles when it is upset.' },
  // L
  { word: 'LADDER', definition: 'Stairs that gave up halfway.' },
  { word: 'LANTERN', definition: 'A candle with a glass bodyguard.' },
  { word: 'LEMON', definition: 'A sour yellow sun you can squeeze.' },
  { word: 'LION', definition: 'A cat that never learned to be small.' },
  // M
  { word: 'MIRROR', definition: 'A glass that copies your face every morning.' },
  { word: 'MOON', definition: "Earth's night light, on a very slow dimmer." },
  { word: 'MAGNET', definition: 'A metal matchmaker that loves iron.' },
  { word: 'MAPLE', definition: 'A tree that makes breakfast taste better.' },
  // N
  { word: 'NEST', definition: "A bird's homemade basket." },
  { word: 'NEEDLE', definition: 'A tiny sword that sews.' },
  { word: 'NIGHT', definition: "The sun's day off." },
  { word: 'NOODLE', definition: 'A slippery string you slurp.' },
  // O
  { word: 'OCTOPUS', definition: 'An eight-armed hug machine.' },
  { word: 'OVEN', definition: 'A hot box that turns dough into dinner.' },
  { word: 'OASIS', definition: 'A puddle with big dreams in the desert.' },
  { word: 'ONION', definition: 'A vegetable that makes you cry before you cook it.' },
  // P
  { word: 'PENGUIN', definition: 'A bird in a tuxedo that forgot how to fly.' },
  { word: 'PILLOW', definition: 'A cloud that lives on your bed.' },
  { word: 'PIRATE', definition: 'A sailor with a strong opinion about treasure.' },
  { word: 'POPCORN', definition: 'Corn that explodes when it gets excited.' },
  // Q
  { word: 'QUEUE', definition: 'A line of people pretending not to be impatient.' },
  { word: 'QUILT', definition: 'A blanket made of tiny fabric stories.' },
  { word: 'QUEST', definition: 'A trip with a dramatic name.' },
  // R
  { word: 'RAINBOW', definition: "The sky's way of showing off after rain." },
  { word: 'ROCKET', definition: 'A firework with somewhere important to go.' },
  { word: 'RIVER', definition: 'A road made of water that never stops moving.' },
  { word: 'ROBOT', definition: 'A metal friend who never needs sleep.' },
  // S
  { word: 'SNAIL', definition: 'A slug with a portable house.' },
  { word: 'STORM', definition: 'The sky throwing a loud tantrum.' },
  { word: 'SHADOW', definition: 'Your dark twin that copies every move.' },
  { word: 'SPONGE', definition: 'A yellow square that drinks for a living.' },
  // T
  { word: 'TURTLE', definition: 'A slow walker with a built-in home.' },
  { word: 'TORNADO', definition: 'A spinning tantrum of wind.' },
  { word: 'TELESCOPE', definition: 'A pirate’s spyglass for grown-up stargazers.' },
  { word: 'THUNDER', definition: "The sky clearing its throat." },
  // U
  { word: 'UMBRELLA', definition: 'A portable roof for one.' },
  { word: 'UNICORN', definition: 'A horse with a built-in ice-cream cone.' },
  { word: 'UNIFORM', definition: 'Matching clothes for people with the same job.' },
  // V
  { word: 'VOLCANO', definition: 'A mountain with a very hot temper.' },
  { word: 'VIOLIN', definition: 'A wooden box that cries beautifully.' },
  { word: 'VILLAGE', definition: 'A town that stayed small on purpose.' },
  // W
  { word: 'WHALE', definition: 'A swimming bus with a fountain on its head.' },
  { word: 'WINDOW', definition: 'A glass hole that lets the outside in.' },
  { word: 'WIZARD', definition: 'A person with a hat full of tricks.' },
  { word: 'WALLET', definition: 'A tiny pocket bank for grown-ups.' },
  // X
  { word: 'XRAY', definition: 'A photo that sees through your excuses.' },
  // Y
  { word: 'YACHT', definition: 'A floating house for people who hate traffic.' },
  { word: 'YARN', definition: 'Spaghetti for sweaters.' },
  // Z
  { word: 'ZEBRA', definition: 'A horse that got dressed in a hurry.' },
  { word: 'ZIPPER', definition: 'Teeth that hold your jacket together.' },
];

/** Words grouped by first letter, for the chain picker. */
export function byFirstLetter() {
  const map = new Map();
  for (const entry of WORDS) {
    const key = entry.word[0];
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(entry);
  }
  return map;
}
