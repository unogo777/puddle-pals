// Picnic Pairs. One successful match completes a turn. The deck is shared.
(() => {
  'use strict';
  const modes = window.PicnicModes = window.PicnicModes || {};
  const picture = (body, box = '0 0 100 100') =>
    '<svg aria-hidden="true" focusable="false" viewBox="' + box + '" fill="none" stroke="#502f39" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
  const leaf = '<path fill="#7dce35" d="M48 27Q47 5 79 8Q74 30 48 27Z"/><path stroke="#39702a" stroke-width="2.5" d="m51 25 13-8"/>';
  const basket = picture(
    '<path stroke-width="11" d="M22 51C18 2 82 2 78 51"/><path stroke="#ffca64" stroke-width="5" d="M22 51C18 2 82 2 78 51"/>' +
    '<path fill="#ffdc83" d="m12 45 7 37q1 5 7 5h48q6 0 7-5l7-37Z"/>' +
    '<path fill="#e59c3d" stroke="none" d="m15 51 2 10h66l3-10ZM19 76h62l-2 7-3 2H23l-3-3Z"/>' +
    '<path stroke="#bc7525" stroke-width="2.4" d="M19 70h61M30 57l2 25m11-26 1 26m13-26-1 26m14-25-2 25"/>' +
    '<path fill="#ffedb0" d="M9 42h82l-1 10q-1 2-5 2H15q-4 0-5-2Z"/>' +
    '<path fill="#fff3d9" d="M28 43v14c0 7 6 11 11 6q6 7 12 0c6 5 12 1 12-6V43Z"/>' +
    '<path stroke="#ed6173" stroke-width="5.5" d="M35 46v14m11-14v15m10-15v14M31 50h29m-28 8h27"/>' +
    '<path fill="#fb4860" d="M32 32q-20-8-17 9h33q3-17-16-9Z"/><path fill="#9cde49" d="M32 30q-3-12-14-8 3 12 14 8Z"/>' +
    '<path fill="#ffb33b" d="M48 42q0-10 9-12 1-10 11-8 7-7 14-1 7 6 0 13l-8 8Z"/>' +
    '<path stroke="#b8692c" d="m58 30 6 4m4-12 6 4"/>'
  );
  const eye = picture('<path fill="#fff" d="M2 13Q14-5 26 13Q14 31 2 13Z"/><circle cx="14" cy="13" r="6" fill="#1f559b"/><circle cx="16" cy="11" r="2" fill="#fff" stroke="none"/>','0 0 28 26');
  const check = picture('<path d="m6 13 5 5 10-11" stroke="#fff" stroke-width="4"/>','0 0 26 25');
  const treats = [
    ['apple', '#ffd4d1',
      '<path fill="#fe4d57" d="M50 30C8 9-5 60 27 89Q36 97 50 90Q64 97 73 89C105 60 92 9 50 30Z"/>' +
      '<path fill="#cf223b" stroke="none" d="M83 39Q92 63 69 86L51 83 33 90Q79 74 83 39Z"/>' +
      '<path stroke="#ffbbaf" stroke-width="7" d="M25 54q-2-13 10-17"/>' + leaf +
      '<path stroke="#6e3b29" stroke-width="5" d="M50 33Q49 14 37 9"/><path d="M41 32q9 6 18 0"/>'],
    ['sandwich', '#ffefae',
      '<path fill="#fcbb60" d="m8 51 37-32q5-4 10 0l37 32v24q0 6-6 6H14q-6 0-6-6Z"/>' +
      '<path fill="#ffe58d" d="m8 60 84-1-2 12-20-1-12 9-14-9-35 1Z"/>' +
      '<path fill="#fa5a4c" d="M13 55h74v11q-12 5-21-1H13Z"/>' +
      '<path fill="#7fd94a" d="M10 48c-14 6 0 19 11 11q9 9 17 0 11 9 18 0 10 9 18 0c15 11 30-6 15-11Z"/>' +
      '<path fill="#f6b259" d="M6 46q0-5 7-9l32-22q5-4 10 0l32 22q7 4 7 9v4q-1 5-8 5H14q-7 0-8-5Z"/>' +
      '<path fill="#fff1cb" d="M8 43q0-4 5-7l32-22q5-4 10 0l32 22q13 11-1 11H14q-6 0-6-4Z"/>' +
      '<path stroke="#e8ae62" d="m36 36 2-2m10-8h2m8 11h3"/>'],
    ['bunch of grapes', '#ebddff',
      '<path stroke="#685236" stroke-width="5" d="M47 34Q55 15 42 7"/>' + leaf +
      [[50,81],[37,64],[63,64],[48,53],[25,44],[75,44],[38,32],[61,32],[50,47]].map(([x,y],i)=>
      '<g transform="translate('+x+' '+y+')"><circle r="13" fill="'+(i%2?'#8746cd':'#ad76f5')+'"/><path d="m-6-4 3-2" stroke-width="4" stroke="#f2ccff"/></g>').join('')],
    ['cupcake', '#ffe0ec',
      '<path fill="#4ed4f4" d="m18 53 8 34q1 4 7 4h34q6 0 7-4l8-34Z"/>' +
      '<path stroke="#1497c7" stroke-width="4" d="m32 62 4 21m9-21 1 21m10-21-1 21m12-21-3 21"/>' +
      '<path fill="#ff90bf" d="M19 44Q11 34 29 30Q29 19 54 18Q76 16 73 30Q91 34 81 44Q96 49 86 59Q78 65 69 59Q62 68 50 60Q38 68 30 59Q18 66 12 56Q7 47 19 44Z"/>' +
      '<path d="M19 44q21 4 50-3m4-11q-10 4-28 4" stroke="#c23c7d"/>' +
      '<path d="m22 51 3 2m25-2 3 3m19-6 4 3M35 39l4-3" stroke-width="5" stroke="#ffef9d"/>' +
      '<circle fill="#f6384a" cx="50" cy="19" r="10"/><path d="m50 10 7-6"/><path stroke="#fff8e2" d="m45 17 2-2"/>'],
    ['watermelon slice','#cef8d8',
      '<g transform="rotate(-12 50 50)"><path fill="#44bd6e" d="M6 27h88Q94 82 50 82T6 27Z"/>' +
      '<path fill="#ff5966" stroke="#fff4be" stroke-width="5" d="M15 31h70Q84 72 50 72T15 31Z"/>' +
      '<path stroke="#36202a" stroke-width="5" d="m29 41 2 3m18-5v4m19-2-2 3M40 54l1 3m18-3-1 3"/>' +
      '<path d="M7 27h86"/></g>'],
    ['carrot','#ffe2b9',
      '<path fill="#79cf45" d="M59 45Q38 12 54 9Q65 7 64 27Q73 2 84 9Q94 17 74 30Q96 20 96 33Q96 48 59 45Z"/>' +
      '<path fill="#ff8b25" d="M10 81Q31 29 48 27Q70 24 76 50Q79 67 19 90Q3 96 10 81Z"/>' +
      '<path stroke="#ffda6d" stroke-width="6" d="M25 65Q40 35 50 36"/>' +
      '<path stroke="#b2581c" d="m32 40 11 10m17 21-9-11M19 65l8 6"/>'],
    ['cookie','#ffedc4',
      '<circle fill="#d6813d" cx="50" cy="52" r="41"/><circle fill="#f9c271" cx="49" cy="48" r="39"/>' +
      '<path stroke="#fff2b2" stroke-width="5" d="M21 38q5-17 23-20"/>' +
      '<g fill="#6c3a2e" stroke-width="2.5"><path d="M31 33l9-2 5 9-12 5Zm25-11 9 3-1 9-12-2Zm11 24 10-4 3 11-10 2ZM44 60l6-9 9 5-4 9ZM22 55l7-3 4 5-3 7-8-1Zm33 17 12-7 2 9-11 5Z"/></g>'],
    ['juice box','#d6f3ff',
      '<path d="M53 30V13l21-6" stroke-width="9"/><path d="M53 30V13l21-6" stroke-width="4" stroke="#f35c6b"/>' +
      '<path fill="#ffdc45" d="M19 34q0-4 4-4l46-5 12 8v50l-13 7H23q-4 0-4-4Z"/>' +
      '<path fill="#f48d23" d="m68 39 13-6v50l-13 7Z"/>' +
      '<path fill="#fff3c1" d="m19 34 11-9h38l13 8-13 6H19Z"/>' +
      '<path stroke="#fda62e" stroke-width="6" d="M24 82h38"/><circle cx="43" cy="63" r="15" fill="#ff931b"/>' +
      '<path fill="#52b947" d="M44 49q-1-10 13-9-1 11-13 9Z"/><path stroke="#fff4aa" stroke-width="5" d="M34 62q0-5 5-6"/>']
  ];

  const family = ['Peppa','George','Daddy Pig','Mummy Pig'];
  const colours = ['#ffc4ce','#bce6ff','#b5f0e0','#ffdfb1'];

  // Build the visible matching key from the character and snack together.
  function card(person,food){
    const who=family[person], treat=treats[food];
    const together=who && treat;
    const label=together ? who+' with '+(food===0?'an ':'a ')+treat[0] : who || treat[0];
    const figure=who ? '<i class="pig family-figure" data-id="'+person+'" aria-hidden="true"></i>' : '';
    const snack=treat ? '<span class="pp-art">'+picture(treat[2])+'</span>' : '';
    const name=together ? '' : '<span class="pp-name">'+label+'</span>';
    return {label,tint:who ? colours[person] : treat[1],html:
      '<span class="pp-face '+(together?'pp-combo':'pp-single')+'">'+figure+snack+name+
      '<span class="pp-done">'+check+'</span></span>'};
  }
  const portraits=family.map((_,id)=>card(id));
  const levels=[
    portraits,
    [...portraits,card(null,0),card(null,3)],
    // Two unique foods per person. No two people share a food yet.
    treats.map((_,i)=>card(i%4,i)),
    // Now both people and snacks repeat, so both details matter.
    family.flatMap((_,id)=>[card(id,0),card(id,2)]),
    // Ten combinations of four family members and three different treats.
    family.flatMap((_,id)=>[card(id,3),card(id,5),...(id<2 ? [card(id,7)] : [])])
  ];
  const style = document.createElement('style');
  style.textContent = `
    .pp-memory{--pp-u:min(1cqw,1cqh);--pp-gap:clamp(6px,calc(1.6 * var(--pp-u)),17px);
      --pp-head:clamp(42px,9cqh,78px);--pp-cols:4;--pp-rows:4;
      --pp-cw:calc((96cqw - var(--pp-gap)) / var(--pp-cols) - var(--pp-gap));
      --pp-ch:calc((94cqh - var(--pp-head) - var(--pp-gap)) / var(--pp-rows) - var(--pp-gap));
      --pp-w:min(var(--pp-cw),1.48 * var(--pp-ch));--pp-h:min(var(--pp-ch),1.68 * var(--pp-cw));
      --pp-r:clamp(10px,calc(3 * var(--pp-u)),28px);--pp-b:clamp(2px,calc(.52 * var(--pp-u)),5px);
      display:flex;flex-direction:column;align-items:center;justify-content:center;
      gap:calc(1.26 * var(--pp-gap));width:100%;height:100%;isolation:isolate;
      color:#183359;font:400 clamp(17px,calc(4.1 * var(--pp-u)),34px)/1.05 var(--heading,Lilita,sans-serif)}
    .pp-prompt{display:flex;align-items:center;justify-content:center;gap:.6em;
      background:#fffbee;color:#183359;box-shadow:0 .13em #9c542b,0 .24em .24em #57391239;
      padding:.16em .45em .16em .87em;border:.09em solid #b96d2e;border-radius:3em;
      height:var(--pp-head);max-width:98%;text-align:center;line-height:1.15}
    .pp-prompt strong{font-weight:400}
    .pp-prompt:not(:has(.pp-peek)){padding-inline:1.25em}
    .pp-memory .pp-peek{display:flex;align-items:center;gap:.3em;background:linear-gradient(#ffdf4b,#ffc22a);
      border:.1em solid #bb6308;box-shadow:0 .08em #975212,inset 0 .11em #fff0a2;
      padding:.21em .53em;font:inherit;font-size:.87em;color:#583313;position:relative;overflow:hidden;
      min-height:84%;border-radius:3em;flex:none}
    .pp-peek svg{width:1.32em;height:1.32em}
    .pp-peek[aria-pressed=true]{background:#9fe9ff;color:#174569;box-shadow:none;border-color:#2887b3}
    .pp-peek[aria-pressed=true]::after{position:absolute;content:"";bottom:0;left:0;width:100%;height:.2em;background:#1a85d3;transform-origin:left;animation:pp-time 3.2s linear forwards}
    .pp-memory[data-pairs="4"]{--pp-rows:2}
    .pp-memory[data-pairs="6"]{--pp-rows:3}
    .pp-memory[data-pairs="10"]{--pp-cols:5}
    .pp-memory .pp-grid{display:grid;grid-template-columns:repeat(var(--pp-cols),minmax(0,1fr));grid-template-rows:repeat(var(--pp-rows),minmax(0,1fr));gap:var(--pp-gap);
      padding:var(--pp-gap);border-radius:calc(var(--pp-r) + var(--pp-gap));
      width:calc((var(--pp-w) + var(--pp-gap)) * var(--pp-cols) + var(--pp-gap));
      height:calc((var(--pp-h) + var(--pp-gap)) * var(--pp-rows) + var(--pp-gap));
      background-color:#fff9e6;background-image:linear-gradient(#f6455261 50%,transparent 50%),linear-gradient(90deg,#f6455261 50%,transparent 50%);
      background-size:calc(6 * var(--pp-gap)) calc(6 * var(--pp-gap));box-shadow:0 0 0 3px #fffcf7,0 .18em #c83750,0 .4em .6em #4a280f55}
    .pp-grid .pp-card{min-width:0;min-height:0;padding:0;display:block;position:relative;background:none;border:none;
      border-radius:var(--pp-r);perspective:900px;touch-action:manipulation;outline-offset:2px;color:#14345b}
    .pp-memory .pp-card:focus-visible,.pp-memory .pp-peek:focus-visible{outline:4px solid #5132cb;outline-offset:1px;z-index:3}
    .pp-card .pp-cover,.pp-card .pp-face{position:absolute;inset:0;display:grid;place-items:center;
      border-radius:inherit;border:var(--pp-b) solid white;backface-visibility:hidden;
      transition:transform .29s cubic-bezier(.17,.68,.34,1);pointer-events:none}
    .pp-card .pp-cover{container-type:size;transform:rotateY(0deg);
      background:radial-gradient(ellipse at center,#91effd25 25%,#047acd44),linear-gradient(#57dbff,#19a4ee);
      box-shadow:inset 0 0 0 2px #1084cb,0 3px #12627d,0 5px 4px #56273840}
    .pp-card .pp-cover:before{content:"";inset:7%;border:clamp(1px,calc(.26 * var(--pp-u)),3px) dashed #e5fbffa6;border-radius:calc(.61 * var(--pp-r));position:absolute}
    .pp-card .pp-art{position:absolute;width:76%;height:79%;filter:drop-shadow(0 .075em 0 #77341a21)}
    .pp-card .pp-cover .pig{position:absolute;width:76cqmin;background-color:white;border:2.5cqmin solid white;
      transform:translate(-2%,-2%);box-shadow:0 0 0 1cqmin #097fc4,0 2.5cqmin #1266ba55}
    .pp-card .pp-cover .pp-art{width:41cqmin;height:41cqmin;transform:translate(62%,57%);
      border:1.5cqmin solid white;border-radius:50%;background:#ffef99;filter:drop-shadow(0 1.5cqmin 0 #1365a550)}
    .pp-card .pp-art svg{width:100%;height:100%;display:block}
    .pp-number{position:absolute;top:5.5%;left:5.5%;display:grid;place-items:center;
      width:1.48em;height:1.48em;border-radius:50%;background:#fff;color:#154770;
      font-size:clamp(9px,17cqmin,28px);box-shadow:0 .08em #1775b695}
    .pp-card .pp-face{container:ppface/size;transform:rotateY(-180deg);background:#fff;box-shadow:inset 0 0 0 2px #ec9c44,0 3px #b7672b,0 5px 4px #81350c30}
    .pp-card .pp-single{background:linear-gradient(white 78%,var(--pp-tint) 78%)}
    .pp-card .pp-face .family-figure{position:absolute;filter:none;transform:translate(-50%,-50%);width:min(95cqw,71cqh);top:41%;left:50%}
    .pp-card .pp-single .pp-art{top:5%;width:82%;height:72%}
    .pp-card .pp-name{position:absolute;bottom:4%;font-size:min(17cqw,17cqh);white-space:nowrap;text-transform:capitalize;text-shadow:0 .09em white}
    .pp-card .pp-combo .family-figure{top:49%;left:42%;width:min(77cqw,88cqh)}
    .pp-card .pp-combo .pp-art{right:3%;bottom:4%;width:min(53cqw,55cqh);aspect-ratio:1;height:auto;
      background:radial-gradient(white 26%,var(--pp-tint));border:clamp(1px,1.45cqmin,4px) solid #f7b338;border-radius:50%;padding:1.5cqmin;
      filter:drop-shadow(0 1.8cqmin 0 #a463263b)}
    @container ppface (min-aspect-ratio: 5/4) {
      .pp-card .pp-combo .family-figure{left:34%;width:min(60cqw,87cqh)}
      .pp-card .pp-combo .pp-art{width:42cqw;bottom:10%}
    }
    @container ppface (max-aspect-ratio: 4/5) {
      .pp-card .pp-combo .family-figure{top:38%;left:50%;width:min(90cqw,66cqh)}
      .pp-card .pp-combo .pp-art{right:7%;width:min(64cqw,46cqh)}
    }
    .pp-card.is-up .pp-cover{transform:rotateY(180deg)}
    .pp-card.is-up .pp-face{transform:rotateY(0deg)}
    .pp-card.is-found .pp-face{border-color:#dcffb5;box-shadow:inset 0 0 0 2px #6dbc34,0 3px #3f821c,0 5px 4px #406e2329}
    .pp-card .pp-done{position:absolute;right:4%;top:4%;background:#399511;border:2px solid #fff;border-radius:100%;transform:scale(0);transition:transform .24s .12s}
    .pp-card .pp-done svg{display:block;width:clamp(11px,17cqmin,26px)}
    .pp-card.is-found .pp-done{transform:scale(1)}
    .pp-card.is-win{animation:pp-cheer .48s .13s ease}
    .pp-card.is-try{animation:pp-wiggle .38s .28s ease-in-out}
    @keyframes pp-cheer{40%{transform:scale(1.05) translateY(-7%)}70%{transform:scale(.97)}}
    @keyframes pp-wiggle{25%{transform:rotate(-3deg)}65%{transform:rotate(3deg)}}
    @keyframes pp-time{to{transform:scaleX(0)}}
    @container (max-aspect-ratio: 1/1) {
      .pp-memory[data-pairs="4"]{--pp-cols:2;--pp-rows:4}
      .pp-memory[data-pairs="6"]{--pp-cols:3;--pp-rows:4}
      .pp-memory[data-pairs="10"]{--pp-cols:4;--pp-rows:5}
    }
    @container (min-aspect-ratio: 41/20) {
      .pp-memory[data-pairs="6"]{--pp-cols:6;--pp-rows:2}
      .pp-memory[data-pairs="8"]{--pp-cols:8;--pp-rows:2}
      .pp-memory[data-pairs="10"]{--pp-cols:10;--pp-rows:2}
    }
    @container (max-width:390px){.pp-memory .pp-prompt{font-size:.94em;padding-inline:.67em .31em}}
    @media(prefers-reduced-motion:reduce){
      .pp-card,.pp-card .pp-face,.pp-card .pp-cover,.pp-card .pp-done,.pp-peek::after{animation:none!important;transition:none!important}
    }
  `;
  document.head.append(style);

  function newBoard(stage,faces){
    const deck = faces.flatMap((_,i)=>[i,i]);
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    return {stage,deck,found:[]};
  }

  modes.pairs = function pairs(ctx) {
    const stage = ctx.stage || 1;
    const faces = levels[stage-1];
    if(ctx.data.pairs?.stage!==stage)ctx.data.pairs=newBoard(stage,faces);
    const state=ctx.data.pairs;
    const little = ctx.player.level==='little';
    const game = document.createElement('section');
    game.className = 'pp-memory';
    game.dataset.pairs = faces.length;
    const prompt=stage===1?'Match the family!':stage===2?'Find a matching pair!':'Match the person and snack!';
    game.innerHTML =
      '<div class="pp-prompt"><strong aria-live="polite">'+prompt+'</strong>' +
      (little ? '<button type="button" class="pp-peek" aria-pressed="false">'+eye+'<span>Peek</span></button>' : '') +
      '</div><div class="pp-grid" role="group" aria-label="Picnic cards">' +
      state.deck.map((kind,i)=>
        '<button type="button" class="pp-card" data-pair="'+kind+'" style="--pp-tint:'+faces[kind].tint+'">' +
          '<span class="pp-cover"><i class="pig" data-id="0" aria-hidden="true"></i>'+
          '<span class="pp-art">'+basket+'</span><span class="pp-number">'+(i+1)+'</span></span>' +
          faces[kind].html+'</button>'
      ).join('') + '</div>';
    ctx.root.append(game);
    const cards = Array.from(game.querySelectorAll('.pp-card'));
    const peek = game.querySelector('.pp-peek');
    const status = game.querySelector('strong');
    let first = -1;
    let busy = false, peeking = false, closed = false;
    let timer;
    function reveal(i, show, solved=false){
      const btn=cards[i];
      btn.classList.toggle('is-up',show);
      btn.classList.toggle('is-found',solved);
      btn.disabled=solved;
      btn.setAttribute('aria-label','Card '+(i+1)+(show?', '+faces[state.deck[i]].label:'')+(solved?', matched':''));
      btn.setAttribute('aria-pressed',String(show));
    }
    cards.forEach((btn,i)=>{
      const found=state.found.includes(state.deck[i]);
      reveal(i,found,found);
      btn.addEventListener('click',()=>flip(i));
    });
    function setPeek(on){
      clearTimeout(timer);
      peeking=on;
      peek.setAttribute('aria-pressed',String(on));
      peek.querySelector('span').textContent=on?'Hide':'Peek';
      status.textContent=on?'Remember the cards!':first<0?prompt:'Find its twin!';
      cards.forEach((btn,i)=>{
        if (!btn.disabled && i!==first)reveal(i,on);
      });
      if(on)timer=setTimeout(()=>setPeek(false),3200);
    }
    if(peek)peek.addEventListener('click',()=>{
      if(closed || busy)return;
      ctx.sound('pop');
      setPeek(!peeking);
    });
    function flip(i){
      if(closed || busy || peeking || cards[i].disabled || first===i)return;
      reveal(i,true);
      ctx.sound('pop');
      if(first<0){
        first=i;
        status.textContent='Find its twin!';
        return;
      }
      busy=true;
      if(peek)peek.disabled=true;
      const kind=state.deck[i];
      if(kind===state.deck[first]){
        const message='You found a pair!';
        status.textContent=message;
        for(const j of [first,i]){
          reveal(j,true,true);
          cards[j].classList.add('is-win');
        }
        ctx.sound('correct');
        timer=setTimeout(()=>{
          if(closed)return;
          state.found.push(kind);
          ctx.done({stars:1,message});
        },780);
      }else{
        status.textContent='Try again!';
        cards[first].classList.add('is-try');
        cards[i].classList.add('is-try');
        ctx.sound('retry');
        timer=setTimeout(()=>{
          for(const j of [first,i]){
            reveal(j,false);
            cards[j].classList.remove('is-try');
          }
          first=-1;
          busy=false;
          if(peek)peek.disabled=false;
          status.textContent=prompt;
        },little?1600:1180);
      }
    }
    return ()=>{
      closed=true;
      clearTimeout(timer);
      game.remove();
    };
  };
})();
