import type { Chapter } from '../types';
import { NON_PARK, obj, say } from './helpers';

export const FERNHILL: Chapter = {
  id: 'fernhill',
  number: 6,
  town: 'Fernhill',
  title: 'The Wood and the Road',
  featured: 'noah',
  seed: 'campaign:fernhill',
  letter: [
    'Dear friend,',
    'Sofia was right about the tin cone. I made it from a cocoa tin. It was very effective and gave me a headache every Festival.',
    'Fernhill is the last town before the station. It sits on the edge of the old wood, and everyone has an opinion about how much of the wood to keep. Noah has the strongest opinion and the fewest words to express it. Help him find the balance.',
    'Yours, nearly home,\nElias',
  ],
  background: 'Fernhill is a hill village at the edge of the old beech wood. The railway cutting runs right through it. The village grew up between the wood and the line, and it has argued with both ever since.',
  intro: [
    say('noah', 'Fernhill. My favourite and my worst. People here want to build and people here want to keep the wood. Both are right.', {
      2: 'Back to Fernhill. Good. The wood\'s been waiting. Not impatiently. Woods don\'t do impatience.',
    }),
    say('noah', 'What I want is simple: one proper stretch of green, all joined up, so the deer can get from one end to the other. Homes beside it. Work away from it.'),
    say('noah', 'And a corner left wild. Just one. For no reason at all. That\'s the reason.'),
  ],
  mission: obj('fh-mission', 'Keep the wood and grow the village', {
    kind: 'allOf',
    parts: [
      obj('fh-wood', '3 Parks joined together', { kind: 'group', type: 'park', min: 3 }, {
        hint: 'A green corridor, not scattered lawns.',
        done: say('noah', 'Joined up. A deer could walk the whole length without crossing a road. That\'s the whole point.'),
      }),
      obj('fh-edge', '3 Houses next to a Park', { kind: 'touching', type: 'house', near: ['park'], min: 3 }, {
        hint: 'Homes along the edge of the wood.',
        done: say('noah', 'Three homes on the edge of the wood. They\'ll hear owls. Lucky them.'),
      }),
    ],
  }, { pleases: { noah: 2 } }),
  secondary: [
    obj('fh-buffer', 'No Factory touches a Park', { kind: 'apart', a: 'factory', b: 'park' }, {
      hint: 'Judged when the town is finished.',
      pleases: { noah: 1, henri: 1 },
    }),
    obj('fh-pond', 'A Well beside a Park', { kind: 'touching', type: 'well', near: ['park'], min: 1 }, {
      pleases: { noah: 1 },
      done: say('noah', 'A well at the edge of the green. Something to drink, something to watch. The robins approve.'),
    }),
  ],
  request: {
    ...obj('fh-request', 'A Park in a corner', { kind: 'corner', type: 'park' }, {
      hint: 'Noah wants one corner of the map left wild.',
      pleases: { noah: 2 },
      done: say('noah', 'A wild corner. Nobody will mow it. I\'ve put up a sign that says "Please don\'t." I\'m quite pleased with the sign.'),
    }),
    from: 'noah',
  },
  milestones: [
    { id: 'fh-m1', trigger: { on: 'turn', n: 1 }, line: say('noah', 'Begun. The wood is listening. So am I.') },
    { id: 'fh-m2', trigger: { on: 'objective', id: 'fh-wood' }, line: say('elias', 'Noah sent a feather in an envelope. No note. I\'m choosing to read it as "the corridor is finished".') },
    { id: 'fh-m3', trigger: { on: 'turn', n: 20 }, line: say('noah', 'Five plots left. You can see the station from here, if you squint.') },
  ],
  reactions: [
    { id: 'fh-r-heart', trigger: { on: 'pattern', spec: { kind: 'hub', type: 'park', near: NON_PARK, min: 4 } }, line: say('noah', 'A garden with neighbours on every side. Busy garden. It\'ll be fine. Gardens are tougher than people think.') },
    { id: 'fh-r-smoke', trigger: { on: 'pattern', spec: { kind: 'touching', type: 'park', near: ['factory'], min: 1 } }, line: say('noah', 'That Factory is right up against the green. The wood will notice. I\'m only saying.') },
  ],
  endings: {
    restored: 'Fernhill kept its wood and found room to grow. On the first evening Noah walked the green corridor end to end and counted three deer, two owls and one very surprised hedgehog.',
    recovering: 'Fernhill is greener than it was and busier than it was, though the balance isn\'t settled. Noah says that\'s Fernhill: always arguing, always alive.',
    identity: {
      farming: 'Noah: "Fields up to the wood\'s edge. Hedgerows between them. The birds like hedgerows. I like the birds."',
      market: 'Noah: "Busy little market at the edge of the wood. People come for bread and stay for a walk. That\'s a fair trade."',
      working: 'Noah: "Lots of work for a wood village. As long as the chimneys face the road and not the trees, I\'ll make peace with it."',
      garden: 'Noah: "Green. All the way through. I don\'t have a word for how this feels. I\'ll find one. Give me a year."',
      family: 'Noah: "Families on the edge of the wood. Children who know what an owl sounds like. That\'s worth more than anything I could plant."',
      crossroads: 'Noah: "Everything joined: homes, green, water, work. Like the wood, really. Roots under everything."',
      thriving: 'Noah: "Balanced. Built and wild at the same time. I didn\'t think Fernhill could do it. You did."',
    },
    request: 'The wild corner has a sign: "Please don\'t." Nobody has. A fox moved in on Thursday.',
    postscript: 'P.S. Noah sent half a map, torn from his bird book. Seven stations: every town you\'ve helped. Across the top it says "LANTH—", and in the margin there\'s a child\'s handwriting I know very well, because it\'s mine. Come to Old Station. — E.',
  },
  fragment: 'map',
};

