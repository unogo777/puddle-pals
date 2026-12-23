// The five play tables. Each puzzle game earns one star per completed turn.
(() => {
  'use strict';
  const svg = body => '<svg aria-hidden="true" class="gameArt" viewBox="0 0 144 116" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>';
  const die = svg('<g transform="rotate(-12 72 58)" stroke="#9b3d3f"><path fill="#ff6758" d="M19 36Q19 23 28 21L87 7Q94 5 101 11L126 29Q131 33 129 43L124 84Q122 94 112 96L59 109Q50 111 43 105L23 88Q19 85 19 76Z"/><path fill="#fff" d="M43 52Q42 41 54 38L116 25Q132 24 129 44L124 84Q122 94 112 96L59 109Q45 112 45 100Z"/><path d="M24 25 50 40" fill="none"/><path fill="#ffaca0" d="m29 24 58-14q6-2 12 3l14 10-60 13Z" stroke="none"/></g><g fill="#124779"><circle cx="60" cy="55" r="7"/><circle cx="86" cy="67" r="7"/><circle cx="113" cy="79" r="7"/></g><path d="m15 14 10 6m0-17 7 12m4-8 6 4" stroke="#fff" fill="none" stroke-width="5"/>');
  const berry = '<path d="M-17-6C-20-20-5-18 0-14C9-20 23-18 17-4Q0 39-17-6Z" fill="#ff475e" stroke="#a82642"/><path d="M-13-12 0-20 13-12 5-13 1-7-4-13Z" fill="#69cb44" stroke="#2e8535"/><path d="M-9-5v2m17-2v2M0 1v2" stroke="#ffeb99"/>';
  const card = (x,y,r) => '<g transform="translate('+x+' '+y+') rotate('+r+')"><rect x="-33" y="-44" width="66" height="88" rx="11" fill="#fff" stroke="#8e3a5c"/><rect x="-28" y="-39" width="56" height="78" rx="7" fill="#ffedee" stroke="#ff9caa"/>'+berry+'</g>';
  const pairs = svg(card(47,58,-14)+card(96,57,12));
  const dino = svg('<path fill="#ffa510" stroke="#914715" d="M58 67 39 69 48 54 32 42 47 36 41 18 62 23 75 4 82 15Z"/><path d="M6 73Q30 86 47 65C54 52 35 13 78 13Q103 13 109 35Q138 35 131 56Q126 68 92 65L94 86Q106 105 88 105H72L69 95 51 96Q57 105 44 106H33Q23 104 28 94Q14 91 6 73Z" stroke="#237357" fill="#55d686"/><circle cx="83" cy="33" r="10" fill="#fff"/><circle cx="86" cy="33" r="5" fill="#163858"/><path d="M101 55q-14 8-20-6m35-6h1" fill="none" stroke="#163858"/><circle cx="49" cy="79" r="6" fill="#2ba369"/><circle cx="60" cy="70" r="4" fill="#2ba369"/><g transform="rotate(-42 109 77)"><rect x="102" y="78" width="14" height="38" rx="7" stroke="#70421e" fill="#ffbb21"/><circle cx="109" cy="65" r="22" fill="#b2f7ff" fill-opacity=".64" stroke="#163858" stroke-width="6"/><path d="M97 61q6-12 16-9" fill="none" stroke="#fff" stroke-width="4"/></g>');
  const pond = svg('<ellipse cx="73" cy="92" rx="66" ry="17" fill="#34b8ef" stroke="#1583bf"/><path d="M42 53C19 19 67-7 84 21C98 42 72 52 97 58Q112 61 124 48Q133 94 83 96H59Q24 88 42 53Z" fill="#ffda24" stroke="#bd6f13"/><path d="M46 45C31 36 32 49 14 40Q10 59 42 57Q48 57 46 45Z" fill="#fb8a32" stroke="#a54619"/><circle cx="56" cy="31" r="6" fill="#183667"/><circle cx="54" cy="29" r="2" fill="#fff"/><path d="M64 71Q66 59 84 64Q99 68 107 64Q90 91 71 82" stroke="#e99d19" fill="#fff588"/><path d="M15 91q10 5 24 0m50 6q20 5 36-7" fill="none" stroke="#eaffff" stroke-width="4"/><g fill="#d6fdff" stroke="#279fee"><circle cx="110" cy="25" r="9"/><circle cx="129" cy="36" r="5"/></g>');
  const shop = svg('<path d="M20 43H124V98H20Z" fill="#965028" stroke="#773b22"/><path fill="#fff3cc" d="M30 43H114V98H30Z"/><path fill="#ffeece" stroke="#964725" d="M24 10H120L136 39Q135 62 110 48Q98 60 84 49Q72 61 60 49Q48 60 34 48Q9 61 8 39Z"/><path fill="#f55362" d="M25 12H43L35 40Q35 50 23 51Q10 51 10 39ZM62 12H82L85 40Q85 52 72 52Q59 52 59 40ZM101 12H119L134 39Q134 51 124 51Q111 51 110 40Z"/><g transform="translate(50 78) scale(.86)">'+berry+'</g><path fill="#ffc027" stroke="#e58f12" d="M68 84q4-27 25-15q15 5 9 26Z"/><path d="M86 66q0-13 17-11-2 10-17 11" fill="#58b529" stroke="#339027"/><rect x="13" y="83" width="117" height="24" rx="6" fill="#ffc66b" stroke="#944723"/><path d="M22 92h88" stroke="#ffe6ac"/><circle cx="120" cy="91" r="20" fill="#ffdc2c" stroke="#b76c15"/><path d="m114 85 7-5v21" fill="none" stroke-width="6" stroke="#c16d13"/>');
  window.PicnicLibrary = {
    dash: {name:'Picnic Dash',art:die,tag:'Roll, hop and learn',guide:[
      'Roll the die and count 1, 2 or 3 hops. Solve a challenge to earn a star. Use the hint to try again.',
      'On a muddy puddle, pop three bubbles from smallest to biggest for a bonus hop.',
      'Race to 18 with equal turns, or team up on one trail. Go solo and try to finish in 9 rolls or fewer.'
    ]},
    pairs: {name:'Peppa’s Pairs',host:0,art:pairs,tag:'Match the pictures',unit:'pairs found',say:'Turn over two cards. Find a matching pair!',guide:[
      'Turn over two cards. Remember the family faces and what everyone is carrying.',
      'Different pictures flip back over. Try again. Age 4 players can take a peek.',
      'Each match earns a star. Pass to the next player and find all the pairs together.'
    ]},
    dino: {name:'George’s Dinos',host:1,art:dino,tag:'Follow the clues',unit:'dinosaurs found',say:'Find the dinosaur that matches all the clues. Tap a clue for help!',guide:[
      'Look at the picture clues. A crossed-out clue means the dinosaur must NOT have that feature.',
      'Tap a clue to rule out dinosaurs. Pick the one that fits every clue.',
      'Each dinosaur earns one star. Take turns solving new mysteries.'
    ]},
    pond: {name:'Daddy’s Pond',host:2,art:pond,tag:'Connect the stream',unit:'ducks guided',say:'Tap the tiles to turn the stream. Help the duck reach the picnic!',guide:[
      'Tap a tile to turn it. Join the blue water to make a stream from the duck to the picnic.',
      'Follow the water from one tile to the next. Tap the hint button for a helping hand.',
      'Each duck earns one star. Take turns building new streams.'
    ]},
    shop: {name:'Mummy’s Shop',host:3,art:shop,tag:'Spend your coins',unit:'baskets packed',say:'Pick snacks to spend all your coins. Fill each spot in the basket!',guide:[
      'Help the Pig family pack their picnic. Tap a snack to put it in your basket. Check the order for special requests.',
      'Fill every spot and spend exactly the coins on your list. Tap a packed snack to take it out.',
      'At Age 4, match the picture list. At Age 8, add the prices. A full basket with no coins left earns a star.'
    ]}
  };
  // Every stage is playable immediately. The difficulty of a turn also follows its player's age.
  const levels={
    pairs:[
      ['Meet the Family','Find four pairs of family portraits.',4],
      ['Picnic Treats','Match four people and two picnic treats.',6],
      ['Who Packed It?','Match the person and their snack.',8],
      ['Snack Twins','Everyone has the same two treats. Check both pictures!',8],
      ['Picnic Mix-Up','Find ten pairs of people and treats.',10]
    ],
    dino:[
      ['George’s Toy','Find the right colour for George.'],
      ['Peppa’s Patterns','Look at the colours and markings.'],
      ['Spike Spotter','Count the spikes on each head.'],
      ['Family Favourites','Check which family member owns each toy.'],
      ['Mystery Mix','Solve four clues together.']
    ],
    pond:[
      ['First Swim','Join the water to reach the family picnic.'],
      ['Wiggly Water','Make extra bends and skip spare tiles.'],
      ['Star Splash','Guide the duck through the gold star.'],
      ['Double Dip','Visit both stars before the picnic.'],
      ['Golden Picnic','Collect three stars on a bigger pond.']
    ],
    shop:[
      ['Peppa’s Lunch','Pack two snacks for Peppa.'],
      ['George’s Doubles','George wants two of the same snack.'],
      ['Daddy’s Rainbow','Pack three different snacks for Daddy Pig.'],
      ['Mummy’s Choice','Include Mummy Pig’s favourite in a basket of four.'],
      ['Family Feast','Pack five snacks, including both family favourites.']
    ]
  };
  for(const [key,stages] of Object.entries(levels)){
    window.PicnicLibrary[key].stages=stages.map(([name,task,pairs])=>({name,task,pairs}));
  }
  window.PicnicPrompt=(key,stage,little)=>{
    if(key==='pond' && stage>=3)return 'Turn the stream tiles. Help the duck collect every star on the way to the picnic!';
    if(key==='pairs' && stage>=3)return 'Find two cards with the same person and the same snack!';
    if(key==='shop'){
      if(little)return 'Fill the basket with the snacks in the picture. Tap a snack to pack it!';
      return [
        'Spend all your coins on two snacks for Peppa.',
        'Spend all your coins on three snacks. George wants two of the same snack!',
        'Pick three different snacks for Daddy Pig. Spend all your coins!',
        'Spend all your coins on four snacks. Include Mummy Pig’s favourite!',
        'Pack five snacks for the family. Include both favourites and spend all your coins!'
      ][stage-1];
    }
    return window.PicnicLibrary[key].say;
  };
})();
