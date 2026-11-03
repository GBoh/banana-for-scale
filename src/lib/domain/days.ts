import { ft, m } from './length'
import type { UnitId } from './units'

export interface Target {
  /** As used in a sentence: "the Eiffel Tower" */
  name: string
  /** Shown in the request so the player can picture the target, without giving away its size (D27) */
  descriptor: string
  /** What is measured: "height", "length", "wingspan", "depth" */
  measure: string
  /** Stated in the request: "ground to the tip of the antenna" */
  convention: string
  inches: number
  /** Shown in the finding's reference values */
  ref: string
  /** Drawing axis in the reveal */
  axis: 'x' | 'y'
  /** Placeholder art: the target box's depth as a fraction of its measured size */
  thickness: number
  /** False until checked against Wikipedia (D17, D23); see BFS POC Scope */
  verified: boolean
}

export interface Round {
  unit: UnitId
  target: Target
}

export type Day = Round[]

// Hand-coded for the POC. Rules (checked in tests): round 1 is the banana, rounds 2–5 use four
// different units, every answer is 2–5,000, and round 5 has the day's largest target.
export const DAYS: Day[] = [
  // 1: around a football field
  [
    {
      unit: 'banana',
      target: { name: 'an American football field', descriptor: 'the field the NFL plays on', measure: 'length', convention: 'goal line to goal line, end zones not included', inches: ft(300), ref: '100 yd (300 ft)', axis: 'x', thickness: 0.05, verified: true },
    },
    {
      unit: 'giraffe',
      target: { name: 'the Saturn V rocket', descriptor: 'the rocket that took the Apollo astronauts to the Moon', measure: 'height', convention: 'base to the tip of the escape tower', inches: m(110.6), ref: '110.6 m (363 ft)', axis: 'y', thickness: 0.09, verified: false },
    },
    {
      unit: 'school-bus',
      target: { name: 'Big Ben', descriptor: 'the Elizabeth Tower, the clock tower of the Houses of Parliament in London', measure: 'height', convention: 'ground to the top of the spire', inches: m(96), ref: '96 m (316 ft)', axis: 'y', thickness: 0.13, verified: false },
    },
    {
      unit: 'blue-whale',
      target: { name: 'the Hughes H-4 Hercules', descriptor: 'the "Spruce Goose", a 1947 wooden flying boat', measure: 'wingspan', convention: 'wingtip to wingtip', inches: ft(320, 11), ref: '320 ft 11 in (97.54 m)', axis: 'x', thickness: 0.25, verified: false },
    },
    {
      unit: 'washing-machine',
      target: { name: 'the Washington Monument', descriptor: 'the stone obelisk on the National Mall in Washington, D.C.', measure: 'height', convention: 'ground to the aluminum tip', inches: ft(555, 5.125), ref: '555 ft 5⅛ in (169.05 m)', axis: 'y', thickness: 0.1, verified: false },
    },
  ],
  // 2: around a giraffe
  [
    {
      unit: 'banana',
      target: { name: 'Robert Wadlow', descriptor: 'the tallest person in recorded history', measure: 'height', convention: 'standing, as last measured', inches: ft(8, 11.1), ref: '8 ft 11.1 in (2.72 m)', axis: 'y', thickness: 0.2, verified: false },
    },
    {
      unit: 'hot-dog',
      target: { name: "Michelangelo's David", descriptor: 'the marble statue in Florence', measure: 'height', convention: 'the statue alone, without its plinth', inches: m(5.17), ref: '5.17 m (17 ft)', axis: 'y', thickness: 0.35, verified: false },
    },
    {
      unit: 'washing-machine',
      target: { name: 'a letter of the Hollywood Sign', descriptor: 'the giant white letters on the hillside above Los Angeles', measure: 'height', convention: 'bottom to top of each letter', inches: ft(45), ref: '45 ft (13.7 m)', axis: 'y', thickness: 0.75, verified: false },
    },
    {
      unit: 'giraffe',
      target: { name: 'Sue the Tyrannosaurus rex', descriptor: 'the most complete T. rex skeleton ever found', measure: 'length', convention: 'snout to tail tip, as mounted at the Field Museum', inches: m(12.3), ref: '12.3 m (40.4 ft)', axis: 'x', thickness: 0.3, verified: false },
    },
    {
      unit: 'school-bus',
      target: { name: 'Christ the Redeemer', descriptor: 'the statue with outstretched arms above Rio de Janeiro', measure: 'height', convention: 'the statue alone, without its pedestal', inches: m(30), ref: '30 m (98 ft)', axis: 'y', thickness: 0.93, verified: false },
    },
  ],
  // 3: around the Statue of Liberty
  [
    {
      unit: 'banana',
      target: { name: 'the Statue of Liberty', descriptor: 'the copper statue in New York Harbor', measure: 'height', convention: 'ground to torch, including pedestal', inches: ft(305, 1), ref: '305 ft 1 in (93 m)', axis: 'y', thickness: 0.3, verified: true },
    },
    {
      unit: 'hot-dog',
      target: { name: 'General Sherman', descriptor: 'a giant sequoia in California, the largest tree on Earth by volume', measure: 'height', convention: 'ground to treetop', inches: m(83.8), ref: '83.8 m (274.9 ft)', axis: 'y', thickness: 0.1, verified: false },
    },
    {
      unit: 'blue-whale',
      target: { name: 'an Olympic swimming pool', descriptor: 'the pool used for Olympic swimming races', measure: 'length', convention: 'end wall to end wall', inches: m(50), ref: '50 m (164 ft)', axis: 'x', thickness: 0.04, verified: false },
    },
    {
      unit: 'washing-machine',
      target: { name: 'the Great Sphinx of Giza', descriptor: 'the stone lion with a human head, in Egypt', measure: 'length', convention: 'front paws to tail', inches: m(73), ref: '73 m (240 ft)', axis: 'x', thickness: 0.27, verified: false },
    },
    {
      unit: 'football-field',
      target: { name: 'the Hindenburg airship', descriptor: 'the German passenger airship that burned in 1937', measure: 'length', convention: 'nose to tail', inches: m(245), ref: '245 m (803.8 ft)', axis: 'x', thickness: 0.17, verified: false },
    },
  ],
  // 4: around a school bus
  [
    {
      unit: 'banana',
      target: { name: 'an NBA basketball court', descriptor: 'the court the NBA plays on', measure: 'length', convention: 'baseline to baseline', inches: ft(94), ref: '94 ft (28.65 m)', axis: 'x', thickness: 0.03, verified: false },
    },
    {
      unit: 'hot-dog',
      target: { name: 'a tennis court', descriptor: 'a standard court, as at Wimbledon', measure: 'length', convention: 'baseline to baseline', inches: ft(78), ref: '78 ft (23.77 m)', axis: 'x', thickness: 0.03, verified: false },
    },
    {
      unit: 'giraffe',
      target: { name: 'the 1903 Wright Flyer', descriptor: 'the first powered airplane to fly', measure: 'wingspan', convention: 'wingtip to wingtip', inches: ft(40, 4), ref: '40 ft 4 in (12.3 m)', axis: 'x', thickness: 0.2, verified: false },
    },
    {
      unit: 'washing-machine',
      target: { name: 'a face on Mount Rushmore', descriptor: 'one of the four presidents carved into the mountain in South Dakota', measure: 'height', convention: 'chin to the top of the head', inches: ft(60), ref: '60 ft (18 m)', axis: 'y', thickness: 0.6, verified: false },
    },
    {
      unit: 'school-bus',
      target: { name: 'the "American Dream" limousine', descriptor: 'the longest car in the world', measure: 'length', convention: 'bumper to bumper, as certified in 2022', inches: ft(100, 1.5), ref: '100 ft 1.5 in (30.54 m)', axis: 'x', thickness: 0.05, verified: false },
    },
  ],
  // 5: around a skyscraper
  [
    {
      unit: 'banana',
      target: { name: 'the Eiffel Tower', descriptor: 'the iron lattice tower in Paris', measure: 'height', convention: 'ground to the tip of the antenna', inches: m(330), ref: '330 m (1,083 ft)', axis: 'y', thickness: 0.38, verified: false },
    },
    {
      unit: 'statue-of-liberty',
      target: { name: 'the Chrysler Building', descriptor: 'the Art Deco skyscraper with the steel crown, in New York', measure: 'height', convention: 'ground to the tip of the spire', inches: ft(1046), ref: '1,046 ft (319 m)', axis: 'y', thickness: 0.18, verified: false },
    },
    {
      unit: 'blue-whale',
      target: { name: 'RMS Titanic', descriptor: 'the ocean liner that sank in 1912', measure: 'length', convention: 'overall, bow to stern', inches: ft(882, 9), ref: '882 ft 9 in (269.1 m)', axis: 'x', thickness: 0.2, verified: false },
    },
    {
      unit: 'football-field',
      target: { name: 'the USS Gerald R. Ford', descriptor: 'the largest aircraft carrier ever built', measure: 'length', convention: 'overall, bow to stern', inches: ft(1106), ref: '1,106 ft (337 m)', axis: 'x', thickness: 0.07, verified: false },
    },
    {
      unit: 'school-bus',
      target: { name: 'the Empire State Building', descriptor: 'the New York skyscraper King Kong climbed', measure: 'height', convention: 'ground to the roof, antenna not included', inches: ft(1250), ref: '1,250 ft (381 m)', axis: 'y', thickness: 0.35, verified: false },
    },
  ],
  // 6: around the Space Needle
  [
    {
      unit: 'banana',
      target: { name: 'the Space Needle', descriptor: 'the flying-saucer-topped observation tower in Seattle', measure: 'height', convention: 'ground to the top', inches: ft(605), ref: '605 ft (184 m)', axis: 'y', thickness: 0.23, verified: false },
    },
    {
      unit: 'giraffe',
      target: { name: 'the Gateway Arch', descriptor: 'the stainless steel arch in St. Louis', measure: 'height', convention: 'ground to the top of the arch', inches: ft(630), ref: '630 ft (192 m)', axis: 'y', thickness: 1, verified: false },
    },
    {
      unit: 'hot-dog',
      target: { name: 'the Great Pyramid of Giza', descriptor: 'the largest of the pyramids in Egypt', measure: 'height', convention: 'as originally built', inches: m(146.6), ref: '146.6 m (481 ft)', axis: 'y', thickness: 1.57, verified: false },
    },
    {
      unit: 'statue-of-liberty',
      target: { name: 'the Hoover Dam', descriptor: 'the concrete dam on the Colorado River', measure: 'height', convention: 'foundation rock to crest', inches: ft(726.4), ref: '726.4 ft (221.4 m)', axis: 'y', thickness: 0.9, verified: false },
    },
    {
      unit: 'blue-whale',
      target: { name: 'a tower of the Golden Gate Bridge', descriptor: 'one of the two red towers of the San Francisco bridge', measure: 'height', convention: 'water to the top of the tower', inches: ft(746), ref: '746 ft (227 m)', axis: 'y', thickness: 0.1, verified: false },
    },
  ],
  // 7: the big one
  [
    {
      unit: 'banana',
      target: { name: 'the Burj Khalifa', descriptor: 'the tallest building in the world, in Dubai', measure: 'height', convention: 'ground to the tip of the spire', inches: m(828), ref: '828 m (2,717 ft)', axis: 'y', thickness: 0.08, verified: false },
    },
    {
      unit: 'football-field',
      target: { name: 'the main span of the Brooklyn Bridge', descriptor: 'the 1883 suspension bridge between Manhattan and Brooklyn', measure: 'length', convention: 'tower to tower', inches: ft(1595, 6), ref: '1,595 ft 6 in (486.3 m)', axis: 'x', thickness: 0.06, verified: false },
    },
    {
      unit: 'blue-whale',
      target: { name: 'the main span of the Golden Gate Bridge', descriptor: 'the suspension bridge across the mouth of San Francisco Bay', measure: 'length', convention: 'tower to tower', inches: ft(4200), ref: '4,200 ft (1,280 m)', axis: 'x', thickness: 0.18, verified: false },
    },
    {
      unit: 'statue-of-liberty',
      target: { name: 'the Grand Canyon', descriptor: 'the canyon carved by the Colorado River in Arizona', measure: 'depth', convention: 'rim to river, at its deepest', inches: ft(6093), ref: '6,093 ft (1,857 m)', axis: 'y', thickness: 1, verified: false },
    },
    {
      unit: 'school-bus',
      target: { name: 'Mount Everest', descriptor: 'the highest mountain on Earth', measure: 'height', convention: 'sea level to summit', inches: m(8848.86), ref: '8,848.86 m (29,032 ft)', axis: 'y', thickness: 3, verified: false },
    },
  ],

  // ── Set 2 (added 2026-11-03): days 8–14, same rules, all values from memory and unverified ──

  // 8: around a bowling lane
  [
    {
      unit: 'banana',
      target: { name: 'a regulation basketball hoop', descriptor: 'the hoop used in the NBA and in college basketball', measure: 'height', convention: 'floor to the top of the rim', inches: ft(10), ref: '10 ft (3.05 m)', axis: 'y', thickness: 0.15, verified: false },
    },
    {
      unit: 'washing-machine',
      target: { name: 'a London double-decker bus', descriptor: 'the red New Routemaster bus of London', measure: 'height', convention: 'road to the roof', inches: m(4.39), ref: '4.39 m (14 ft 5 in)', axis: 'y', thickness: 0.58, verified: false },
    },
    {
      unit: 'hot-dog',
      target: { name: 'an Olympic diving platform', descriptor: 'the highest board in Olympic diving', measure: 'height', convention: 'water surface to the platform', inches: m(10), ref: '10 m (32 ft 10 in)', axis: 'y', thickness: 0.2, verified: false },
    },
    {
      unit: 'giraffe',
      target: { name: 'a bowling lane', descriptor: 'a ten-pin bowling lane, as in any bowling alley', measure: 'length', convention: 'foul line to the head pin', inches: ft(60), ref: '60 ft (18.29 m)', axis: 'x', thickness: 0.06, verified: false },
    },
    {
      unit: 'school-bus',
      target: { name: 'the Space Shuttle orbiter', descriptor: 'the winged NASA spacecraft that flew from 1981 to 2011', measure: 'length', convention: 'nose to tail, orbiter only', inches: m(37.24), ref: '37.24 m (122 ft 2 in)', axis: 'x', thickness: 0.46, verified: false },
    },
  ],
  // 9: around a jumbo jet
  [
    {
      unit: 'banana',
      target: { name: 'the Leaning Tower of Pisa', descriptor: 'the tilted bell tower in Pisa, Italy', measure: 'height', convention: 'ground to the top, on the taller side', inches: m(56.67), ref: '56.67 m (185 ft 11 in)', axis: 'y', thickness: 0.27, verified: false },
    },
    {
      unit: 'school-bus',
      target: { name: 'the Horseshoe Falls at Niagara', descriptor: 'the larger, Canadian waterfall at Niagara Falls', measure: 'height', convention: 'crest to the river below', inches: m(57), ref: '57 m (188 ft)', axis: 'y', thickness: 1, verified: false },
    },
    {
      unit: 'hot-dog',
      target: { name: 'the Arc de Triomphe', descriptor: 'the triumphal arch at the top of the Champs-Élysées in Paris', measure: 'height', convention: 'ground to the top of the roof', inches: m(50), ref: '50 m (164 ft)', axis: 'y', thickness: 0.9, verified: false },
    },
    {
      unit: 'washing-machine',
      target: { name: 'a Boeing 747-400', descriptor: 'the "Queen of the Skies" jumbo jet', measure: 'length', convention: 'nose to tail', inches: m(70.66), ref: '70.66 m (231 ft 10 in)', axis: 'x', thickness: 0.27, verified: false },
    },
    {
      unit: 'blue-whale',
      target: { name: 'the Taj Mahal', descriptor: 'the white marble mausoleum in Agra, India', measure: 'height', convention: 'ground to the tip of the finial on the main dome', inches: m(73), ref: '73 m (240 ft)', axis: 'y', thickness: 0.75, verified: false },
    },
  ],
  // 10: around a supertall skyscraper
  [
    {
      unit: 'banana',
      target: { name: 'the Shard', descriptor: 'the glass pyramid-topped skyscraper in London', measure: 'height', convention: 'ground to the tip of the spire', inches: m(309.6), ref: '309.6 m (1,016 ft)', axis: 'y', thickness: 0.2, verified: false },
    },
    {
      unit: 'statue-of-liberty',
      target: { name: 'the Petronas Towers', descriptor: 'the twin skyscrapers joined by a sky bridge in Kuala Lumpur', measure: 'height', convention: 'ground to the tip of the spires', inches: m(451.9), ref: '451.9 m (1,483 ft)', axis: 'y', thickness: 0.2, verified: false },
    },
    {
      unit: 'football-field',
      target: { name: 'the Symphony of the Seas', descriptor: 'one of the largest cruise ships in the world', measure: 'length', convention: 'overall, bow to stern', inches: m(362.12), ref: '362.12 m (1,188 ft)', axis: 'x', thickness: 0.2, verified: false },
    },
    {
      unit: 'giraffe',
      target: { name: 'One World Trade Center', descriptor: 'the main tower of the rebuilt World Trade Center in New York', measure: 'height', convention: 'ground to the tip of the spire', inches: ft(1776), ref: '1,776 ft (541.3 m)', axis: 'y', thickness: 0.12, verified: false },
    },
    {
      unit: 'school-bus',
      target: { name: 'the Tokyo Skytree', descriptor: 'the broadcasting tower in Tokyo, the tallest tower in the world', measure: 'height', convention: 'ground to the top of the antenna', inches: m(634), ref: '634 m (2,080 ft)', axis: 'y', thickness: 0.1, verified: false },
    },
  ],
  // 11: around a cricket pitch
  [
    {
      unit: 'banana',
      target: { name: "Shaquille O'Neal", descriptor: 'the NBA Hall of Fame center', measure: 'height', convention: 'standing height, as listed by the NBA', inches: ft(7, 1), ref: '7 ft 1 in (2.16 m)', axis: 'y', thickness: 0.25, verified: false },
    },
    {
      unit: 'hot-dog',
      target: { name: 'a standard interior door', descriptor: 'an ordinary door inside an American home', measure: 'height', convention: 'floor to the top of the door, frame not included', inches: 80, ref: '80 in (2.03 m)', axis: 'y', thickness: 0.45, verified: false },
    },
    {
      unit: 'washing-machine',
      target: { name: 'a soccer goal', descriptor: 'the goal used in professional soccer', measure: 'width', convention: 'post to post, inside edges', inches: ft(24), ref: '8 yd (7.32 m)', axis: 'x', thickness: 0.33, verified: false },
    },
    {
      unit: 'giraffe',
      target: { name: 'a cricket pitch', descriptor: 'the strip of grass between the two wickets in cricket', measure: 'length', convention: 'stumps to stumps', inches: ft(66), ref: '22 yd (20.12 m)', axis: 'x', thickness: 0.15, verified: false },
    },
    {
      unit: 'blue-whale',
      target: { name: 'an Airbus A380', descriptor: 'the double-decker airliner, the largest passenger plane ever built', measure: 'length', convention: 'nose to tail', inches: m(72.72), ref: '72.72 m (238 ft 7 in)', axis: 'x', thickness: 0.33, verified: false },
    },
  ],
  // 12: around a supertanker
  [
    {
      unit: 'banana',
      target: { name: 'the Colosseum', descriptor: 'the ancient amphitheater in Rome', measure: 'length', convention: 'outer wall to outer wall, along the long axis', inches: m(189), ref: '189 m (620 ft)', axis: 'x', thickness: 0.25, verified: false },
    },
    {
      unit: 'football-field',
      target: { name: 'the Seawise Giant', descriptor: 'the longest ship ever built, a supertanker', measure: 'length', convention: 'overall, bow to stern', inches: m(458.45), ref: '458.45 m (1,504 ft)', axis: 'x', thickness: 0.07, verified: false },
    },
    {
      unit: 'statue-of-liberty',
      target: { name: 'the Pentagon', descriptor: 'the five-sided headquarters of the US Department of Defense', measure: 'length', convention: 'one outer side, corner to corner', inches: ft(921), ref: '921 ft (281 m)', axis: 'x', thickness: 0.08, verified: false },
    },
    {
      unit: 'hot-dog',
      target: { name: "St. Peter's Basilica", descriptor: 'the great domed church at the Vatican', measure: 'length', convention: 'overall, front to back', inches: m(220), ref: '220 m (730 ft)', axis: 'x', thickness: 0.62, verified: false },
    },
    {
      unit: 'blue-whale',
      target: { name: 'the CN Tower', descriptor: 'the concrete communications tower in Toronto', measure: 'height', convention: 'ground to the tip of the antenna', inches: m(553.3), ref: '553.3 m (1,815 ft 5 in)', axis: 'y', thickness: 0.12, verified: false },
    },
  ],
  // 13: statues and stone
  [
    {
      unit: 'banana',
      target: { name: 'the Sydney Harbour Bridge', descriptor: 'the steel arch bridge known as "the Coathanger"', measure: 'height', convention: 'water to the top of the arch', inches: m(134), ref: '134 m (440 ft)', axis: 'y', thickness: 1, verified: false },
    },
    {
      unit: 'giraffe',
      target: { name: 'the Statue of Unity', descriptor: "the world's tallest statue, in Gujarat, India", measure: 'height', convention: 'the statue alone, without its base', inches: m(182), ref: '182 m (597 ft)', axis: 'y', thickness: 0.2, verified: false },
    },
    {
      unit: 'washing-machine',
      target: { name: 'The Motherland Calls', descriptor: 'the giant sword-raising statue in Volgograd, Russia', measure: 'height', convention: 'from her feet to the tip of the sword', inches: m(85), ref: '85 m (279 ft)', axis: 'y', thickness: 0.4, verified: false },
    },
    {
      unit: 'school-bus',
      target: { name: 'the Three Gorges Dam', descriptor: 'the largest hydroelectric dam in the world, on the Yangtze in China', measure: 'height', convention: 'foundation to crest', inches: m(181), ref: '181 m (594 ft)', axis: 'y', thickness: 1, verified: false },
    },
    {
      unit: 'statue-of-liberty',
      target: { name: 'El Capitan', descriptor: 'the granite cliff in Yosemite that climbers scale', measure: 'height', convention: 'valley floor to summit, up the vertical face', inches: ft(3000), ref: '3,000 ft (914 m)', axis: 'y', thickness: 1, verified: false },
    },
  ],
  // 14: the big one, again
  [
    {
      unit: 'banana',
      target: { name: 'Taipei 101', descriptor: 'the bamboo-shaped skyscraper in Taiwan', measure: 'height', convention: 'ground to the tip of the spire', inches: m(508), ref: '508 m (1,667 ft)', axis: 'y', thickness: 0.12, verified: false },
    },
    {
      unit: 'football-field',
      target: { name: 'the main span of the Akashi Kaikyō Bridge', descriptor: 'the suspension bridge in Japan with the longest central span of its era', measure: 'length', convention: 'tower to tower', inches: m(1991), ref: '1,991 m (6,532 ft)', axis: 'x', thickness: 0.15, verified: false },
    },
    {
      unit: 'blue-whale',
      target: { name: 'Angel Falls', descriptor: "the world's tallest uninterrupted waterfall, in Venezuela", measure: 'height', convention: 'top of the falls to the base, total drop', inches: m(979), ref: '979 m (3,212 ft)', axis: 'y', thickness: 0.5, verified: false },
    },
    {
      unit: 'statue-of-liberty',
      target: { name: 'Mount Kilimanjaro', descriptor: 'the highest mountain in Africa', measure: 'height', convention: 'sea level to summit', inches: m(5895), ref: '5,895 m (19,341 ft)', axis: 'y', thickness: 3, verified: false },
    },
    {
      unit: 'school-bus',
      target: { name: 'the Challenger Deep', descriptor: 'the deepest point of the Mariana Trench, the deepest place in the ocean', measure: 'depth', convention: 'sea level to the seabed', inches: m(10935), ref: '10,935 m (35,876 ft)', axis: 'y', thickness: 3, verified: false },
    },
  ],
]