export const OLD_STATION: Chapter = {
  id: 'oldstation',
  number: 7,
  town: 'Old Station',
  title: 'The Festival of Lights',
  featured: 'elias',
  seed: 'campaign:oldstation',
  letter: [
    'Dear friend,',
    '"I will run it again when I\'m stationmaster." I wrote that at fourteen. I became stationmaster at forty-one. By then there was nothing left to run, and I suppose I stopped reading my own margins.',
    'Old Station was the heart of the valley: every line came here, every Festival ended here. If it\'s to be the valley\'s centre again, it needs a bit of everything that the other six towns taught you.',
    'I\'ve wound the platform clock. I\'ve dusted the lanterns. I don\'t know if a train will come. But I\'d like to be ready, just in case.',
    'Yours, waiting on the platform,\nElias',
  ],
  background: 'Old Station is a town built around a railway station: a long platform, a ticket office with a glass-framed timetable, a goods yard and a square where the Festival used to end. The clock still keeps perfect time. Elias makes sure of it.',
  intro: [
    say('elias', 'Welcome to Old Station. I\'d offer you a ticket, but the machine only takes old money and I\'ve run out.', {
      2: 'Back on the platform. Good. I\'ve kept the lanterns dry. Old habits.',
    }),
    say('elias', 'This town has to be a little of every town: homes like Willowbrook, wells like Bellwater, a market like Market Cross. All of it, in one place, working together.'),
    say('elias', 'And one more thing. A well in front of a house, any house. When I was a boy the stationmaster\'s house had a pump outside, and I used to fill the lanterns there. I\'d like someone to have that again.'),
  ],
  mission: obj('os-mission', 'Make Old Station the valley\'s heart', {
    kind: 'allOf',
    parts: [
      obj('os-centre', 'Reach 85 points', { kind: 'points', min: 85 }, {
        hint: 'A thriving regional centre.',
        done: say('elias', 'Eighty-five. That\'s a busier town than Old Station was on its best day. Please don\'t tell the old stationmaster. Well. He\'s me. Don\'t tell me.'),
      }),
      obj('os-junction', 'A Well with 3 different neighbour types', { kind: 'variety', type: 'well', min: 3 }, {
        hint: 'The pump in the square, where every road meets.',
        done: say('elias', 'The well in the square, with all sorts round it. That\'s where we\'ll light the first lantern.'),
      }),
      obj('os-platform', 'A row with 5 different building types', { kind: 'rowVariety', min: 5 }, {
        hint: 'One platform, one stop for every kind of town.',
        done: say('elias', 'A row with a little of everything. Like the platform on Festival night: everyone, all at once.'),
      }),
    ],
  }, { pleases: { elias: 2 } }),
  secondary: [
    obj('os-everyone', 'Every building type scores', { kind: 'allTypesScore' }, {
      hint: 'Every kind of building earns at least 1 point overall.',
      pleases: { clara: 1, amelie: 1, noah: 1 },
      done: say('elias', 'Everyone\'s contributing. Every kind of building pulling its weight. The whole valley in one town.'),
    }),
    obj('os-home', 'A House scoring 5 or more', { kind: 'scoring', type: 'house', atLeast: 5, min: 1 }, {
      pleases: { amelie: 1, clara: 1 },
      done: say('elias', 'A house that scores five! Between two gardens, I expect. Whoever lives there will be very happy, and very hard to get out of bed.'),
    }),
  ],
  request: {
    ...obj('os-request', 'A Well doubles a House', { kind: 'wellDoubles', targets: ['house'] }, {
      hint: 'Elias wants a pump outside a home, like the one he filled lanterns at as a boy.',
      pleases: { elias: 2 },
      done: say('elias', 'A pump outside someone\'s front door. I\'ll go and fill a lantern there tonight. Just the one. For old times.'),
    }),
    from: 'elias',
  },
  milestones: [
    { id: 'os-m1', trigger: { on: 'turn', n: 1 }, line: say('elias', 'The first building at Old Station in thirty-one years. I\'ve noted the time. 4:17. Of course I have.') },
    { id: 'os-m2', trigger: { on: 'turn', n: 13 }, line: say('clara', 'We\'ve all come up for the day. Amélie brought the goat. Noah brought binoculars. Elias keeps checking his watch.') },
    { id: 'os-m3', trigger: { on: 'turn', n: 23 }, line: say('elias', 'Two plots left. I can hear something down the line. I\'m not going to say what. I don\'t want to jinx it.') },
  ],
  reactions: [
    { id: 'os-r-house', trigger: { on: 'pattern', spec: { kind: 'scoring', type: 'house', atLeast: 5, min: 1 } }, line: say('amelie', 'That house is between two gardens! I want to live there. Can I live there? The goat can stay with Noah.') },
  ],
  endings: {
    restored: 'The lanterns are lit along the platform. Down the line, round the bend, comes the sound Elias has been waiting forty years to hear.',
    recovering: 'Old Station has lights in its windows again, even if the square isn\'t quite the heart of the valley yet. Elias winds the clock and says, "Soon."',
    identity: {
      farming: 'Elias: "The goods yard\'s full of grain carts again. We used to send flour all down the line. Seems we will again."',
      market: 'Elias: "The station square is a market! Exactly as it was on Festival nights. Sofia says she\'s staying until spring."',
      working: 'Elias: "The goods yard is working. Rails going out, coal coming in. It\'s noisy and smoky and I\'ve missed it terribly."',
      garden: 'Elias: "Gardens all round the platform. When I was a porter, the stationmaster grew roses by the ticket office. Seems we\'ve outdone him."',
      family: 'Elias: "Families on the platform. Children asking when the train comes. I\'ve told them six. I\'ve always told them six."',
      crossroads: 'Elias: "Everything connects at Old Station again. Which is what a station is: the place where everything meets."',
      thriving: 'Elias: "A little of everything, and all of it working together. That\'s what this valley was. That\'s what it is again."',
    },
    request: 'There\'s a pump outside a house by the platform. Elias filled one lantern there and carried it, very carefully, to the end of the line.',
    postscript: 'P.S. Behind the timetable in the ticket office was the other half of Noah\'s map. Put together, the title reads in full. I\'d forgotten. Or I\'d stopped saying it. I won\'t now. — E.',
  },
  fragment: 'timetable',
};
