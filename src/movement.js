// Movement Break: original songs with a dance move on every line.
// Each song is sent to the ElevenLabs Music API as a composition plan with fixed section lengths,
// so the moves on the page line up with the music.

// The moves the dancer knows: what the card says, and a picture for it.
export const MOVES = {
  ready: ['Get ready!', '😀'],
  bounce: ['Bounce, bounce!', '⬆️'],
  clap: ['Clap your hands', '👏'],
  march: ['March on the spot', '🥁'],
  jump: ['Jump up high', '🦘'],
  spin: ['Turn around', '🌀'],
  wave: ['Wave your arms', '👋'],
  reach: ['Reach up high', '🙌'],
  toes: ['Touch your toes', '🦶'],
  wiggle: ['Wiggle, wiggle', '🐛'],
  side: ['Step side to side', '↔️'],
  circles: ['Arm circles', '🔄'],
  star: ['Star jumps', '⭐'],
  freeze: ['Freeze!', '🧊'],
  swim: ['Swim, swim', '🐟'],
  flap: ['Flap your wings', '🐦'],
  stomp: ['Big stomps', '🦖'],
  shake: ['Shake it out', '💫'],
  breathe: ['Big slow breath', '🎈'],
  balance: ['Stand on one foot', '🦩'],
  rocket: ['Rocket arms up', '🚀'],
};

const INTRO = { name: 'Intro', ms: 8000, lines: [], move: 'ready' };
const sec = (name, ms, lines) => ({ name, ms, lines });
// Every song: intro, verse, chorus, verse, chorus, then a gentle cool-down.
const song = (id, title, emoji, topic, bpm, styles, v1, chorus, v2, cool) => ({
  id, title, emoji, topic, bpm, styles,
  parts: [INTRO, sec('Verse 1', 20000, v1), sec('Chorus', 16000, chorus), sec('Verse 2', 20000, v2), sec('Chorus', 16000, chorus), sec('Cool-down', 16000, cool)],
});

