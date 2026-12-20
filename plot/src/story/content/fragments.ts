import type { Fragment, FragmentId } from '../types';

/**
 * The seven fragments, in the order they're found. Read in sequence they tell
 * one story: the valley's Festival of Lights ran on a special train, the
 * valley was called Lanthorn Vale, and the boy who kept the last timetable
 * grew up to be Elias.
 */
export const FRAGMENTS: Record<FragmentId, Fragment> = {
  photograph: {
    id: 'photograph',
    title: 'The photograph',
    object: 'A sepia photograph, found behind the till in Clara\'s shop, curled at the corners.',
    text: 'A crowd on a station platform at dusk, every hand holding a paper lantern. A banner over the platform is torn away except for its last letters: "…HORN VALE". At the front, a skinny boy in an oversized porter\'s cap grins at the camera.',
    clue: 'Elias says the platform is Old Station; he\'d know the clock anywhere. He goes quiet about the boy.',
  },
  letter: {
    id: 'letter',
    title: 'A letter from the mill',
    object: 'A folded letter in Amélie\'s grandmother\'s recipe box, addressed to "the Festival Committee".',
    text: '"We shall send forty loaves and two barrels of apple cider for the Festival Special, as every year. Tell the young porter he may have the first cup if he keeps the lanterns dry this time."',
    clue: 'So the Festival had a train of its own. Every town sent something along the line to Old Station.',
  },
  ticket: {
    id: 'ticket',
    title: 'A return ticket',
    object: 'A small card ticket, wedged in the ironwork of an old Bellwater well that Noah cleared.',
    text: 'Printed: "FESTIVAL SPECIAL · ANY STATION TO OLD STATION · RETURN". Punched by hand with the initials "E.M." and the words "Kept for next year".',
    clue: 'Noah turns it over twice and says nothing. Then: "E.M. Who do we know with those initials?"',
  },
  recipe: {
    id: 'recipe',
    title: 'Henri\'s mother\'s recipe',
    object: 'A recipe card pinned inside the door of the Ironwood works canteen, spotted with old flour.',
    text: '"Lanthorn loaves: enough for the works and the train. Bake them flat, prick them in a lantern pattern, and keep one back for the porter boy, who never eats." Under the title, someone has pencilled "the whole valley\'s bread".',
    clue: 'Lanthorn: an old word for lantern. Henri says his mother always called it "the valley bread", as if the valley had a name of its own.',
  },
  invitation: {
    id: 'invitation',
    title: 'A Festival invitation',
    object: 'A printed invitation lining the bottom of Sofia\'s oldest ribbon tin.',
    text: '"The towns of the valley invite you to the Festival of Lights. Bring a lantern. Bring a neighbour. The Special leaves Market Cross at six. Admit one, and whoever you can carry."',
    clue: 'Sofia remembers the crossroads full of lanterns waiting for the train. She was nine. She remembers a porter boy shouting the times, very seriously, through a tin cone.',
  },
  map: {
    id: 'map',
    title: 'Half a map',
    object: 'The torn left half of a railway map, used as a bookmark in Noah\'s bird book at Fernhill.',
    text: 'Seven stations along one line, all of them the towns you\'ve rebuilt. The title is torn: "LANTH—". In the margin, a child\'s handwriting: "I will run it again when I\'m stationmaster. — E."',
    clue: 'Noah gives it to you rather than to Elias. "He should get it from you," he says. "And he should get the other half too."',
  },
  timetable: {
    id: 'timetable',
    title: 'The last timetable',
    object: 'A timetable in a glass frame in the Old Station ticket office, with the other half of the map tucked behind it.',
    text: '"Lanthorn Vale Railway. Festival Special: all stations, six until late." It\'s signed by the stationmaster and, in careful capitals beneath, "and E. Marlow, junior porter, who will keep it until it runs again."',
    clue: 'Elias was the boy in the photograph, the porter who kept the lanterns dry, the one who punched his own ticket for next year. The valley\'s name was Lanthorn Vale. He kept it waiting.',
  },
};

export const FRAGMENT_ORDER: (keyof typeof FRAGMENTS)[] = ['photograph', 'letter', 'ticket', 'recipe', 'invitation', 'map', 'timetable'];
export const VALLEY_NAME = 'Lanthorn Vale';
