// The courier's round: seven linked deliveries that tour every corner of
// Lanternvale. Each quest names who sends you, where the parcel goes, the road
// route the map draws for you, and what the grateful valley pays.

export const QUESTS = [
  {
    title: 'First Light',
    giver: 'Marla the Chandler',
    objective: 'Deliver lamp oil to Gullspire Lighthouse',
    target: { x: 350, y: 1560, name: 'Gullspire Lighthouse' },
    reward: 30,
    intro: 'Marla presses a flask of lamp oil into your satchel. "Keeper Bram keeps the Gullspire burning for every boat on the coast. Follow the shore road north-west, and mind the gulls."',
    arrive: 'Keeper Bram uncorks the flask and grins through his beard. "Just in time. The Gullspire has never gone dark, and tonight it will not start."',
    route: [[650, 1960], [500, 1760], [400, 1600], [350, 1560]],
  },
  {
    title: 'Flour and Feathers',
    giver: 'Keeper Bram',
    objective: 'Carry Bram\u2019s letter to the Goldmere Windmill',
    target: { x: 1580, y: 1030, name: 'Goldmere Windmill' },
    reward: 40,
    intro: '"While you are out," Bram says, "take this letter to Miller Odessa at the windmill, across the plains. The road east is kind to carts, if your legs tire."',
    arrive: 'Odessa reads the letter twice, laughing. "Bram owes me a sack of flour and he knows it. You have earned your supper, courier."',
    route: [[350, 1560], [500, 1760], [650, 1960], [920, 1760], [1260, 1500], [1520, 1160], [1580, 1030]],
  },
  {
    title: 'Into Whisperpine',
    giver: 'Miller Odessa',
    objective: 'Take seed cakes to the hermit of the Old Oak',
    target: { x: 985, y: 640, name: 'The Old Oak' },
    reward: 50,
    intro: 'Odessa wraps warm seed cakes in cloth. "For Wren, who lives under the Old Oak in Whisperpine. North road, through the pines. She will know you are coming; she always does."',
    arrive: 'Wren takes the cakes and studies you like weather. "The valley is waking its lanterns, courier. I can hear them humming from here."',
    route: [[1580, 1030], [1360, 790], [1010, 640]],
  },
  {
    title: 'The Still Water',
    giver: 'Wren the Hermit',
    objective: 'Sail to the Stillwater Shrine and light its lantern',
    target: { x: 2260, y: 1560, name: 'Stillwater Shrine' },
    reward: 70,
    intro: '"One lantern sleeps on the lake island," Wren says. "Take the boat from the west dock, south of the windmill, and wake it. Press E to board and to step ashore."',
    arrive: 'The shrine lantern catches with a soft golden sigh. Its reflection stretches across Stillwater Lake like a road of light.',
    route: [[985, 640], [1360, 790], [1580, 1010], [1820, 1210], [1840, 1480], [2050, 1500], [2260, 1560]],
  },
  {
    title: 'Sunken Bells',
    giver: 'The Shrine Keeper',
    objective: 'Bring a bronze bell-clapper to the Sunken Bells Ruins',
    target: { x: 2940, y: 2080, name: 'Sunken Bells Ruins' },
    reward: 80,
    intro: 'The shrine keeper hands you a clapper wrapped in reed cloth. "The towers in the Emberdune have been silent a hundred years. Sail east, land at the far dock, and let them ring."',
    arrive: 'You fit the clapper and pull. A deep bronze note rolls over the dunes, and somewhere far away, gulls answer.',
    route: [[2260, 1560], [2500, 1520], [2690, 1500], [2860, 1740], [2760, 1960], [2910, 2050], [2940, 2080]],
  },
  {
    title: 'Above the Clouds',
    giver: 'Dune Scholar Ilya',
    objective: 'Climb to Frostveil Observatory with Ilya\u2019s star charts',
    target: { x: 2955, y: 470, name: 'Frostveil Observatory' },
    reward: 100,
    intro: 'Ilya shades his eyes toward the white peak. "These charts belong above the clouds. West to the windmill, then the mountain pass. Dress warm, courier."',
    arrive: 'Astronomer Sella unrolls the charts under the great telescope. "Nine lights," she murmurs. "And tonight, all nine will burn."',
    route: [[2940, 2080], [2760, 1960], [2520, 1980], [2060, 1910], [1620, 1990], [1120, 2070], [920, 1760], [1260, 1500], [1580, 1010], [2040, 890], [2430, 720], [2740, 540], [2955, 470]],
  },
  {
    title: 'Nine Lights Home',
    giver: 'Astronomer Sella',
    objective: 'Return to Brinehaven for the Festival of Nine Lights',
    target: { x: 650, y: 1960, name: 'Brinehaven Square' },
    reward: 150,
    intro: '"The festival begins at dusk," Sella says, pinning a silver star to your scarf. "Carry the news home, courier. Every lantern you woke will be watching the road."',
    arrive: 'Bunting, music, and nine great lanterns rising over the harbour. Marla raises a cup: "To the courier who lit the valley!"',
    route: [[2955, 470], [2740, 540], [2430, 720], [2040, 890], [1580, 1010], [1520, 1160], [1260, 1500], [920, 1760], [650, 1960]],
  },
];

export function questByIndex(index) {
  return QUESTS[Math.min(index, QUESTS.length - 1)];
}