export const SONGS = [
  song('rocket', 'Rocket Ride to the Moon', '🚀', 'space', 120,
    ["upbeat children's pop", 'bright synths', 'handclaps', 'happy', 'energetic', 'clear friendly female vocals', '120 bpm', 'kids dance song'],
    [['Three, two, one, the engines hum', 'bounce'], ['March to the rocket, here we come!', 'march'], ['Wave goodbye to the ground below', 'wave'], ['Rocket arms up, and off we go!', 'rocket']],
    [['Jump, jump, up to the moon!', 'jump'], ['Spin like a star in a silver balloon', 'spin'], ['Clap for the planets, one, two, three', 'clap'], ['Floating in space, so happy and free!', 'swim']],
    [['Bounce on the moon where the ground is light', 'bounce'], ['Big moon stomps to the left and right', 'stomp'], ['Reach for a comet, way up high', 'reach'], ['Wiggle with the aliens, waving hi!', 'wiggle']],
    [['Slow down, astronaut, home we go', 'side'], ['Big breath in, and breathe out slow', 'breathe'], ['Stretch up tall like a rocket ship', 'reach'], ['Wave hello, what a happy trip!', 'wave']]),
  song('jungle', 'Jungle Jamboree', '🐒', 'jungle animals', 118,
    ["upbeat children's song", 'bongo drums', 'marimba', 'playful', 'happy', 'energetic', 'cheerful male vocals', 'kids dance song'],
    [['Down in the jungle the drums go boom', 'stomp'], ['Swing like a monkey, make some room', 'wave'], ['Flap like a parrot, bright and green', 'flap'], ['Stretch like a giraffe, the tallest you have seen!', 'reach']],
    [['Jamboree, jamboree, dance in the trees with me!', 'bounce'], ['Stomp like an elephant, one, two, three', 'stomp'], ['Wiggle like a snake, down low', 'wiggle'], ['Jump like a frog and away we go!', 'jump']],
    [['Tiger tiptoes, quiet and sly', 'march'], ['Flap your wings like a butterfly', 'flap'], ['Shake like a lion shaking his mane', 'shake'], ['Clap for the jungle, here comes the beat again', 'clap']],
    [['The sun goes down, the jungle sleeps', 'breathe'], ['Sway like the leaves, so soft and deep', 'side'], ['A great big yawn and a stretch up high', 'reach'], ['Goodnight, jungle, under starry skies', 'wave']]),
  song('icecream', 'Ice Cream Shuffle', '🍦', 'ice cream', 124,
    ['funky children\'s pop', 'bouncy bass', 'handclaps', 'sunny', 'happy', 'energetic', 'cheerful female vocals', 'kids dance song'],
    [['One scoop, two scoops, piled up high', 'reach'], ['Shuffle to the side and say hi', 'side'], ['Sprinkles falling, wiggle your hands', 'wiggle'], ['Clap for the cone, the best in the land!', 'clap']],
    [['Do the ice cream shuffle, shuffle, shuffle!', 'side'], ['Spin around in a chocolate muddle', 'spin'], ['Jump for the cherry right on top', 'jump'], ['Freeze like ice cream, stop!', 'freeze']],
    [['Strawberry, vanilla, mint and lime', 'march'], ['Arm circles, stirring all the time', 'circles'], ['Oops, a drip, touch your toes', 'toes'], ['Shake it out, wherever it goes!', 'shake']],
    [['The sun is warm, the ice cream is gone', 'breathe'], ['Slow side steps as the day rolls on', 'side'], ['Big breath in, a sweet breath out', 'breathe'], ['Happy tummies, wave and shout!', 'wave']]),
  song('puddle', 'Puddle Jump Splash', '☔', 'rainy days', 116,
    ["happy children's song", 'ukulele', 'bouncy drums', 'splashy sounds', 'joyful', 'energetic', 'bright duet vocals', 'kids dance song'],
    [['Pitter patter, raindrops fall', 'wiggle'], ['Boots on, coats on, one and all', 'march'], ['Open your umbrella wide', 'reach'], ['Out we go, it is fun outside!', 'bounce']],
    [['Puddle jump, splash!', 'jump'], ['Puddle jump, splash, splash!', 'jump'], ['Stomp, stomp, in the rain', 'stomp'], ['Spin around and jump again!', 'spin']],
    [['Swim like a duck in a puddle pond', 'swim'], ['Flap like a duck and waddle on', 'flap'], ['Here comes a rainbow, reach up high', 'reach'], ['Wave to the colours in the sky', 'wave']],
    [['The rain is slowing, drip, drop, drip', 'side'], ['Shake the water from your fingertips', 'shake'], ['Big breath in, the air smells new', 'breathe'], ['A rainbow day for me and you', 'wave']]),
  song('dino', 'Dino Stomp Party', '🦖', 'dinosaurs', 112,
    ["rocking children's song", 'stompy drums', 'friendly electric guitar', 'fun', 'happy', 'energetic', 'playful male vocals', 'kids dance song'],
    [['Way back when the dinos roamed', 'march'], ['They stomped and stomped all the way home', 'stomp'], ['Long neck stretches, reach for leaves', 'reach'], ['Tiny arms, wiggle as you please', 'wiggle']],
    [['Dino stomp, dino stomp, shake the ground!', 'stomp'], ['Swing your tail and turn around', 'spin'], ['Claws up high for a happy roar', 'rocket'], ['Jump, jump, and jump some more!', 'jump']],
    [['Fly like a pterodactyl, flap, flap, flap', 'flap'], ['Clap like a dino, clap, clap, clap', 'clap'], ['Swim like a sea dino, slow and wide', 'swim'], ['Step to the left, step to the side', 'side']],
    [['Dinos are sleepy, the volcano is calm', 'breathe'], ['Gentle sway, let your arms go long', 'side'], ['Big breath in and a dino sigh', 'breathe'], ['Wave bye-bye, dinosaurs, bye-bye', 'wave']]),
  song('sea', 'Under the Sea Wiggle', '🐠', 'the sea', 110,
    ["bright upbeat children's pop", 'steel drums', 'bubbly synths', 'happy', 'sunny', 'gentle energy', 'sweet female vocals', 'kids dance song'],
    [['Dive on in, the water is blue', 'swim'], ['Fishy friends are waving at you', 'wave'], ['Bubbles rising, pop, pop, pop', 'clap'], ['Bounce like a jellyfish, never stop', 'bounce']],
    [['Wiggle, wiggle, under the sea', 'wiggle'], ['Swim, swim, swim with me', 'swim'], ['Crab walk, side to side', 'side'], ['Jump up high on the ocean tide!', 'jump']],
    [['Octopus arms go round and round', 'circles'], ['Turtle steps along the ground', 'march'], ['Be a starfish, wide and bright', 'star'], ['Seahorse spin, then hold on tight!', 'spin']],
    [['Floating, floating, nice and slow', 'breathe'], ['Sway like seaweed, to and fro', 'side'], ['Big breath in, a bubble out', 'breathe'], ['Wave to the fishes swimming about', 'wave']]),
  song('robot', 'Robot Boogie', '🤖', 'robots', 126,
    ["electro children's pop", 'playful robotic synths', 'punchy beat', 'funny', 'happy', 'energetic', 'cheerful vocals with a light robot voice effect', 'kids dance song'],
    [['Beep boop, power on', 'bounce'], ['Robot arms go round, so strong', 'circles'], ['March like a robot, step, step, step', 'march'], ['Clap your metal hands, clap, clap, clap!', 'clap']],
    [['Do the robot boogie, boogie, boogie!', 'wiggle'], ['Beep beep, robot spin', 'spin'], ['Freeze, then off we go again', 'freeze'], ['Jump, jump, boing, boing, boing!', 'jump']],
    [['Reach up high to fix the lights', 'reach'], ['Touch your toes, the bolts are tight', 'toes'], ['Swing those arms in a robot wave', 'wave'], ['Stomp, stomp, the robots are brave!', 'stomp']],
    [['Battery low, slow it down', 'side'], ['Stretch your arms up, then float them down', 'reach'], ['Big breath in and power off', 'breathe'], ['Beep, boop, see you soon!', 'wave']]),
  song('garden', 'Grow, Grow, Garden', '🌻', 'gardens', 114,
    ["sunny acoustic children's pop", 'acoustic guitar', 'handclaps', 'glockenspiel', 'happy', 'energetic', 'warm friendly vocals', 'kids dance song'],
    [['Plant a little seed down low', 'toes'], ['Sun comes up, now watch it grow', 'reach'], ['Rain comes down, wiggle your fingers', 'wiggle'], ['Bounce with the bees, the buzzing singers', 'bounce']],
    [['Grow, grow, garden grow!', 'reach'], ['Flap like a butterfly, to and fro', 'flap'], ['Stomp like a farmer, one, two, three', 'stomp'], ['Spin like a flower, look at me!', 'spin']],
    [['Hop like a bunny through the rows', 'jump'], ['Wiggle like a worm, down low', 'wiggle'], ['Balance like a heron, one leg tall', 'balance'], ['Clap for the garden, one and all!', 'clap']],
    [['The sun goes down, the flowers close', 'breathe'], ['Sway like grass where the soft wind blows', 'side'], ['Big breath in, smell the rose', 'breathe'], ['Wave goodnight from head to toes', 'wave']]),
];

