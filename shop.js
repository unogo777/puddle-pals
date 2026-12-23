// Shop by picture or make an exact total. There may be many valid baskets.
(() => {
 'use strict';
 const svg = body=>'<svg viewBox="0 0 100 100" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" stroke-width="4">'+body+'</svg>';
 const snacks=[
  ['apple',svg('<path fill="#f5444a" stroke="#ac2d40" d="M51 29C16 9 1 45 18 75Q33 99 50 88Q71 100 86 72C101 27 78 13 51 29Z"/><path d="M52 31Q47 13 52 8" stroke="#613718" fill="none"/><path d="M52 21Q59 2 81 9Q75 26 52 21" fill="#7ace36" stroke="#38812f"/><path d="M23 55Q18 42 32 35" fill="none" stroke="#ffb4aa" stroke-width="7"/><path d="M72 72q4-3 6-11" fill="none" stroke="#d52542"/>')],
  ['sandwich',svg('<path d="M8 60 53 21 94 41 91 71 51 91 8 77Z" fill="#e28c36" stroke="#9a4c22"/><path d="M8 60 52 70 91 54 94 64 52 82 8 70Z" stroke="#b94538" fill="#ff6f53"/><path d="M8 52 49 59 91 44Q103 58 80 58Q76 69 63 66Q48 83 37 68Q20 74 18 63Q2 69 8 52Z" fill="#7ed128" stroke="#529328"/><path d="M8 44Q5 38 14 36L45 15Q53 9 61 15L89 30Q97 32 92 45L54 65 9 53Z" fill="#ffc167" stroke="#b9651d"/><path d="M11 43 51 54 91 34Q53 9 50 14L13 37Z" fill="#fff2c3"/><path d="m38 34 4-2m9-6 5 1m0 12 6-2" stroke="#e89c34"/>')],
  ['juice',svg('<path d="M50 40 65 8 84 10" fill="none" stroke="#e64e67" stroke-width="7"/><path d="M20 29 36 18 79 26 79 81 65 93 20 85Z" fill="#ffae18" stroke="#ad5517"/><path d="M21 29 64 35 77 26 36 19Z" fill="#ffef96"/><path d="M65 36 77 28 77 80 65 91Z" fill="#f28e1e"/><path d="M21 41 63 48V76L21 69Z" fill="#fff5bd"/><path d="M20 30 64 36 78 27M64 36V91" fill="none" stroke="#b05f1e"/><circle cx="42" cy="60" r="12" fill="#ffb01c" stroke="#ef7c0c"/><path d="M43 48Q41 38 54 41Q52 50 43 48" fill="#47b755" stroke="#248849"/>')],
  ['blueberries',svg('<path d="M53 43Q44 12 13 17Q13 36 53 43M54 39Q73 36 79 7Q52 7 54 39" fill="#8cce45" stroke="#398333"/>'+[[54,45],[30,65],[68,70]].map(([x,y])=>'<g transform="translate('+x+' '+y+')"><circle r="22" fill="#6b8dff" stroke="#35498f"/><path d="M-10-5 -3-9 0-16 4-10 11-7 5-4 3 1-2-3-9 0Z" fill="#2f477f"/><path d="M-14 4Q-13 10-9 11" fill="none" stroke="#99d2ff"/></g>').join(''))],
  ['cupcake',svg('<path d="M13 51 24 88Q48 98 76 88L87 50Z" fill="#fb73a2" stroke="#af3263"/><path fill="none" d="m29 60 6 24m16-25v27m20-27-6 25" stroke="#ffe0d9" stroke-width="6"/><path d="M15 59Q-1 51 19 38Q14 25 39 23Q38 11 57 11Q53 22 72 24Q90 26 84 39Q102 51 86 59Q76 68 66 57Q54 70 40 58Q27 69 15 59Z" fill="#fff0db" stroke="#af5239"/><path d="m29 42 4-3m16 9 3-4m12-9 4 3" fill="none" stroke="#ed497a"/><circle cx="46" cy="16" r="10" fill="#f74461" stroke="#b8333c"/>')],
  ['carrot',svg('<path d="M65 40Q45-1 65 8L73 25Q84 0 91 10L81 30Q105 28 93 40L70 46Z" fill="#83d82d" stroke="#348030"/><path d="M11 91Q4 89 10 78L41 27Q49 15 68 32Q85 48 75 57Z" fill="#ff9237" stroke="#c55317"/><path d="m38 37 9 9m7 23-8-7M22 63l7 5" stroke="#ce5c14" fill="none"/><path d="m51 31 6 3" stroke="#ffe38c" stroke-width="6"/>')]
 ];
 const coin=svg('<circle cx="50" cy="50" r="46" stroke="#ad630b" fill="#ffce25" stroke-width="7"/><circle cx="50" cy="50" r="34" stroke="#ffef8b" fill="none" stroke-width="6"/><path fill="#b96611" d="m50 21 9 18 20 2-14 15 3 20-18-10-18 10 3-20-14-15 20-2Z"/>');
 const money=n=>'<span class="sh-cash" aria-label="'+n+' coins">'+coin+n+'</span>';
 function shuffle(list){
   const out=list.slice();
   for(let i=out.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
   return out;
 }
 const indices=[0,1,2,3];
 window.PicnicModes=window.PicnicModes||{};
 window.PicnicModes.shop=ctx=>{
   const little=ctx.player.level==='little';
   const stage=ctx.stage||1;
   const foods=shuffle(snacks).slice(0,4);
   const costs=little?shuffle(stage<3?[1,1,1,1]:stage===3?[1,1,2,2]:[1,2,2,3]):
     shuffle(Array.from({length:stage===1?4:stage===2?6:stage===3?8:stage===4?10:12},(_,i)=>i+1)).slice(0,4);
   const size=[2,3,3,4,5][stage-1];
   const picks=shuffle(indices);
   const order=picks.slice(0,stage===3?3:2);
   if(stage===2)order.push(picks[0]);
   while(order.length<size)order.push(Math.floor(Math.random()*4));
   const favourites=stage===4?[picks[0]]:stage===5?picks.slice(0,2):[];
   const customer=stage===5?ctx.turn%4:stage-1;
   const names=['Peppa','George','Daddy Pig','Mummy Pig'];
   const title=stage===5?'Family feast':names[customer]+'’s order';
   const figure=id=>'<i class="pig family-figure" data-id="'+id+'" aria-hidden="true"></i>';
   const price=items=>items.reduce((sum,i)=>sum+costs[i],0);
   const target=price(order);
   let basket=[],timer,solved=false;
   const root=ctx.root;
   const request=['Pick 2 snacks','Pick 3 with a pair','Pick 3 different snacks','Pick 4 including','Pick 5 including'][stage-1];
   const special=favourites.map(i=>'<span class="sh-wish" role="img" aria-label="'+foods[i][0]+'">'+foods[i][1]+'</span>').join('');
   root.innerHTML='<div class="sh-board '+(little?'sh-little':'sh-big')+'">'+
    '<div class="sh-title"><div class="sh-host">'+figure(customer)+'</div><div class="sh-order"><h3>'+title+'</h3>'+
      (little?'<div class="sh-list"></div>':'<div class="sh-wants">'+request+special+'</div>')+'</div><button class="sh-hint">Hint</button></div>'+
    (little?'':'<div class="sh-sum"><div>Spend '+money(target)+'</div><div class="sh-list"></div></div>')+
    '<div class="sh-stall"><div class="sh-sign"><i class="pig" data-id="3" aria-hidden="true"></i>Mummy’s Shop</div>'+foods.map(([name,art],i)=>
      '<button class="sh-food" data-price="'+costs[i]+'" aria-label="Pack '+name+', '+costs[i]+(costs[i]===1?' coin':' coins')+'">'+art+money(costs[i])+'</button>'
    ).join('')+'</div><div class="sh-total"></div><div class="sh-bag" aria-label="Basket"></div>'+
    '<div class="sh-tip" aria-live="polite"></div></div>';
   const el=selector=>root.querySelector(selector);
   const tiles=[...root.querySelectorAll('.sh-food')];
   const bag=el('.sh-bag'),tip=el('.sh-tip'),hint=el('.sh-hint');
   function missing(){
     const still=order.slice();
     for(const item of basket){
       const at=still.indexOf(item);
       if(at>=0)still.splice(at,1);
     }
     return still;
   }
   // A hint must respect the customer's request as well as the price.
   function enough(items){
     const types=new Set(items).size;
     const n=size-items.length,coins=target-price(items);
     if(stage===2&&(types>2||types+n<2))return false;
     if(stage===3&&types!==items.length)return false;
     if(favourites.filter(i=>!items.includes(i)).length>n)return false;
     if(!n)return coins===0;
     if(coins<n*Math.min(...costs)||coins>n*Math.max(...costs))return false;
     return indices.some(i=>enough([...items,i]));
   }
   const fits=i=>basket.length<size&&(little?missing().includes(i):enough([...basket,i]));
   function clear(){root.querySelectorAll('.sh-lit').forEach(b=>b.classList.remove('sh-lit'))}
   function pack(i){
     if(solved)return;
     clear();
     if(little&&!fits(i)){
       tip.textContent='Look for a snack without a tick.';
       ctx.sound('retry');ctx.say('Try again!');
       return;
     }
     if(basket.length===size||costs[i]>target-price(basket)){
       ctx.sound('retry');
       tip.textContent=basket.length===size?'Basket full! Tap a snack to take it out.':'Too expensive! Try a smaller price.';
       return;
     }
     basket.push(i);
     ctx.sound('pop');
     render();
   }
   function render(){
     clear();
     const left=target-price(basket), need=size-basket.length;
     if(little){
       const packed=basket.slice();
       el('.sh-list').innerHTML=order.map(i=>{
         const k=packed.indexOf(i);
         if(k!==-1)packed.splice(k,1);
         return '<span aria-label="'+foods[i][0]+(k===-1?' needed':' packed')+'">'+foods[i][1]+(k===-1?'':'<b>✓</b>')+'</span>';
       }).join('');
     }else{
       el('.sh-list').textContent=basket.length?basket.map(i=>costs[i]).join(' + ')+' = '+price(basket):'Choose '+size+' snacks';
       root.querySelectorAll('.sh-wish').forEach((item,i)=>item.classList.toggle('met',basket.includes(favourites[i])));
     }
     el('.sh-total').innerHTML=money(left)+' left <span>·</span> '+basket.length+' / '+size+' packed';
     bag.innerHTML=Array.from({length:size},(_,k)=>k<basket.length?
       '<button class="sh-packed" data-cost="'+costs[basket[k]]+'" aria-label="Take out '+foods[basket[k]][0]+'">'+foods[basket[k]][1]+
       (little?'':'<small>'+costs[basket[k]]+'</small>')+'</button>':'<span class="sh-empty">+</span>').join('');
     [...bag.querySelectorAll('button')].forEach((b,k)=>b.onclick=()=>{
       if(solved)return;
       basket.splice(k,1);ctx.sound('step');render();
       (bag.children[k]?.matches('button')?bag.children[k]:tiles[0]).focus({preventScroll:true});
     });
     if(!left&&!need&&enough(basket)){
       solved=true;
       ctx.sound('correct');
       hint.disabled=true;
       tip.textContent='Perfect! Every coin spent.';
       el('.sh-host').classList.add('sh-yay');
       timer=setTimeout(()=>ctx.done({stars:1,message:'The basket is packed!'}),650);
     }else if(!need||left===0||(!little&&!enough(basket))){
       tip.textContent=stage===2&&new Set(basket).size===3?'George needs a pair! Swap a snack.':
         stage===3&&new Set(basket).size!==basket.length?'Pick different snacks. Try a swap!':
         favourites.some(i=>!basket.includes(i))?'Remember the favourite! Try a swap.':'Try a swap. Tap a snack in the basket.';
       ctx.say('Tap a snack in the basket to take it out.');
     }else tip.textContent=little?'Tap a snack to pack it.':'Tap to pack. Tap in the basket to take out.';
   }
   tiles.forEach((t,i)=>t.onclick=()=>pack(i));
   hint.onclick=()=>{
     clear();
     const suggestion=indices.find(fits);
     if(suggestion===undefined){
       bag.querySelector('button:last-of-type')?.classList.add('sh-lit');
       tip.textContent='Take out the glowing snack.';
       ctx.say('Tap a snack in the basket to take it out.');
     }else{
       tiles[suggestion].classList.add('sh-lit');
       tip.textContent='Try the glowing snack!';
       ctx.say('Tap the glowing snack!');
     }
     ctx.sound('pop');
   };
   render();
   return ()=>clearTimeout(timer);
 };
})();
