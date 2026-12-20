import { rngFromString } from './rng';

const FIRST = ['Little', 'Willow', 'Sunny', 'Old Mill', 'Green', 'Maple', 'Honey', 'Clover', 'Bramble', 'Pebble', 'Amber', 'Rosy', 'Misty', 'Hazel', 'Juniper', 'Fern', 'Market', 'Briar', 'Lark', 'Thistle'];
const SECOND = ['Meadow', 'Creek', 'Corner', 'Valley', 'Town', 'Square', 'Hollow', 'Green', 'Brook', 'Hill', 'Lane', 'End', 'Crossing', 'Haven', 'Field', 'Grove'];

/** Deterministic, local city name ("Willow Creek"). Never repeats a word ("Green Green"). */
export function cityName(key: string): string {
  const r = rngFromString('plot-name:' + key);
  const a = FIRST[Math.floor(r() * FIRST.length)];
  let b = SECOND[Math.floor(r() * SECOND.length)];
  if (a.split(' ').includes(b)) b = SECOND[(SECOND.indexOf(b) + 1) % SECOND.length];
  return `${a} ${b}`;
}
