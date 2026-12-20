import type { Chapter } from '../types';
import { obj, say } from './helpers';

export const IRONWOOD: Chapter = {
  id: 'ironwood',
  number: 4,
  town: 'Ironwood',
  title: 'The Works',
  featured: 'henri',
  seed: 'campaign:ironwood',
  letter: [
    'Dear friend,',
    'About that ticket. "E.M." is me. I was the junior porter. I punched it myself and wrote "kept for next year" because I was fourteen and certain there\'d be a next year. There was, for a while. Then there wasn\'t.',
    'I didn\'t mention it sooner because it seemed silly, an old man getting sentimental over a scrap of card. Noah says it isn\'t silly. Noah is very persuasive for someone who barely speaks.',
    'Ironwood is next. The works made the rails for our line. Henri ran the floor there. He\'ll want the works running and his neighbours sleeping, and he\'s right on both counts.',
    'Yours, a little embarrassed,\nElias',
  ],
  background: 'Ironwood climbs a hillside of brick terraces under a row of tall chimneys. The works forged rails, tools and, for one famous year, the town bandstand. Now the gates are chained, and the terraces are half empty.',
  intro: [
    say('henri', 'Elias says you build towns. I built a works. Different thing. Let\'s see if you know the difference.', {
      2: 'Back for another go? Good. I\'ve sharpened my pencil.',
    }),
    say('henri', 'A works needs to be together, all in one place, sharing yards. And the people who work there need homes that aren\'t rattling every time a press comes down.'),
    say('henri', 'And somewhere green to eat your lunch. My mother used to say a man who eats lunch at his bench will die at his bench. She was dramatic. She was also right.'),
  ],
  mission: obj('iw-mission', 'Get the works running, and the town with it', {
    kind: 'allOf',
    parts: [
      obj('iw-quarter', '2 Factories side by side', { kind: 'group', type: 'factory', min: 2 }, {
        hint: 'A works yard, not scattered sheds.',
        done: say('henri', 'Two works sharing a yard. That\'s how you do it. One forge, one press, one tea urn.'),
      }),
      obj('iw-rest', '3 Houses scoring 3 or more', { kind: 'scoring', type: 'house', atLeast: 3, min: 3 }, {
        hint: 'Homes near Parks, away from Factories.',
        done: say('henri', 'Three homes where a man can actually sleep. My back thanks you. My lads\' backs thank you.'),
      }),
      obj('iw-lunch', 'A Park next to a Factory', { kind: 'touching', type: 'park', near: ['factory'], min: 1 }, {
        hint: 'Somewhere for the lunch break.',
        done: say('henri', 'A park by the works. Lunch on the grass. Mother would be smug.'),
      }),
    ],
  }, { pleases: { henri: 2 } }),
  secondary: [
    obj('iw-quiet', 'No House touches a Factory', { kind: 'apart', a: 'house', b: 'factory' }, {
      hint: 'Judged when the town is finished.',
      pleases: { henri: 1 },
    }),
    obj('iw-canteen', 'A Market touching both a Factory and a House', { kind: 'touchesAll', type: 'market', near: ['factory', 'house'] }, {
      hint: 'A canteen between the works and the terraces.',
      pleases: { henri: 1, clara: 1 },
      done: say('henri', 'A canteen between the works and the homes. Pasties on the way in, pasties on the way out.'),
    }),
  ],
  request: {
    ...obj('iw-request', 'A Well beside a Factory', { kind: 'touching', type: 'well', near: ['factory'], min: 1 }, {
      hint: 'Henri wants water for the quench tanks, "so we stop borrowing it from the duck pond".',
      pleases: { henri: 2 },
      done: say('henri', 'Water for the quench. The ducks can have their pond back. They\'ve been very patient.'),
    }),
    from: 'henri',
  },
  milestones: [
    { id: 'iw-m1', trigger: { on: 'turn', n: 1 }, line: say('henri', 'Right. Measure twice, place once. Go on then.') },
    { id: 'iw-m2', trigger: { on: 'objective', id: 'iw-quarter' }, line: say('elias', 'Henri telephoned to say the works gate is open. He hung up before I could reply. I think he was emotional.') },
    { id: 'iw-m3', trigger: { on: 'turn', n: 18 }, line: say('henri', 'Coming along. Not bad. I\'d hire you. Probationary.') },
  ],
  reactions: [
    { id: 'iw-r-noise', trigger: { on: 'pattern', spec: { kind: 'touching', type: 'house', near: ['factory'], min: 1 } }, line: say('henri', 'That house is up against the works. Whoever lives there will hear every shift change. I did, for twenty years.') },
    { id: 'iw-r-yard', trigger: { on: 'pattern', spec: { kind: 'group', type: 'factory', min: 3 } }, line: say('henri', 'Three works in one yard! Now that\'s a works. That\'s a proper works.') },
  ],
  endings: {
    restored: 'The Ironwood gates are open and the chimneys are breathing again. Henri walked the terraces at dusk and didn\'t hear a single press through a single wall.',
    recovering: 'The works is ticking over, though Ironwood isn\'t settled yet. Henri says machines need running in, and so do towns.',
    identity: {
      farming: 'Henri: "Farms in Ironwood? Never thought I\'d see it. Then again, the lads do eat."',
      market: 'Henri: "Shops and stalls everywhere. We make it, they sell it. That\'s a fair arrangement."',
      working: 'Henri: "A working town. A proper one. That\'s what Ironwood is and always was. Thank you for remembering."',
      garden: 'Henri: "More green than I\'d have planned. But I ate my lunch under a tree yesterday and nobody shouted at me. I could get used to it."',
      family: 'Henri: "The terraces are full. Kids on the steps. Washing on the lines. That\'s the sound of a town, that is."',
      crossroads: 'Henri: "Everything joined to everything. Like a good machine. Each bit making the next bit work."',
      thriving: 'Henri: "Work, homes, green, trade, all of it pulling together. That\'s not a town, that\'s a well-run shop floor."',
    },
    request: 'The quench tanks have their own Well now. Henri held a small ceremony. The ducks attended.',
    postscript: 'P.S. Henri found his mother\'s recipe pinned in the canteen: "Lanthorn loaves", baked for the Festival train. Lanthorn means lantern. "…HORN VALE" on the banner. I think the valley had a name, and I think I used to know it. — E.',
  },
  fragment: 'recipe',
};

