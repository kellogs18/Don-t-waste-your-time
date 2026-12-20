import type { Chapter } from '../types';
import { NON_PARK, obj, say } from './helpers';

export const WILLOWBROOK: Chapter = {
  id: 'willowbrook',
  number: 1,
  town: 'Willowbrook',
  title: 'The Shop with the Bell',
  featured: 'clara',
  seed: 'campaign:willowbrook',
  letter: [
    'Dear friend,',
    'You won\'t know me. I was the stationmaster at Old Station until the trains stopped, which was longer ago than I like to count. Since then the valley has been quietly forgetting itself: one shutter, one empty field, one locked gate at a time.',
    'I\'m told you have a knack for little towns. I have seven of them, and a festival nobody has lit in years. Would you start with Willowbrook? Clara keeps the shop there. She\'ll pretend she doesn\'t need help. She does.',
    'With hope, and a timetable I keep for no good reason,\nElias Marlow',
  ],
  background: 'Willowbrook sits where the river bends under the willows. It used to be the first stop on the line. Now it\'s a handful of shuttered cottages, an overgrown green and one stubborn general store with a brass bell over the door.',
  intro: [
    say('clara', 'Elias sent you? He\'s been writing to people for years. You\'re the first one who turned up. Come in, mind the mop.', {
      2: 'Back again? I\'ve already put the kettle on. Let\'s see what we can make of the old place this time.',
    }),
    say('clara', 'Here\'s the thing. A village needs three things: somewhere to live, something to eat, and somewhere to bump into each other. We\'ve got a shop, which covers about a third of the third one.'),
    say('clara', 'Give people homes next to something worth walking to, get a few fields going, and give us a proper gathering place. I\'ll handle the gossip.'),
  ],
  mission: obj('wb-mission', 'Bring Willowbrook back to life', {
    kind: 'allOf',
    parts: [
      obj('wb-homes', '4 Houses next to a Park or Market', { kind: 'touching', type: 'house', near: ['park', 'market'], min: 4 }, {
        hint: 'Homes worth living in.',
        done: say('clara', 'Four families with somewhere to walk to. I can hear doors opening already.'),
      }),
      obj('wb-fields', 'A row with 3 Farms', { kind: 'row', type: 'farm', min: 3 }, {
        hint: 'Food that doesn\'t come in a tin.',
        done: say('clara', 'Proper fields in a row. Eggs that weren\'t on a lorry for three days. Imagine.'),
      }),
      obj('wb-heart', 'A Market or Park touching 3 Houses', {
        kind: 'anyOf',
        parts: [
          obj('wb-heart-m', 'A Market touching 3 Houses', { kind: 'hub', type: 'market', near: ['house'], min: 3 }),
          obj('wb-heart-p', 'A Park touching 3 Houses', { kind: 'hub', type: 'park', near: ['house'], min: 3 }),
        ],
      }, {
        hint: 'A gathering place on everyone\'s doorstep.',
        done: say('clara', 'There it is: a place you can\'t leave your house without passing. That\'s how gossip starts. Wonderful.'),
      }),
    ],
  }, { pleases: { clara: 2 } }),
  secondary: [
    obj('wb-variety', 'A Market with 3 different neighbour types', { kind: 'variety', type: 'market', min: 3 }, {
      pleases: { clara: 1 },
      done: say('clara', 'A Market with a bit of everything round it. That\'s a shop people visit on purpose.'),
    }),
    obj('wb-points', 'Reach 75 points', { kind: 'points', min: 75 }, {
      // Deliberately pleases nobody: friendships never follow score.
      done: say('elias', 'Seventy-five. I wrote it in the ledger, in ink.'),
    }),
  ],
  request: {
    ...obj('wb-request', 'A Market beside a Park', { kind: 'touching', type: 'market', near: ['park'], min: 1 }, {
      hint: 'Clara wants to put a bench outside the shop. A bench needs a view.',
      pleases: { clara: 2 },
      done: say('clara', 'A bench, a view and a shop. If anyone needs me, I\'ll be "taking inventory" out front.'),
    }),
    from: 'clara',
  },
  milestones: [
    { id: 'wb-m1', trigger: { on: 'turn', n: 1 }, line: say('clara', 'First one down. The willows look relieved.') },
    { id: 'wb-m2', trigger: { on: 'turn', n: 13 }, line: say('clara', 'Halfway. Mrs Abbott walked past twice this morning. She claims it was for exercise.') },
    { id: 'wb-m3', trigger: { on: 'objective', id: 'wb-heart' }, line: say('elias', 'Clara tells me there\'s a crowd at the gathering place. She sounds annoyed, which means she\'s delighted.') },
  ],
  reactions: [
    { id: 'wb-r-park', trigger: { on: 'pattern', spec: { kind: 'hub', type: 'park', near: ['house'], min: 2 } }, line: say('clara', 'Two cottages sharing one green. Someone will start a hedge feud by June.') },
    { id: 'wb-r-noise', trigger: { on: 'pattern', spec: { kind: 'touching', type: 'house', near: ['factory'], min: 1 } }, line: say('clara', 'Hm. A Factory right next to a cottage. They\'ll hear it through the wall. Your call, but I\'d expect complaints.') },
  ],
  endings: {
    restored: 'Willowbrook has its doors open again. The bell over Clara\'s shop rang eleven times before lunch, and she counted every one.',
    recovering: 'Willowbrook is stirring, though it isn\'t quite itself yet. A few lights in a few windows, and Clara keeping count.',
    identity: {
      farming: 'Clara: "The whole village smells of hay. I\'ve started stocking twine by the yard. Never thought I\'d say this, but I like it."',
      market: 'Clara: "Look at all this trade! I\'m not the only shop any more and I\'m not even jealous. Mostly."',
      working: 'Clara: "Busy, isn\'t it? Smoke on the hill and workers in at lunch. Not what I pictured, but they buy a lot of sandwiches."',
      garden: 'Clara: "It\'s green everywhere you look. People keep coming in for seed packets and staying for a chat."',
      family: 'Clara: "Prams. There are prams outside my shop. Do you know how long it\'s been since I had to sweep up a dropped biscuit?"',
      crossroads: 'Clara: "Everything leads to everything. People pass through on the way to somewhere and stop at mine for a paper."',
      thriving: 'Clara: "A bit of everything and all of it working. That\'s a village. That\'s what my grandmother called a village."',
    },
    request: 'Clara\'s bench went in the same afternoon. She sits on it every morning and calls it "supervising".',
    postscript: 'P.S. Clara found something behind her till and sent it to me without a word. A photograph. I recognise the platform; it\'s Old Station. I\'ll write when I know more. — E.',
  },
  fragment: 'photograph',
};

