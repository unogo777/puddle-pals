// Pond Paths. Follow the stream from the duck and turn tiles to join the water.
(() => {
  'use strict';
  const modes = window.PicnicModes = window.PicnicModes || {};
  const random = n => Math.floor(Math.random() * n);
  const mod4 = n => (n % 4 + 4) % 4;
  const dx = [0,1,0,-1], dy = [-1,0,1,0];
  function shuffle(list) {
    for (let i=list.length-1; i>0; i--) {
      const j = random(i+1);
      [list[i],list[j]] = [list[j],list[i]];
    }
    return list;
  }
  function adjacent(n,i,d) {
    const x = i%n + dx[d], y = Math.floor(i/n) + dy[d];
    return x<0 || x>=n || y<0 || y>=n ? -1 : n*y+x;
  }
  function direction(n,from,to) {
    return [0,1,2,3].find(d => adjacent(n,from,d)===to);
  }
  // Enumerate small simple routes, then pick one before scrambling its tiles.
  // No rejection sampling, even when the random source is deterministic.
  const tracks = {};
  function routes(n) {
    if (tracks[n]) return tracks[n];
    const little=n===3, options=[];
    function extend(path,previous,bends) {
      const i=path[path.length-1];
      if (i%n===n-1) {
        if (path.length >= (little?4:7) && bends >= (little?2:4) &&
            Math.floor(i/n)!==Math.floor(path[0]/n)) options.push(path);
        return;
      }
      if (path.length >= (little?5:10)) return;
      for (let d=0; d<4; d++) {
        const next=adjacent(n,i,d);
        if (next!==-1 && !path.includes(next)) extend(path.concat(next),d,bends+Number(previous!==d));
      }
    }
    for(let row=0; row<n; row++) extend([row*n],1,0);
    return tracks[n]=options;
  }
  function openings(tile) {
    const r=tile.angle;
    return tile.straight ? [mod4(r+1),mod4(r+3)] : [mod4(r),mod4(r+1)];
  }
  // Trace the player's actual route, so a valid shortcut also wins.
  function trace({route,tiles,n}) {
    let i=route[0], enter=3;
    const visited=[];
    while (tiles[i] && !visited.includes(i)) {
      const sides=openings(tiles[i]);
      if (!sides.includes(enter)) break;
      visited.push(i);
      const exit=sides.find(d=>d!==enter);
      if (i===route[route.length-1] && exit===1) return {visited,won:true};
      enter=mod4(exit+2);
      i=adjacent(n,i,exit);
    }
    return {visited,won:false};
  }
  function puzzle(n,history) {
    const pool=routes(n), last=history['pond'+n];
    let index=random(pool.length);
    if (index===last) index=(index+1+random(pool.length-1))%pool.length;
    history['pond'+n]=index;
    const route=pool[index], tiles=Array(n*n).fill(null);
    const wrong=shuffle(route.slice(1,-1)).slice(0,n===3?2:Math.min(6,route.length-2));
    route.forEach((i,k)=>{
      const a=k===0 ? 3 : direction(n,i,route[k-1]);
      const b=k===route.length-1 ? 1 : direction(n,i,route[k+1]);
      const straight=Math.abs(a-b)===2;
      const solution=straight ? (a+1)%2 : mod4(a+1)===b ? a : b;
      const turns=wrong.includes(i) ? (n===3 || straight ? 1 : random(3)+1) : 0;
      tiles[i]={straight,solution,angle:solution-turns};
    });
    if(n===4) {
      const free=shuffle(tiles.flatMap((t,i)=>t?[]:[i]));
      for(const i of free.slice(0,2)) tiles[i]={straight:!!random(2),angle:random(4)};
    }
    const board={route,tiles,n};
    // Some random bends can make a shortcut before the first move.
    if (trace(board).won) {
      const start=tiles[route[0]];
      while (openings(start).includes(3)) start.angle++;
    }
    return board;
  }

  const svg=(body,cls='')=>'<svg aria-hidden="true" class="'+cls+'" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
  const duck=svg(`
    <ellipse cx="50" cy="84" rx="43" ry="6" fill="#167bb3" opacity=".38"/>
    <path d="M11 50Q19 58 35 53C57 43 84 44 83 63Q82 84 51 85C27 85 9 76 11 50Z" fill="#ffcb21" stroke="#a9680a" stroke-width="3"/>
    <path d="M22 60Q48 46 55 64Q44 83 22 60Z" fill="#ffed73" stroke="#eba31b" stroke-width="2"/>
    <circle cx="62" cy="39" r="24" fill="#ffe24b" stroke="#ac680b" stroke-width="3"/>
    <path d="M43 51Q55 66 70 58L64 74L38 61Z" fill="#ffdb31"/>
    <path d="M50 26Q55 20 62 21" stroke="#fff8c3" stroke-width="4" stroke-linecap="round" fill="none"/>
    <circle cx="70" cy="34" r="5" fill="#192849"/><circle cx="71" cy="32" r="1.8" fill="white"/>
    <ellipse cx="58" cy="46" rx="6" ry="3.5" fill="#ff9e53"/>
    <path d="M81 41Q91 46 97 41Q96 55 81 51Z" fill="#ff852b" stroke="#ba5915" stroke-width="2.5"/>
  `,'pond-duck-art');
  const hamper=svg(`
    <ellipse cx="51" cy="82" rx="44" ry="8" fill="#478b41" opacity=".45"/>
    <path d="M1 78L30 54L99 63L79 91Z" fill="#ff5166" stroke="#fff6d2" stroke-width="3"/>
    <path d="M24 47Q19 6 50 10Q75 9 73 47" fill="none" stroke="#945028" stroke-width="8"/>
    <path d="M24 47Q19 6 50 10Q75 9 73 47" fill="none" stroke="#ffbb64" stroke-width="4"/>
    <rect x="71" y="13" width="16" height="45" rx="8" fill="#ffc75d" stroke="#ac5725" stroke-width="3" transform="rotate(26 79 30)"/>
    <path d="M76 18L85 22M72 26L81 30" stroke="#c8852f" stroke-width="3"/>
    <circle cx="38" cy="37" r="11" fill="#ef3150" stroke="#a22941" stroke-width="2"/>
    <path d="M39 28Q39 15 51 20Q48 28 39 28Z" fill="#3f903b"/>
    <path d="M11 42H89L82 77Q50 85 18 77Z" fill="#ffc071" stroke="#8f4622" stroke-width="3"/>
    <path d="M19 61H81M20 70H79M29 55L31 76M46 55L47 78M63 55L61 78M75 55L73 76" fill="none" stroke="#cc7c35" stroke-width="3"/>
    <rect x="10" y="40" width="80" height="13" rx="5" fill="#e79d51" stroke="#8f4622" stroke-width="3"/>
    <path d="M45 39H79L64 64Z" fill="#fff5d7" stroke="#f04651" stroke-width="2"/><path d="M57 43L67 55M68 43L58 53" stroke="#ff8b8e" stroke-width="5"/>
  `,'pond-basket');
  const arrow=svg('<path d="M69 71A29 29 0 1 1 78 45M90 25L78 48L56 33" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>','pond-spin');
  const bulb=svg('<path d="M39 68C40 57 21 55 21 34A29 29 0 1 1 79 34C79 54 60 57 61 68Z" fill="#fff08b" stroke="#874817" stroke-width="7"/><path d="M38 78H62M44 90H56" stroke="#874817" stroke-linecap="round" stroke-width="7"/><path d="M34 35Q35 22 46 20" stroke="white" stroke-linecap="round" stroke-width="8" fill="none"/>');
  const daisy='<g><path d="M51 85Q45 57 51 36" stroke="#357e34" stroke-width="5" fill="none"/><path d="M49 75Q33 74 26 60Q41 54 49 75M50 71Q56 52 74 57Q70 72 50 71" fill="#469632"/>'+[0,60,120,180,240,300].map(d=>'<ellipse cx="50" cy="25" rx="9" ry="14" fill="#fffdf2" transform="rotate('+d+' 50 38)"/>').join('')+'<circle cx="50" cy="38" r="10" fill="#ffbd23"/></g>';
  const grass='<path d="M34 65Q31 54 26 49M48 65L47 43M61 65L68 47" stroke="#60ae3c" stroke-width="7" stroke-linecap="round"/>';
  const garden=[
    daisy,
    grass+'<g transform="translate(17 15) rotate(-25 31 31)"><ellipse cx="32" cy="33" rx="22" ry="15" fill="#223656"/><circle cx="13" cy="33" r="10" fill="#223656"/><ellipse cx="34" cy="32" rx="19" ry="16" fill="#f75242"/><path d="M15 32H53" stroke="#223656" stroke-width="2.8"/>'+[28,42].flatMap(x=>[25,39].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="3.6" fill="#223656"/>')).join('')+'</g>',
    '<g transform="translate(5 25) scale(.6)">'+daisy+'</g><g transform="translate(34 4) scale(.56)">'+daisy+'</g>',
    grass+'<path d="M47 42C21 14 13 48 47 48C73 13 74 38 47 43" fill="#ff87aa"/><path d="M43 38L50 52" stroke="#843254" stroke-width="4" stroke-linecap="round"/>'
  ];
  function stream(straight) {
    const path=straight?'M-2 50H102':'M50 -2A52 52 0 0 0 102 50';
    return svg('<g fill="none" stroke-linecap="butt">'+
      [['#65a646',54],['#fff1af',49],['var(--edge)',43],['var(--river)',37]].map(([color,width])=>'<path d="'+path+'" stroke="'+color+'" stroke-width="'+width+'"/>').join('')+
      '<path d="'+path+'" stroke="#fff" opacity=".55" stroke-width="4" stroke-dasharray="10 22" class="pond-current"/></g>','pond-river');
  }

  const css=`
  .pond-game{--u:min(18.8cqw,24cqh);--n:3;--w:5;--spin:0deg;--back:0deg;--ink:#16385c;display:grid;place-content:center;justify-items:center;align-items:center;grid-template-columns:auto auto;gap:min(3.7cqh,3cqw) min(2cqw,18px);width:100%;height:100%;font:400 clamp(16px,min(3.45cqw,4.6cqh),33px)/1.1 var(--heading, sans-serif);color:var(--ink);user-select:none;text-align:center}
  .pond-game.pond-big{--u:min(15.9cqw,18.5cqh);--n:4;--w:6}
  .pond-game svg{display:block;flex:none;pointer-events:none}
  .pond-ask,.pond-game .pond-hint{display:flex;justify-content:center;align-items:center;gap:.3em;padding:.41em .74em;border-radius:2em;border:2px solid #ae6228;box-shadow:0 3px 0 #9a562b,0 5px 8px #1c482626,inset 0 3px #fff9;min-height:44px;font:inherit}
  .pond-ask{background:#fffbea}
  .pond-ask svg{color:#208ac5;width:1.3em}
  .pond-game .pond-hint{background:linear-gradient(#ffeb6e,#ffbd37);color:#693816;justify-self:start;cursor:pointer;touch-action:manipulation}
  .pond-game .pond-hint svg{width:1.13em}
  .pond-area{position:relative;grid-column:1/-1;width:calc(var(--u)*var(--w));height:calc(var(--u)*var(--n))}
  .pond-board{position:absolute;left:50%;top:50%;width:calc(var(--u)*var(--w));height:calc(var(--u)*var(--n));font-size:var(--u);transform:translate(-50%,-50%) rotate(var(--spin));isolation:isolate}
  .pond-bank{position:absolute;inset:0 1em;display:grid;grid-template-columns:repeat(var(--n),1fr);grid-auto-rows:1fr;background:#579f42;border-radius:.13em;box-shadow:0 0 0 .065em #fff0b4,0 0 0 .094em #ac622d,0 .05em 0 .09em #884e27,0 .11em .11em .05em #2953274d}
  .pond-game .pond-tile,.pond-garden{position:relative;min-width:0;min-height:0;width:100%;height:100%;background:#bce878;border:1px solid #76b850;border-radius:.113em;font:inherit;overflow:hidden;display:block;padding:0;box-shadow:inset 0 .035em #fdff9c99,inset 0 -.035em #7bc45299}
  .pond-game .pond-tile{--river:#89ddfb;--edge:#318cb9;touch-action:manipulation;background:#cafa81;cursor:pointer}
  .pond-game .pond-tile.pond-lit{--river:#17b8fb;--edge:#0b77b8}
  .pond-game .pond-tile:not(:disabled):hover,.pond-game .pond-tile:not(:disabled):active{transform:none}
  .pond-game .pond-tile:focus-visible{outline:.045em solid #7e2fcb;outline-offset:-.045em;z-index:1}
  .pond-game .pond-tile.pond-clue{box-shadow:inset 0 0 0 .06em #ffb60e}
  .pond-river{width:100%;height:100%;transition:transform .28s cubic-bezier(.2,.84,.31,1.12)}
  .pond-garden{background:linear-gradient(#a9de65,#94d354);box-shadow:none;border-color:#87cd50}
  .pond-garden svg{width:88%;height:88%;margin:6%;transform:rotate(var(--back))}
  .pond-tile .pond-spin{position:absolute;bottom:3%;right:3%;width:22%;padding:1.8%;background:#fffefa;color:#19649b;border-radius:50%;box-shadow:0 .008em .019em #22559175}
  .pond-lit .pond-current{animation:pond-ripples 1.3s linear infinite}
  .pond-lit.pond-reverse .pond-current{animation-direction:reverse}
  @keyframes pond-ripples{to{stroke-dashoffset:-32}}
  .pond-start,.pond-goal,.pond-duck{position:absolute;height:1em;width:1em;display:grid;place-items:center;pointer-events:none}
  .pond-start{left:0;z-index:-1}
  .pond-start:before{content:"";position:absolute;left:0;width:112%;top:22%;height:65%;border:.035em solid #137ab6;background:#18bbfc;border-radius:68% 0 0 65%;box-shadow:0 0 0 .032em #fffbc8}
  .pond-goal{right:0;z-index:-1}
  .pond-goal:before{position:absolute;content:"";height:46%;background:#5fcbf4;left:-.2em;width:1em;border-radius:0 50% 50% 0;border:solid #fff5af;border-width:.025em 0}
  .pond-basket,.pond-duck-art{width:100%;position:relative;transform:rotate(var(--back));filter:drop-shadow(0 2px 1px #61472936)}
  .pond-duck{left:0;z-index:3}
  .pond-duck-art{animation:pond-wobble 1.7s ease-in-out infinite}
  @keyframes pond-wobble{50%{translate:0 -4%}}
  .pond-game[data-solved=true] .pond-spin,.pond-game[data-solved=true] .pond-hint{visibility:hidden}
  .pond-game[data-solved=true] .pond-basket{animation:pond-unpack .65s ease-in-out infinite alternate}
  @keyframes pond-unpack{to{scale:1.11}}
  @container (max-aspect-ratio: 4/5){
    .pond-game{--u:min(28.6cqw,13.8cqh);--spin:90deg;--back:-90deg;grid-template-columns:auto;gap:min(2.6cqh,5cqw);font-size:clamp(15px,4.6cqw,28px)}
    .pond-game.pond-big{--u:min(22.2cqw,11.6cqh)}
    .pond-area{width:calc(var(--n)*var(--u));height:calc(var(--w)*var(--u))}
    .pond-game .pond-hint{order:3;justify-self:center;padding-inline:1.15em}
    .pond-ask{max-width:94cqw}
    .pond-game .pond-hint,.pond-ask{min-height:clamp(38px,8cqh,62px)}
  }
  @container (min-aspect-ratio: 19/10){
    .pond-game{--u:min(13.2cqw,28.6cqh);font-size:clamp(15px,min(3cqw,6.8cqh),30px);grid-template-columns:25cqw auto;grid-template-rows:auto auto;column-gap:3cqw}
    .pond-game.pond-big{--u:min(11cqw,21.5cqh)}
    .pond-area{grid-column:2;grid-row:1/3}
    .pond-ask{align-self:end;flex-direction:column;padding:.75em;border-radius:.97em}
    .pond-game .pond-hint{align-self:start;justify-self:center}
  }
  @media(prefers-reduced-motion:reduce){.pond-game *{transition:none!important;animation:none!important}}
  `;

  modes.pond=function(ctx) {
    const root=ctx.root, n=ctx.player.level==='big'?4:3;
    const {route,tiles}=puzzle(n,ctx.data);
    const start=route[0], goal=route[route.length-1];
    const row=i=>Math.floor(i/n);
    let disposed=false, solved=false, timer, swim;
    const decoration=random(garden.length);
    let gardenIndex=decoration;
    const squares=tiles.map((t,i)=>t ?
      '<button type="button" class="pond-tile" data-cell="'+i+'">'+stream(t.straight)+arrow+'</button>' :
      '<div class="pond-garden">'+svg(garden[gardenIndex++%garden.length])+'</div>').join('');
    root.innerHTML='<style>'+css+'</style><div class="pond-game '+(n===4?'pond-big':'')+'" data-solved="false">'+
      '<div class="pond-ask">'+arrow+'Turn the tiles to join the stream!</div>'+
      '<button type="button" class="pond-hint" aria-label="Hint, fix one tile">'+bulb+'Hint</button>'+
      '<div class="pond-area"><div class="pond-board">'+
      '<div class="pond-start" style="top:'+row(start)+'em"></div>'+
      '<div class="pond-goal" style="top:'+row(goal)+'em">'+hamper+'</div>'+
      '<div class="pond-bank" role="group" aria-label="Join the duck to the picnic by turning water tiles">'+squares+'</div>'+
      '<div class="pond-duck" style="top:'+row(start)+'em">'+duck+'</div></div></div></div>';
    const game=root.querySelector('.pond-game'), bank=game.querySelector('.pond-bank');
    const buttons=[...bank.querySelectorAll('.pond-tile')];
    const hint=game.querySelector('.pond-hint');
    const orient=()=>{
      const vertical=getComputedStyle(game).getPropertyValue('--spin').trim()==='90deg';
      buttons.forEach(btn=>{
        const i=Number(btn.dataset.cell), dirs=openings(tiles[i]);
        const endpoints=dirs.map(d=>['top','right','bottom','left'][mod4(d+Number(vertical))]);
        const x=vertical?n-row(i):i%n+1, y=vertical?i%n+1:row(i)+1;
        btn.setAttribute('aria-label','Row '+y+', column '+x+'. Water from '+endpoints.join(' to ')+'. Turn clockwise.');
      });
    };
    const resize=new ResizeObserver(orient);
    resize.observe(root);
    function complete(visited) {
      solved=true;
      game.dataset.solved='true';
      hint.disabled=true;
      buttons.forEach(btn=>btn.disabled=true);
      const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const duration=reduce?220:Math.min(1820,240*(visited.length+1));
      const bird=game.querySelector('.pond-duck');
      if(!reduce && bird.animate){
        const frames=[{left:'0em',top:row(start)+'em'}];
        for (const i of visited) {
          const sides=openings(tiles[i]);
          const x=i%n+1+.15*(dx[sides[0]]+dx[sides[1]]);
          const y=row(i)+.15*(dy[sides[0]]+dy[sides[1]]);
          frames.push({left:x+'em',top:y+'em'});
        }
        frames.push({left:(n+.66)+'em',top:row(goal)+'em'});
        swim=bird.animate(frames,{duration,easing:'ease-in-out',fill:'forwards'});
      }
      ctx.sound('splash');
      timer=setTimeout(()=>{
        if(!disposed) ctx.done({stars:1,message:'The duck made it to the picnic!'});
      },duration+145);
    }
    function draw(clue=-1){
      const {visited,won}=trace({route,tiles,n});
      buttons.forEach(btn=>{
        const i=Number(btn.dataset.cell);
        btn.querySelector('.pond-river').style.transform='rotate('+(tiles[i].angle*90)+'deg)';
        const step=visited.indexOf(i);
        const entry=step>0 ? direction(n,i,visited[step-1]) : 3;
        const origin=mod4(tiles[i].angle+(tiles[i].straight?3:0));
        btn.classList.toggle('pond-lit',step!==-1);
        btn.classList.toggle('pond-reverse',step!==-1 && entry!==origin);
        btn.classList.toggle('pond-clue',i===clue);
      });
      orient();
      if(won && !solved) complete(visited);
    }
    bank.onclick=event=>{
      const cell=event.target.closest('.pond-tile');
      if(disposed || solved || !cell) return;
      tiles[+cell.dataset.cell].angle++;
      ctx.sound('tap');
      draw();
    };
    hint.onclick=()=>{
      if(disposed || solved) return;
      const cell=route.find(i=>{
        const t=tiles[i];
        return (t.angle-t.solution)%(t.straight?2:4)!==0;
      });
      if(cell===undefined) return;
      const tile=tiles[cell];
      tile.angle+=mod4(tile.solution-tile.angle)%(tile.straight?2:4);
      ctx.sound('pop');
      draw(cell);
    };
    draw();
    return ()=>{
      disposed=true;
      clearTimeout(timer);
      swim?.cancel();
      resize.disconnect();
      bank.onclick=hint.onclick=null;
    };
  };
})();