export const MARKET_CROSS: Chapter = {
  id: 'marketcross',
  number: 5,
  town: 'Market Cross',
  title: 'Where the Roads Meet',
  featured: 'sofia',
  seed: 'campaign:marketcross',
  letter: [
    'Dear friend,',
    'Lanthorn. Lantern. Of course. The Festival of Lights, the lanterns on the platform, the bread pricked in a lantern pattern. "…horn Vale" was "Lanthorn Vale", I\'m nearly sure. It\'s on the tip of my tongue and has been for forty years.',
    'Market Cross is next: the crossroads at the middle of the valley, where every road and the railway meet. Sofia has traded there every autumn since before you were born. She\'ll want the stalls back. She\'ll also want to haggle with you. Let her win.',
    'Yours, with a dictionary open on the table,\nElias',
  ],
  background: 'Market Cross sits where four roads and the railway meet. It used to be the loudest place in the valley: carts, stalls, music, arguments about turnips. These days it\'s Sofia\'s cart, one man selling spoons and a lot of echo.',
  intro: [
    say('sofia', 'A planner! Excellent. I\'ve been waiting at this crossroads for thirty years for someone to fill it back up.', {
      2: 'Darling, you came back! I saved you the good spot. Well, all the spots are good. They\'re empty.',
    }),
    say('sofia', 'A market isn\'t about having lots of stalls. It\'s about what\'s next to them. A stall surrounded by variety sells everything; a stall surrounded by more stalls sells nothing to no one.'),
    say('sofia', 'Give me markets that see a bit of everything. And put one on the edge of town, so travellers spot it from the road.'),
  ],
  mission: obj('mc-mission', 'Bring the crossroads market back', {
    kind: 'allOf',
    parts: [
      obj('mc-bazaar', 'A Market with 4 different neighbour types', { kind: 'variety', type: 'market', min: 4 }, {
        hint: 'One stall that sees everything.',
        done: say('sofia', 'Four kinds of neighbour around one stall! That\'s a proper bazaar. I\'m going to need more ribbon.'),
      }),
      obj('mc-trade', 'Markets score 14 points', { kind: 'points', types: ['market'], min: 14 }, {
        hint: 'All Markets together.',
        done: say('sofia', 'Fourteen points of trade! The spoon man has hired an assistant.'),
      }),
    ],
  }, { pleases: { sofia: 2 } }),
  secondary: [
    obj('mc-custom', '2 Markets next to a House', { kind: 'touching', type: 'market', near: ['house'], min: 2 }, {
      pleases: { sofia: 1, clara: 1 },
      done: say('sofia', 'Customers living right next door. Bless them. They always forget something.'),
    }),
    obj('mc-fountain', 'A Well doubles a Market', { kind: 'wellDoubles', targets: ['market'] }, {
      hint: 'A Well beside a Market that is its best neighbour.',
      pleases: { sofia: 1, elias: 1 },
      done: say('sofia', 'A fountain by the stalls. People stop to drink and stay to buy. Oldest trick there is.'),
    }),
  ],
  request: {
    ...obj('mc-request', 'A Market on the edge of town', { kind: 'edge', type: 'market' }, {
      hint: 'Sofia wants a stall travellers can see from the road.',
      pleases: { sofia: 2 },
      done: say('sofia', 'A stall right by the road! Every cart that passes will see it. I\'m going to wave at all of them.'),
    }),
    from: 'sofia',
  },
  milestones: [
    { id: 'mc-m1', trigger: { on: 'turn', n: 1 }, line: say('sofia', 'Open for business! Well. Open for planning business.') },
    { id: 'mc-m2', trigger: { on: 'turn', n: 13 }, line: say('sofia', 'Halfway! A cart from over the hill just asked for directions. Directions! To here!') },
    { id: 'mc-m3', trigger: { on: 'objective', id: 'mc-bazaar' }, line: say('elias', 'Sofia says the crossroads is loud again. She sounded hoarse. From shouting prices, I assume.') },
  ],
  reactions: [
    { id: 'mc-r-cluster', trigger: { on: 'pattern', spec: { kind: 'group', type: 'market', min: 2 } }, line: say('sofia', 'Two stalls side by side. They\'ll compete. Competition is fun, but variety pays better.') },
  ],
  endings: {
    restored: 'Market Cross is loud again. Carts from three valleys stopped on Saturday, and Sofia sold her last ribbon to a man who didn\'t need ribbon.',
    recovering: 'The crossroads is busier than it was, though not yet the roaring market Sofia remembers. "It\'s a murmur," she says. "Murmurs grow."',
    identity: {
      farming: 'Sofia: "Fields round the crossroads! Fresh produce at every stall. The travellers are thrilled; they\'ve had nothing but biscuits for days."',
      market: 'Sofia: "A market town. A real one. I can hear it. Oh, I can hear it. Give me a moment."',
      working: 'Sofia: "Workshops at the crossroads. Tools, rails, bandstands. The carts leave heavier than they arrive. Excellent for trade."',
      garden: 'Sofia: "Gardens at the crossroads. Travellers stop to rest and end up staying for lunch. Very good for business, darling."',
      family: 'Sofia: "So many families! Children running between the stalls. I\'ve started selling sweets. Strictly for the economy."',
      crossroads: 'Sofia: "Everything connects to everything. That\'s what a crossroads is for! You understood it better than the people who named it."',
      thriving: 'Sofia: "A little of everything and everyone. That\'s the best kind of market. That\'s the best kind of anything."',
    },
    request: 'Sofia set up her own stall by the road. She waves at every cart. Most of them wave back. Some of them stop.',
    postscript: 'P.S. Sofia found an old Festival invitation in her ribbon tin. "The Special leaves Market Cross at six." She says a porter boy used to shout the times through a tin cone. She remembers him being very serious. I was. — E.',
  },
  fragment: 'invitation',
};