export const MILLHAVEN: Chapter = {
  id: 'millhaven',
  number: 2,
  town: 'Millhaven',
  title: 'Grandmother\'s Fields',
  featured: 'amelie',
  seed: 'campaign:millhaven',
  letter: [
    'Dear friend,',
    'Clara says you have "a good eye and suspiciously tidy handwriting". From her, that\'s a medal.',
    'The photograph is of a Festival night. Half the valley is on the platform holding lanterns. The banner is torn, but it ends "…HORN VALE". I don\'t know a town by that name, which is odd, because I know every town on the line.',
    'Next is Millhaven. The fields there fed the whole valley once. Amélie has taken over her grandmother\'s farm and has more ideas than acres. Help her find somewhere to sell what she grows.',
    'Yours, with the timetable still on my desk,\nElias',
  ],
  background: 'Millhaven is all low hills and hedgerows, with a stone mill whose wheel hasn\'t turned in years. The fields are good, the soil is better, and the market that used to sit by the mill pond is just a square of moss.',
  intro: [
    say('amelie', 'You came! Good. I have a plan. Several. One of them involves a goat, but we\'ll get to that.', {
      2: 'You\'re back! The goat remembers you. She\'s pretending she doesn\'t, but she does.',
    }),
    say('amelie', 'Millhaven grew the whole valley\'s food. Long rows of fields, a mill and a market. Now I\'ve got the fields and nobody to sell to.'),
    say('amelie', 'Put the farms together so they help each other, and put a market where it can reach them. And please, no smoke over my lettuces.'),
  ],
  mission: obj('mh-mission', 'Get Millhaven growing and selling', {
    kind: 'allOf',
    parts: [
      obj('mh-harvest', 'Farms score 12 points', { kind: 'points', types: ['farm'], min: 12 }, {
        hint: 'Farms in the same row help each other.',
        done: say('amelie', 'Twelve points of harvest! That\'s a cart and a half. I\'m going to need a bigger cart.'),
      }),
      obj('mh-stalls', '2 Farms next to a Market', { kind: 'touching', type: 'farm', near: ['market'], min: 2 }, {
        hint: 'From field to stall without a lorry.',
        done: say('amelie', 'Farms right next to the stalls. The cabbages can practically walk there.'),
      }),
    ],
  }, { pleases: { amelie: 2 } }),
  secondary: [
    obj('mh-mill', 'A Well doubles a Farm', { kind: 'wellDoubles', targets: ['farm'] }, {
      hint: 'A Well beside a Farm that is its best neighbour.',
      pleases: { amelie: 1, noah: 1 },
      done: say('amelie', 'Water to the fields! Grandmother would be doing a little dance. A dignified one.'),
    }),
    obj('mh-clean', 'No Factory touches a Farm', { kind: 'apart', a: 'factory', b: 'farm' }, {
      hint: 'Judged when the town is finished.',
      pleases: { amelie: 1 },
    }),
  ],
  request: {
    ...obj('mh-request', 'A House touching both a Farm and a Market', { kind: 'touchesAll', type: 'house', near: ['farm', 'market'] }, {
      hint: 'Amélie wants a cottage between her fields and the stalls, "so I can roll out of bed and straight into work".',
      pleases: { amelie: 2 },
      done: say('amelie', 'A cottage between the fields and the market. I can sleep in for an extra four minutes. Life-changing.'),
    }),
    from: 'amelie',
  },
  milestones: [
    { id: 'mh-m1', trigger: { on: 'turn', n: 1 }, line: say('amelie', 'Ooh, we\'ve started. I\'ve brought snacks. They\'re carrots. Everything\'s carrots.') },
    { id: 'mh-m2', trigger: { on: 'objective', id: 'mh-harvest' }, line: say('elias', 'Amélie\'s written to say the mill wheel is turning. She underlined "turning" three times.') },
    { id: 'mh-m3', trigger: { on: 'turn', n: 20 }, line: say('amelie', 'Nearly done. The goat has supervised every placement. She approves of about half.') },
  ],
  reactions: [
    { id: 'mh-r-row', trigger: { on: 'pattern', spec: { kind: 'row', type: 'farm', min: 4 } }, line: say('amelie', 'Four farms in one row! That\'s not a field, that\'s a horizon.') },
    { id: 'mh-r-smoke', trigger: { on: 'pattern', spec: { kind: 'touching', type: 'farm', near: ['factory'], min: 1 } }, line: say('amelie', 'Is that a Factory next to my field? The lettuces are going to taste of chimney.') },
  ],
  endings: {
    restored: 'The mill wheel is turning and the market by the pond has stalls again. Amélie sold out by noon and spent the afternoon telling everyone.',
    recovering: 'Millhaven\'s fields are greener than they were, though the market is still finding its feet. Amélie calls it "a start with potential".',
    identity: {
      farming: 'Amélie: "Fields from here to the hedgerow! This is how Grandmother described it. Exactly how."',
      market: 'Amélie: "More stalls than farms, which is a bit backwards, but everyone\'s buying. I\'ll grow faster."',
      working: 'Amélie: "Lots of industry for a farming town. The workers eat a lot, though, so I\'m not complaining. Much."',
      garden: 'Amélie: "So many green spaces. The bees are thrilled. I\'m thrilled. The goat has eaten a park bench."',
      family: 'Amélie: "Families everywhere! I\'m giving tours of the farm. Six children asked if the goat has a name. She does. It\'s Duchess."',
      crossroads: 'Amélie: "Everyone passes through Millhaven now. I\'ve sold apples to people who didn\'t know they wanted apples."',
      thriving: 'Amélie: "It\'s balanced. Fields, homes, trade, green. I didn\'t know a town could feel tidy and lively at the same time."',
    },
    request: 'Amélie moved into the cottage between the fields and the market the next morning. The goat moved in the morning after.',
    postscript: 'P.S. Amélie sent a letter she found in her grandmother\'s recipe box. It mentions a "Festival Special" — a train. Every town sent food along the line. And it mentions a young porter. — E.',
  },
  fragment: 'letter',
};

