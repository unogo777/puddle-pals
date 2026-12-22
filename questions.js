// Puddle Pals educational decks. Each group rotates through all of its cards.
(() => {
  'use strict';
  const labels = {
    '🐷': 'pig', '🐸': 'frog', '🐝': 'bee', '🦆': 'duck', '🐶': 'dog',
    '🐱': 'cat', '🐟': 'fish', '🐌': 'snail', '🐔': 'hen', '🐭': 'mouse',
    '🐰': 'rabbit', '🐄': 'cow', '🐴': 'horse', '🐑': 'sheep',
    '🐍': 'snake', '🦋': 'butterfly', '🐜': 'ant', '🕷️': 'spider', '🐢': 'turtle', '🦉': 'owl',
    '🦇': 'bat', '🦁': 'lion', '🐘': 'elephant',
    '🍎': 'apple', '🍐': 'pear', '🍌': 'banana', '🍓': 'strawberry',
    '🍪': 'cookie', '🍰': 'cake', '🥚': 'egg', '🥕': 'carrot',
    '☀️': 'sun', '🌙': 'moon', '⭐': 'star', '🌧️': 'rain',
    '🌈': 'rainbow', '❄️': 'snowflake', '💧': 'raindrop', '🌳': 'tree',
    '🌷': 'tulip', '🌻': 'sunflower', '🏠': 'house',
    '⛵': 'boat', '🚚': 'truck', '🚲': 'bike',
    '⚽': 'ball', '🔑': 'key', '🐚': 'shell', '👟': 'shoe', '🎩': 'hat',
    '📖': 'book', '🔔': 'bell', '☂️': 'umbrella',
    '🔴': 'circle', '🔷': 'diamond', '🔺': 'triangle',
    '💛': 'heart', '👂': 'ear', '👃': 'nose', '👀': 'eyes', '✋': 'hand'
  };

  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // The first choice in the source is correct. Shuffle only when the card is dealt.
  function card(visual, prompt, choices, hint, fact, voice = prompt) {
    return { visual, prompt, choices: choices.map(String), hint, fact, voice };
  }

  function deal({ visual, prompt, choices, hint, fact, voice }) {
    const options = shuffle(choices);
    const optionLabels = options.map(x => labels[x] || x);
    const spoken = optionLabels.map(x => /^[A-Z]$/.test(x) ? 'letter ' + x : x);
    const speech = voice + ' ' + spoken[0] + ', ' + spoken[1] + ', or ' + spoken[2] + '?';
    return { visual, prompt, speech, options, optionLabels, answer: options.indexOf(choices[0]), hint, fact };
  }

  // Sample each activity in turn, dealing every card once before reshuffling.
  // A short history prevents repeats across the edges of a shuffle.
  function deck(...groups) {
    const piles = groups.map(() => []);
    const recent = [];
    let order = [];
    return () => {
      if (!order.length) order = shuffle(groups.map((_, i) => i));
      const i = order.pop();
      if (!piles[i].length) {
        const fresh = shuffle(groups[i]);
        piles[i] = fresh.filter(q => recent.includes(q)).concat(fresh.filter(q => !recent.includes(q)));
      }
      const question = piles[i].pop();
      recent.push(question);
      if (recent.length > 6) recent.shift();
      return deal(question);
    };
  }

  const smallChoices = n => [n, n === 1 ? 3 : n - 1, n === 5 ? 3 : n + 1];
  const count = (symbol, n) => Array.from({ length: n }, (_, i) => i + 1).join(', ') + '. ' +
    (n === 1 ? 'Just one ' + labels[symbol] + '!' : n + ' ' + labels[symbol] + 's!');
  const counting = ['🍎', '🦆', '🐸', '⭐', '🐷', '💧', '🍪', '🐝', '🐌', '🌻'];
  const sums = [[1,1], [1,2], [2,1], [2,2], [3,1], [2,3], [3,2], [1,3]];
  const littleNumbers = deck(
    counting.map((icon, i) => {
      const n = (i * 3 + 1) % 5 + 1;
      return card(icon.repeat(n), 'How many can you count?', smallChoices(n),
        'Point to each picture once as you count.', count(icon, n));
    }),
    sums.map(([a, b], i) => {
      const icon = counting[i];
      return card(icon.repeat(a) + '+' + icon.repeat(b), 'How many altogether?', smallChoices(a + b),
        'Count both groups. Keep counting after the plus sign.', a + ' and ' + b + ' make ' + (a + b) + '.',
        'How many altogether? ' + a + ' plus ' + b + '?');
    }),
    [[1,2,3], [2,3,4], [3,4,5], [4,5,6]].flatMap(row => [1,2].map(index => {
      const n = row[index];
      const line = row.map((x,i) => i === index ? '?' : x);
      return card(line.join(' '), 'Which number is missing?', [n, n-1, n+1],
        'Start at ' + row[0] + ' and count up by one.', row.join(', ') + '. That’s the counting order!',
        'Count with me. ' + line.map(x => x === '?' ? 'blank' : x).join(', ') + '. What is missing?');
    })),
    [[2,1,3], [4,3,5], [2,4,3], [5,2,1], [3,2,5], [1,4,5], [3,4,1], [5,3,1]].map(([a,b,c], i) => {
      const icons = ['🐸','🍎','⭐'];
      const amounts = [a,b,c];
      const more = i % 2 === 0;
      const n = more ? Math.max(a,b,c) : Math.min(a,b,c);
      const icon = icons[amounts.indexOf(n)];
      const visual = icons.map((x,j) => '<span>' + x + amounts[j] + '</span>').join(' ');
      return card(visual, more ? 'Which has the most?' : 'Which has the fewest?',
        [icon, ...icons.filter(x => x !== icon)],
        more ? 'Pick the biggest number.' : 'Pick the smallest number.',
        n + ' is the ' + (more ? 'biggest' : 'smallest') + ' number here.',
        a + ' ' + (a === 1 ? 'frog' : 'frogs') + ', ' + b + (b === 1 ? ' apple and ' : ' apples and ') + c +
        (c === 1 ? ' star. ' : ' stars. ') + (more ? 'Which has the most?' : 'Which has the fewest?'));
    })
  );

  const firstSounds = [
    ['🐷','P','B','M'], ['🐶','D','F','G'], ['🐸','F','S','R'], ['🐱','C','T','W'],
    ['🐟','F','T','B'], ['🐝','B','D','P'], ['☀️','S','M','N'], ['🐭','M','T','S'],
    ['🦆','D','P','B'], ['⛵','B','S','R'], ['🔑','K','L','N'], ['🐰','R','T','J']
  ];
  const rhymes = [
    ['🐱','🎩','🐶','🐝'], ['🐝','🌳','🦆','🐱'], ['🐭','🏠','🔔','🐝'],
    ['🦇','🐱','🍎','🐟'], ['🦆','🚚','☀️','🐷'], ['🍰','🐍','🐝','🌳'],
    ['🔔','🐚','⛵','☀️'], ['🔑','🐝','🐟','🦆'], ['🐍','🍰','🎩','🐌'],
    ['🌳','🔑','🏠','🦇'], ['🚚','🦆','⭐','🌷'], ['🎩','🦇','🐷','🐸']
  ];
  const littleWords = deck(
    firstSounds.map(([icon,...choices]) => {
      const word = labels[icon];
      return card(icon, 'Which letter starts “' + word + '”?', choices,
        'Listen for the first letter. ' + word.toUpperCase().split('').join(', ') + '.',
        word.toUpperCase() + ' starts with the letter ' + choices[0] + '!');
    }),
    rhymes.map(([icon,...choices]) => {
      const word = labels[icon];
      return card(icon, 'What rhymes with ' + word + '?', choices,
        'Listen for the same ending sound as ' + word + '.',
        word + ' and ' + labels[choices[0]] + ' rhyme. They end with the same sound!');
    }),
    [
      ['🐷','👂','☀️','nose','Which picture shows a nose?'],
      ['🐸','🐱','🐝','pig','Who says oink?'],
      ['🌧️','🍓','⚽','umbrella','What opens to keep you dry?'],
      ['🌙','🐸','🐷','star','What twinkles at night?'],
      ['🦆','🍪','🌙','egg','What does a duckling hatch from?'],
      ['🦶','🔔','📖','shoe','What goes on your foot?'],
      ['🚲','🐟','🍓','bell','What can you ring?'],
      ['👀','🎩','🍪','book','What has pages to turn?'],
      ['👑','🍎','🐭','hat','What can you wear on your head?'],
      ['🏆','☀️','🎩','ball','What can you kick in a game?'],
      ['🌧️','👀','👃','ear','What do you hear raindrops with?'],
      ['🌻','👂','✋','nose','What do you smell a flower with?']
    ].map(([icon,b,c,word,prompt]) => {
      const target = Object.keys(labels).find(key => labels[key] === word);
      return card(icon, prompt, [target,b,c], 'Look for the ' + word + '.', 'You found the ' + word + '!');
    }),
    [['B','D','K'], ['M','N','W'], ['T','F','H'], ['S','Z','C'], ['P','R','B'],
     ['H','N','T'], ['D','B','O'], ['L','I','T'], ['F','E','P'], ['K','X','Y']].map(choices => {
      const letter = choices[0];
      return card(letter, 'Find the matching letter.', choices, 'Look for the same lines and curves.',
        'You matched the letter ' + letter + '!');
    })
  );

  const littleNature = deck(
    [
      ['🐷','Who says “moo”?','🐄','🐴','🐔','Look for the cow with dark spots.','Cows moo to talk to each other.'],
      ['🌳','Who spins a web?','🕷️','🐸','🐰','Look for eight legs.','A spider makes its web from silk.'],
      ['🌷','Who makes honey?','🐝','🐷','🐶','Listen for a buzz near the flowers.','Honeybees make honey from flower nectar.'],
      ['💧','Who has fins to swim?','🐟','🦉','🐍','Look for a tail shaped like a fan.','Fish use their fins to steer.'],
      ['🌙','Who can fly at night?','🦇','🐭','🐢','Look for wings.','Bats are mammals that can fly!'],
      ['🍃','What can a caterpillar become?','🦋','🐌','🐸','Look for big, colorful wings.','Some caterpillars turn into butterflies.'],
      ['🌧️','Who carries a curly shell?','🐌','🐜','🐝','Look for a spiral.','Snails can hide inside their shells.'],
      ['🌳','Who can pick things up with a trunk?','🐘','🦁','🐍','Look for a very long nose.','An elephant uses its trunk to smell and grab things.'],
      ['🐷','Which one lays eggs?','🐔','🐄','🐴','Look for a bird with feathers.','A chick grows inside an egg.'],
      ['💧','A tadpole can grow into which animal?','🐸','🐟','🐶','It can hop and croak.','A growing tadpole gets legs and loses its tail.'],
      ['🌻','Who has six legs?','🐜','🐷','🕷️','Look for a tiny insect.','Ants are insects. Insects have six legs.'],
      ['🍎','Which one has feathers?','🦆','🐶','🐌','Find the bird that says quack.','Duck feathers help keep ducks warm.'],
      ['🐷','Who grows wool?','🐑','🐸','🐍','Look for a fluffy white coat.','We can use sheep’s wool to make a warm scarf.']
    ].map(([icon,q,a,b,c,h,f]) => card(icon,q,[a,b,c],h,f)),
    [
      ['🌱','What should we give a thirsty plant?','💧','🍪','⚽','What do we splash in puddles?','Roots take in water from the soil.'],
      ['☁️','What falls from rain clouds?','💧','🍐','🥚','It makes puddles.','Tiny drops join up and fall as rain.'],
      ['🌧️','What can shine in the sky after a storm?','☀️','🐜','🍓','It warms your face.','Sunshine helps puddles dry up.'],
      ['🍃','Which food grows on a tree?','🍎','🥕','🥚','Look for a red fruit.','Apples grow on apple trees.'],
      ['☀️','Which one melts in the sun?','❄️','🔑','⚽','It is very cold.','A snowflake melts into water.'],
      ['☀️','What can appear when sunlight hits raindrops?','🌈','🍪','🐢','Look for a colorful arch.','Sunlight splits into colors in water drops.'],
      ['🎒','Which snack grows under the soil?','🥕','🍎','🍌','Look for the orange root.','The part of a carrot we eat is its root.'],
      ['🌙','What gives us light in the daytime?','☀️','🌳','🌧️','It shines brightly in the sky.','The Sun is a star close to us.'],
      ['🐝','Where can a bee find nectar?','🌻','🚲','🥚','Look for petals.','Nectar is a sweet liquid made by flowers.'],
      ['🌱','What can grow from a tiny acorn?','🌳','🐸','🦆','It has branches and leaves.','An acorn is the seed of an oak tree.'],
      ['🍽️','Which food starts as a flower on a tree?','🍐','🍪','🥚','Find the green fruit.','A pear grows from a pear blossom.'],
      ['🐷','Which one is a vegetable?','🥕','🍌','🍰','Find the crunchy orange root.','Carrots are root vegetables.']
    ].map(([icon,q,a,b,c,h,f]) => card(icon,q,[a,b,c],h,f))
  );

  const trios = [['🐷','🐸','🐝'], ['⭐','🌙','☀️'], ['🍎','🍌','🍐'], ['🔷','🔺','🔴'],
    ['🐶','🐱','🐭'], ['☀️','🌧️','🌈'], ['🦆','🐌','🐝'], ['🌷','🌳','🌻'],
    ['🐸','🐷','🐰'], ['💧','❄️','☀️'], ['🐟','🐌','🐢'], ['⭐','💛','🔷']];

  function patternCards(templates, intro, hint) {
    return trios.map((symbols,i) => {
      const [sequence, period] = templates[i % templates.length];
      const icons = sequence.split('').map(n => symbols[Number(n)]);
      const missing = icons.pop();
      const group = icons.slice(0, period).map(x => labels[x]).join(', ');
      const prompt = 'What comes next?';
      return card(icons.join('') + '?', prompt, [missing,...symbols.filter(x => x !== missing)],
        hint + ' ' + group + '.', 'The ' + labels[missing] + ' comes next. The group repeats!',
        intro + ' ' + icons.map(x => labels[x]).join(', ') + '. ' + prompt);
    });
  }
  const littlePatterns = deck(
    patternCards([['01010',2],['10101',2],['010101',2],['21212',2]], 'Listen.', 'Say the pair again.'),
    trios.map((symbols,i) => {
      const [a,b,c] = symbols;
      const target = symbols[i % 3];
      const row = [a,a,b,b,c,c].filter((x,j) => x !== target || j % 2 === 0);
      const order = shuffle(row);
      return card(order.join(''), 'Which picture has no twin?', [target,...symbols.filter(x => x !== target)],
        'Find the one that appears just once.', 'Only one ' + labels[target] + '! The others have a twin.',
        order.map(x => labels[x]).join(', ') + '. Which picture has no twin?');
    }),
    trios.map((symbols,i) => {
      const j = i % 3;
      const word = ['first','in the middle','last'][j];
      return card(symbols.join('  '), 'Which picture is ' + word + '?',
        [symbols[j],...symbols.filter((_,k) => k !== j)],
        ['Start on the left.','Find the one between the other two.','Go all the way to the right.'][j],
        'The ' + labels[symbols[j]] + ' is ' + word + '.',
        symbols.map(x => labels[x]).join(', ') + '. Which picture is ' + word + '?');
    })
  );

  const bigNumbers = deck(
    [[24,18],[36,25],[27,15],[35,28],[49,16],[38,24],[45,27],[18,19],[57,17],[29,43]].map(([a,b]) => {
      const total = a + b, toTen = 10 - a%10;
      return card(a + ' + ' + b,'How many apples in total?', [total,total-10,total+2],
        'Move ' + toTen + ' from ' + b + ' to ' + a + ' to make a full ten.',
        (a + toTen) + ' plus ' + (b - toTen) + ' is ' + total + '.',
        'How many apples in total? ' + a + ' plus ' + b + '?');
    }),
    [[53,17],[42,16],[84,29],[61,25],[70,18],[83,37],[92,45],[36,19],[72,38],[51,24]].map(([a,b]) => {
      const diff = a-b, tens = b - b%10;
      return card(a + ' − ' + b,'How many berries are left?', [diff,diff+10,diff-2],
        'Take away ' + tens + ' first. Then take away ' + b%10 + ' more.',
        a + ' minus ' + tens + ' is ' + (a-tens) + '. Take away ' + b%10 + ' to get ' + diff + '.',
        'How many berries are left? ' + a + ' minus ' + b + '?');
    }),
    [[4,5],[3,7],[6,4],[5,7],[8,3],[6,6],[3,9],[4,8],[7,4],[6,5]].map(([a,b]) =>
      card('🧺','Each of ' + a + ' baskets has ' + b + ' apples. How many apples?', [a*b,a+b,a*b-b],
        'Keep adding ' + b + ', once per basket.', a + ' groups of ' + b + ' make ' + a*b + '.')),
    [[4,6],[5,4],[3,8],[4,7],[6,3],[5,8],[4,9],[6,7],[3,4],[5,6]].map(([a,b]) =>
      card('🍪',a*b + ' cookies are shared equally by ' + a + ' pals. How many each?', [b,b-1,b+2],
        'What number times ' + a + ' makes ' + a*b + '?', b + ' each! ' + a + ' times ' + b + ' is ' + a*b + '.')),
    [
      ['🍰','We cut a cake into 8 equal slices. How many slices make a quarter?',[2,4,1],'Split 8 into 4 equal groups.','One quarter of 8 is 2.'],
      ['🥕','There are 3 bags of 5 carrots. We eat 4. How many are left?',[11,15,12],'Find the total before taking 4 away.','3 times 5 is 15. Take away 4 to get 11.'],
      ['⏰','We leave at 2:45. The walk takes 30 minutes. When do we arrive?',['3:15','3:05','3:30'],'It takes 15 minutes to reach 3 o’clock.','Add 15 minutes twice. We arrive at 3:15.'],
      ['🐸','4 frogs and 3 ducks stand together. How many legs in all?',[22,14,28],'A frog has 4 legs. A duck has 2.','16 frog legs plus 6 duck legs make 22.'],
      ['🍓','Half of our 18 berries are ripe. We eat 3 ripe ones. How many ripe ones remain?',[6,9,15],'First, halve 18. Then take away 3.','Half of 18 is 9. Take 3 away to get 6.'],
      ['🐷','A trail is 55 steps long. We walk 18 steps, then 12 more. How many to go?',[25,37,30],'Add up the steps we walked first.','18 plus 12 is 30. Another 25 steps make 55.'],
      ['🚲','We park 3 bikes and 2 tricycles. How many wheels?',[12,10,15],'Bikes have 2 wheels. Tricycles have 3.','6 bike wheels and 6 tricycle wheels make 12.'],
      ['⏰','The rain starts at 10:50 and ends at 11:15. How many minutes is that?',[25,35,15],'Count to 11 o’clock, then add 15 minutes.','10 minutes plus 15 minutes makes 25 minutes.'],
      ['🌻','Three equal rows have 24 flowers in all. How many in two rows?',[16,8,12],'Find how many in one row, then double it.','Each row has 8. Two rows have 16.'],
      ['🍎','We need 32 apples. We have 3 bags of 8. How many more do we need?',[8,24,5],'Work out how many are in the bags first.','3 times 8 is 24. We need 8 more to make 32.']
    ].map(args => card(...args))
  );

  const bigWords = deck(
    [
      ['🐷','Yesterday we ___ across a puddle.','jumped','jump','jumping','Look for a word that tells what already happened.','Yesterday is in the past. We jumped.'],
      ['🐸','One frog hops. Three frogs ___.','hop','hops','hopping','What would you say after “they”?','Three frogs hop. We drop the s on the verb.'],
      ['🦆','The duck ___ past us yesterday.','swam','swimmed','swims','Think of the past form of swim.','The past of swim is swam.'],
      ['🧺','We packed three ___ for the picnic.','boxes','boxs','boxies','Box ends in x. It needs an extra syllable.','Add e and s to box to make boxes.'],
      ['🍓','One berry, two ___.','berries','berrys','berry','Change the y before adding the ending.','Change the y to i and add e and s.'],
      ['🦶','One wet foot. Two wet ___.','feet','foots','foot','This plural changes the vowel.','The plural of foot is feet.'],
      ['🍓','We ___ all the berries last night.','ate','eated','eat','Pick the past tense of eat.','Eat becomes ate in the past.'],
      ['🌈','We ___ a rainbow on our walk yesterday.','saw','see','seen','Look for the past form of see.','Yesterday we saw a rainbow.'],
      ['☂️','I packed ___ umbrella.','an','a','some','Listen to the first sound in umbrella.','Umbrella starts with a vowel sound, so we use an.'],
      ['🍰','A cake cut in two equal parts makes two ___.','halves','halfs','half','The f changes to v.','One half and one half make two halves.']
    ].map(([icon,q,a,b,c,h,f]) => card(icon,q,[a,b,c],h,f,q.replace('___', 'blank'))),
    [
      ['🐌','slow','quick','small','sleepy','Think of a rabbit racing ahead.'], ['💧','wet','dry','blue','cold','How does a towel feel before you use it?'],
      ['🍪','crunchy','soft','loud','sweet','Think of a cookie dipped in milk.'], ['🌳','tall','short','wide','green','Think about the height of a tiny seedling.'],
      ['🐜','tiny','huge','little','brown','Think about the size of an elephant.'], ['🎈','above','below','over','beside','Imagine looking down under your feet.'],
      ['🎒','heavy','light','full','large','Think about lifting a feather.'], ['🌻','open','closed','yellow','pretty','Picture a flower with its petals shut.'],
      ['🐾','near','far','next','under','Picture a long way to walk.'], ['🚪','enter','leave','arrive','stand','Think about heading out through a door.']
    ].map(([icon,word,a,b,c,hint]) =>
      card(icon,'Which word is the opposite of “' + word + '”?', [a,b,c],
        hint, word + ' and ' + a + ' are opposites.')),
    [
      ['🌧️','drizzle','light rain','thunder','hail','Think of very small drops.','Drizzle is a fine, light rain.'],
      ['👀','peek','quick look','nap','shout','You do it with your eyes.','A peek is a quick look.'],
      ['🐸','leap','jump','drink','sleep','Think of how a frog moves on land.','To leap is to jump.'],
      ['🐌','damp','a bit wet','bone dry','very hot','Think of grass just after a light rain.','Damp means slightly wet.'],
      ['🐷','eager','keen','angry','afraid','Imagine you can hardly wait to play.','Eager means keen to do something.'],
      ['🌳','sturdy','strong','weak','tiny','Think of a tree standing firm in the wind.','Sturdy means strong and solid.'],
      ['🌊','shallow','not deep','icy','dark','You can wade through a shallow puddle.','Shallow water has little depth.'],
      ['🥾','stroll','slow walk','sprint','long jump','There is no hurry on a stroll.','A stroll is a relaxed walk.'],
      ['🐰','swift','fast','soft','sleepy','Think of a rabbit racing away.','Swift means quick or fast.'],
      ['🐭','nibble','small bite','loud yell','long run','Use your teeth.','A nibble is a small bite.']
    ].map(([icon,word,...parts]) =>
      card(icon, 'What does “' + word + '” mean?', parts.slice(0,3), parts[3],parts[4])),
    [
      ['🦆','The little duck waddles.','action','waddles','little','duck'],
      ['🌧️','Cold rain falls.','describing','cold','rain','falls'],
      ['🐌','A tiny snail slides.','naming','snail','tiny','slides'],
      ['🐶','The muddy puppy barks.','describing','muddy','puppy','barks'],
      ['🐝','A busy bee buzzes.','action','buzzes','busy','bee'],
      ['🌳','The green tree sways.','naming','tree','green','sways'],
      ['🍎','A red apple drops.','describing','red','apple','drops'],
      ['🐷','The happy pig dances.','action','dances','happy','pig'],
      ['🌙','A bright moon shines.','naming','moon','bright','shines'],
      ['🐸','A slimy frog croaks.','naming','frog','slimy','croaks']
    ].map(([icon,sentence,kind,...choices]) => {
      const [type,hint] = {action:['verb','What is happening?'],describing:['adjective','What is it like?'],naming:['noun','Who or what is the sentence about?']}[kind];
      return card(icon, sentence + ' Find the ' + type + '.', choices, hint,
        '“' + choices[0] + '” is the ' + kind + ' word in this sentence.');
    })
  );

  const bigNature = deck(
    [
      ['☀️💧','Water on a plate vanishes in sunshine. Where does it go?','The air','The soil','The Sun','Think of invisible water vapor.','Evaporation turns liquid water into vapor in the air.'],
      ['🥛','Drops form outside a cold glass. Where does the water come from?','The air','The ice','The glass','The glass has no holes. What surrounds it?','Water vapor in the air cools into drops. That’s condensation.'],
      ['🧊','What changes when an ice cube melts?','Its state','Its mass','Its taste','Think solid, liquid or gas.','Melting turns a solid into a liquid.'],
      ['☀️','When the Sun is highest, a tree’s shadow is…','Shortest','Longest','Brightest','Imagine a light directly overhead.','A higher Sun makes a shorter shadow.'],
      ['☀️🌧️','What splits sunlight into colors to make a rainbow?','Raindrops','Wind','Thunder','Light bends as it moves through water.','Raindrops bend light and separate its colors.'],
      ['🌧️🌊','Which way does rainwater naturally flow on a hillside?','Downhill','Uphill','In circles','Think about the pull of gravity.','Gravity pulls water downhill.'],
      ['⚡','During a distant storm, what usually reaches us first?','The flash','The boom','Both','We see lightning before we hear thunder.','Light travels much faster than sound.'],
      ['☁️','What is a low cloud touching the ground called?','Fog','Dew','Hail','It can make faraway things hard to see.','Fog is a cloud close to the ground.'],
      ['🌙','Why does the Moon look bright at night?','Sunlight','Moon fire','Lightning','Think of how a mirror reflects light.','The Moon reflects light from the Sun.'],
      ['🌎','What gives us day and night on Earth?','Rotation','Rainfall','Wind','Our side of Earth turns toward and away from the Sun.','Earth spins once in about 24 hours.']
    ].map(([icon,q,a,b,c,h,f]) => card(icon,q,[a,b,c],h,f)),
    [
      ['🐸','A frog catches flies. If all the flies leave, what might the frog lack?','Food','Shelter','Water','Think of what a frog does after catching a fly.','Flies are one of the foods frogs eat.'],
      ['🐝','What powder do bees move from flower to flower?','Pollen','Flour','Sugar','It sticks to the hairs on a bee.','Moving pollen can help plants make seeds.'],
      ['🌱','Which part of a plant takes in most water from the soil?','Roots','Flowers','Fruit','Look underground.','Roots absorb water and minerals.'],
      ['🐛','What stage comes just before an adult butterfly?','Chrysalis','Egg','Tadpole','The caterpillar changes inside a protective case.','The chrysalis is the pupa stage of a butterfly.'],
      ['🐟','What helps a fish take oxygen from water?','Gills','Fins','Scales','These are near the sides of its head.','Gills take in oxygen dissolved in water.'],
      ['🌳','What do green leaves use as an energy source to make food?','Sunlight','Soil','Rocks','Look up on a bright day.','Plants use light energy to make sugars.'],
      ['🦆','What helps a duck push water back as it swims?','Wide feet','Its beak','Its eyes','Think of wide paddles.','Skin between the toes helps push more water.'],
      ['🍂','What helps break down dead leaves in the woods?','Fungi','Acorns','Pebbles','Mushrooms belong to this group.','Fungi break down dead matter and recycle nutrients.'],
      ['🕷️','Which animal is an insect?','Ant','Spider','Snail','An adult insect has six legs.','Ants have six legs. Spiders have eight.'],
      ['🦇','Which flying animal feeds its babies milk?','Bat','Sparrow','Bee','Look for the mammal.','Bats are mammals. Mothers feed their young milk.']
    ].map(([icon,q,a,b,c,h,f]) => card(icon,q,[a,b,c],h,f)),
    [
      ['🧲','Which would a magnet attract?','Iron nail','Wax crayon','Glass bead','Look for a magnetic metal.','Iron is attracted to a magnet.'],
      ['💧','Which material soaks up a spill best?','Sponge','Glass','Foil','Look for lots of tiny spaces.','A sponge holds water in its tiny holes.'],
      ['🔦','Which material lets the most light pass through?','Glass pane','Wood','Cardboard','Can you see through it?','Clear glass is transparent.'],
      ['🧪','Which powder dissolves when stirred into warm water?','Sugar','Sand','Chalk','Think about sweetening a drink.','Sugar dissolves and spreads through the water.'],
      ['🧊','Where would an ice cube melt fastest?','Warm water','Freezer','Cold water','More heat means faster melting.','Warm water transfers heat to the ice quickly.'],
      ['🍎','What pulls a dropped apple toward the ground?','Gravity','Sound','Light','This force also keeps your feet on the ground.','Gravity pulls objects toward Earth.'],
      ['🥁','What does a drum skin do to make sound?','Vibrate','Melt','Glow','Think about a quick back and forth motion.','Vibrations make sound waves in the air.'],
      ['🌡️','At how many degrees Celsius can fresh water freeze?','0','10','25','Find the lowest temperature.','Fresh water freezes at about zero degrees Celsius.'],
      ['🚲','Which force helps bike brakes slow a spinning wheel?','Friction','Gravity','Magnetism','Think of rubbing two surfaces together.','Friction resists sliding between surfaces.'],
      ['🥼','Which material makes a good waterproof picnic cover?','Plastic','Tissue','Cotton','Think of what a rain poncho is made from.','A solid plastic sheet keeps rain from soaking through.']
    ].map(([icon,q,a,b,c,h,f]) => card(icon,q,[a,b,c],h,f))
  );

  const bigPatterns = deck(
    patternCards([['012012',3],['101101',3],['112112',3],['011011',3],['120120',3],['211211',3]],
      'Find the repeating group.', 'Try groups of three.'),
    [[4,4],[3,6],[9,5],[21,-3],[32,-4],[1,7],[11,3],[8,6],[42,-6],[36,-5],[48,-7],[3,8]].map(([start,step]) => {
      const run = [0,1,2,3].map(i => start + i*step);
      const target = run[3] + step;
      const rule = (step > 0 ? 'Add ' : 'Subtract ') + Math.abs(step) + ' each time.';
      return card('<small>' + run.join(' ') + ' ?</small>', 'What comes next?',
        [target, target + 1, target - 2], 'Compare two neighbors. How big is the jump?',
        rule + ' The next number is ' + target + '.', run.join(', ') + '. What comes next?');
    }),
    [[1,2],[7,3],[2,4],[3,2],[4,3],[5,4],[6,2],[8,3],[2,5],[7,2],[12,3],[9,4]].map(([start,step]) => {
      const letter = n => String.fromCharCode(64 + n);
      const run = [0,1,2,3].map(i => letter(start + i*step));
      const target = start + 4*step;
      return card(run.join(' ') + ' ?', 'Which letter comes next?', [target,target-1,target-2].map(letter),
        'Count how many letters you move forward each time.',
        'Move ' + step + ' letters forward each time to reach ' + letter(target) + '.',
        run.map(x => 'letter ' + x).join(', ') + '. Which letter comes next?');
    }),
    [
      ['2 4 8 16','What comes next?',32,24,30,'Try multiplying each number by the same number.','Each number doubles. Twice 16 is 32.'],
      ['1 3 6 10','What comes next?',15,14,16,'The jumps grow by one each time.','Add 2, 3, 4 and then 5 to reach 15.'],
      ['1 2 4 7','What comes next?',11,10,14,'Try jumps of 1, 2, 3 and so on.','The next jump is 4, so 7 becomes 11.'],
      ['2 5 4 7 6','What comes next?',9,8,5,'Alternate a jump ahead with a small step back.','Add 3, then take away 1. Now add 3 to reach 9.'],
      ['11 10 8 5','What comes next?',1,0,2,'The backward jumps get bigger.','Subtract 1, 2, 3, then 4. Five minus 4 is 1.'],
      ['🐸 🐷 🐝','Repeat this row. Which animal is 8th?', '🐷','🐸','🐝','Two full rows make 6. Count 2 more.','The pig is second in each row, at 2, 5, 8 and so on.'],
      ['🍎 🍎 🍌','Repeat this row. Which fruit is 9th?', '🍌','🍎','🍐','Each row has three fruits.','The last fruit in every group of three is a banana.'],
      ['🍓 🍐 🍌','Repeat this row. Which fruit is 10th?', '🍓','🍌','🍐','Three groups of three make 9.','The 10th fruit starts the next group. It’s a strawberry.'],
      ['🐷 🐝','Repeat this pair. Which animal is 12th?', '🐝','🐷','🐸','Think about the even positions.','Every even position has a bee.'],
      ['⭐ 💛 🔷','Repeat this row. Which shape is 11th?', '💛','🔷','⭐','Make 3 groups of 3 and then add 2.','The heart is second each time, at 2, 5, 8 and 11.'],
      ['🌷 🌳 🌻','Repeat this row. Which plant is 15th?', '🌻','🌳','🌷','Count by threes.','The sunflower comes at the end of each group of 3.'],
      ['🐟 🐌 🐢','Repeat this row. Which animal is 13th?', '🐟','🐌','🐢','The 12th animal is the last in its group.','After 4 groups we start again with a fish.']
    ].map(([row,q,a,b,c,h,f]) => {
      const spoken = row.split(' ').map(x => labels[x] || x).join(', ');
      return card(row,q,[a,b,c],h,f,spoken + '. ' + q);
    })
  );

  const decks = {
    little: {numbers:littleNumbers, words:littleWords, nature:littleNature, patterns:littlePatterns},
    big: {numbers:bigNumbers, words:bigWords, nature:bigNature, patterns:bigPatterns}
  };
  window.PuddleQuestions = {next: (level,category) => decks[level][category]()};
})();