// When each move starts, in milliseconds from the start of the song.
export function timeline(s) {
  const out = []; let t = 0;
  for (const p of s.parts) {
    if (!p.lines.length) out.push({ t, ms: p.ms, move: p.move || 'bounce', line: '', part: p.name });
    else { const each = p.ms / p.lines.length; p.lines.forEach(([line, move], i) => out.push({ t: Math.round(t + i * each), ms: Math.round(each), move, line, part: p.name })); }
    t += p.ms;
  }
  return out;
}
export const songMs = s => s.parts.reduce((a, p) => a + p.ms, 0);

// The ElevenLabs composition plan (music_v2_5): section lengths are kept exactly.
export function compositionPlan(s) {
  return {
    chunks: s.parts.map((p, i) => {
      const text = p.lines.length ? '[' + p.name + ']\n' + p.lines.map(l => l[0]).join('\n')
        : '[Intro]\n{instrumental build-up, a cheerful voice says: Ready? Let\'s move!}';
      const styles = i === 0 ? s.styles
        : p.name === 'Cool-down' ? ['softer', 'gentle', 'calm ending', 'fewer drums', 'same key and tempo feel', 'kids song']
        : p.name === 'Chorus' ? ['catchy chorus', 'big and happy', 'sing-along', 'kids dance song']
        : ['verse', 'clear vocals', 'happy', 'kids dance song'];
      return { text, duration_ms: p.ms, positive_styles: styles, negative_styles: ['scary', 'sad', 'aggressive', 'explicit'] };
    }),
  };
}