export const BELLWATER: Chapter = {
  id: 'bellwater',
  number: 3,
  town: 'Bellwater',
  title: 'The Springs',
  featured: 'noah',
  seed: 'campaign:bellwater',
  letter: [
    'Dear friend,',
    'A Festival Special. I\'d half forgotten the phrase until I read it in that letter. I remember the platform crowded, and the smell of paraffin, and somebody telling me to keep the lanterns dry. I suppose that somebody was writing to Amélie\'s grandmother.',
    'Bellwater is next. It was a spa town once: springs, wells and gardens. Noah looks after what\'s left. He doesn\'t say much, so when he does, write it down.',
    'Yours,\nElias',
  ],
  background: 'Bellwater was built around its springs. Old stone wells stand in every lane, and the gardens between them used to draw visitors from the city. Now the wells are choked with leaves, and the gardens have gone back to bramble.',
  intro: [
    say('noah', 'Hm. You\'re the builder. Good. Bellwater doesn\'t need more buildings. It needs the right ones, near water.', {
      2: 'You again. Good. The springs remember you. So do I.',
    }),
    say('noah', 'The wells here are clever. Put one beside something good and it makes it better. Put it beside nothing and it sulks.'),
    say('noah', 'Get the water working, give people green to sit in and homes near both. That\'s all. That\'s everything, really.'),
  ],
  mission: obj('bw-mission', 'Get the springs flowing again', {
    kind: 'allOf',
    parts: [
      obj('bw-spring', 'A Well adds 4 or more points', { kind: 'wellBonus', min: 4 }, {
        hint: 'Give a Well a strong neighbour to double.',
        done: say('noah', 'That Well is running. Hear it? No? Me neither. But the numbers say it is.'),
      }),
      obj('bw-garden', 'A Park touching 3 non-Park buildings', { kind: 'hub', type: 'park', near: NON_PARK, min: 3 }, {
        hint: 'A garden in the middle of things.',
        done: say('noah', 'A garden people can\'t avoid. That\'s the only kind that survives.'),
      }),
    ],
  }, { pleases: { noah: 2 } }),
  secondary: [
    obj('bw-greens', '2 Parks scoring 3 each', { kind: 'scoring', type: 'park', atLeast: 3, min: 2 }, {
      pleases: { noah: 1 },
      done: say('noah', 'Two full gardens. I\'ll need a second rake.'),
    }),
    obj('bw-homes', '4 Houses next to a Park or Well', { kind: 'touching', type: 'house', near: ['park', 'well'], min: 4 }, {
      pleases: { noah: 1, clara: 1 },
      done: say('noah', 'Four homes with water or green outside. People sleep better near both. That\'s not poetry, it\'s just true.'),
    }),
  ],
  request: {
    ...obj('bw-request', 'A Park beside a Well', { kind: 'touching', type: 'park', near: ['well'], min: 1 }, {
      hint: 'Noah wants a garden by the oldest spring, "for the kingfishers. And for me."',
      pleases: { noah: 2 },
      done: say('noah', 'A garden by the spring. The kingfishers will come back. Give it a week.'),
    }),
    from: 'noah',
  },
  milestones: [
    { id: 'bw-m1', trigger: { on: 'turn', n: 1 }, line: say('noah', 'Started. Take your time. Water does.') },
    { id: 'bw-m2', trigger: { on: 'turn', n: 13 }, line: say('noah', 'Halfway. I saw a heron. Thought you should know.') },
    { id: 'bw-m3', trigger: { on: 'objective', id: 'bw-spring' }, line: say('elias', 'Noah sent a one-line note: "Spring is running." For Noah, that\'s practically an essay.') },
  ],
  reactions: [
    { id: 'bw-r-house', trigger: { on: 'pattern', spec: { kind: 'scoring', type: 'house', atLeast: 5, min: 1 } }, line: say('noah', 'A house between two gardens. Whoever lives there will never want to leave. Good.') },
    { id: 'bw-r-well', trigger: { on: 'pattern', spec: { kind: 'wellBonus', min: 6 } }, line: say('noah', 'That Well is working hard. Wells like a purpose. So do I.') },
  ],
  endings: {
    restored: 'Bellwater\'s springs are running again. Noah has started a guided walk on Sundays. Four people came. He called it "a crowd".',
    recovering: 'The springs in Bellwater are trickling, if not quite flowing. Noah says that\'s how springs start. He\'s usually right about water.',
    identity: {
      farming: 'Noah: "Farms by the springs. Practical. The water goes somewhere useful. I can respect that."',
      market: 'Noah: "Lots of trade. Visitors buying things. Some of them even look at the gardens on the way past."',
      working: 'Noah: "Busy town. Factories, workers. Keep them off the springs and we\'ll get along."',
      garden: 'Noah: "Green everywhere. This is what Bellwater was for. I may have to sit down for a moment."',
      family: 'Noah: "Families. Children by the water. I\'ll put up a railing. Then I\'ll teach them the birds."',
      crossroads: 'Noah: "Everything connected, everything feeding everything else. Like a root system. I like it."',
      thriving: 'Noah: "Balanced. Water, green, homes, work. It\'s like a healthy pond. Nothing\'s winning, everything\'s living."',
    },
    request: 'The garden by the old spring has a bench, a reed bed and, as of Tuesday, a kingfisher. Noah has not stopped looking at it.',
    postscript: 'P.S. Noah cleared the oldest well and found a ticket wedged in the ironwork: a Festival Special return, punched "E.M." I have it on my desk. I keep looking at it. — E.',
  },
  fragment: 'ticket',
};
