(() => {
 'use strict';
 const $ = id => document.getElementById(id);
 const all = selector => [...document.querySelectorAll(selector)];
 const audio = window.PuddleAudio;
 const icon = id => '<svg class="ico" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
 const pig = id => '<i class="pig" aria-hidden="true" data-id="'+id+'"></i>';
 const figure = id => '<i class="pig family-figure" aria-hidden="true" data-id="'+id+'"></i>';
 const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const wait = ms => new Promise(done => setTimeout(done,ms));
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const pick = items => items[Math.floor(Math.random()*items.length)];
 const names = ['Peppa','George','Daddy Pig','Mummy Pig'];
 const library=window.PicnicLibrary;
 let game='dash', stage=1, miniData, miniIndex=0, discard;
 const mission=()=>library[game].stages?.[stage-1];
 const goal=()=>mission()?.pairs || (count===1?4:count===2?6:count*2);
 // Only level completions are saved. The roster and children's names stay in memory.
 const progressKey='picnic.family.levels.v1';
 const completed=new Set();
 try{
   const saved=JSON.parse(localStorage.getItem(progressKey)||'[]');
   if(Array.isArray(saved))for(const mark of saved)if(/^(pairs|pond|dino|shop)-[1-5]$/.test(mark))completed.add(mark);
 }catch{} // Private browsing and local files may block storage.
 const cleared=(key,n)=>completed.has(key+'-'+n);
 const nextStage=key=>library[key].stages?.findIndex((_,i)=>!cleared(key,i+1))+1||1;
 function remember(){
   completed.add(game+'-'+stage);
   try{localStorage.setItem(progressKey,JSON.stringify([...completed]))}catch{}
 }
 const roster = names.map((_,i)=>({name:'',id:i, level:i%2 ? 'big':'little'}));
 const playerName = p => p.name.trim() || names[p.id];
 const players = () => roster.slice(0,count);
 let count = 2, style = 'race', sound = true, readAloud = true;
 let screen, current = 0, phase, round, generation = 0;
 const team = () => count>1 && style==='team';
 const actor = () => roster[current];
 const end = 18;
 const wet = [3,7,11,15];
 const decks = {numbers:'Numbers',nature:'Nature',words:'Words',patterns:'Patterns'};
 const order = Object.keys(decks);
 function pressed(node,value){node.setAttribute('aria-pressed',String(value))}
 function focus(node){node.focus({preventScroll:true})}
 function speak(text,clips){if(sound && readAloud && !$('popup').open) audio.speak(text,clips)}
 function tool(node, glyph, label){
   node.innerHTML=icon(glyph);
   node.title=label;
   node.setAttribute('aria-label',label);
 }
 function change(to){
   audio.stopSpeech();
   if(screen==='mini')clearPuzzle();
   screen=to;
   $('world').dataset.screen=to;
   for (const id of ['home','gallery','setup','game','mini','finish']) $(id).hidden=id!==to;
   $(to).scrollTop=0;
   $('back').hidden=to==='home';
   $('rules').hidden=to==='finish';
   tool($('back'),['setup','gallery'].includes(to)?'back':'home',to==='setup'?'All games':to==='gallery'?'Change player count':'Go home');
 }
 function home(){
   generation++;
   if($('quiz').open) $('quiz').close();
   change('home');
 }
 function setup(){
   change('setup');
   $('setupTitle').textContent=library[game].name;
   $('players').innerHTML=players().map((p,i)=>
     '<div class="player p'+p.id+'"><button class="avatar" aria-label="Player '+(i+1)+', choose character. Current choice: '+names[p.id]+'">'+pig(p.id)+icon('swap')+'</button>'+
     '<label>Player '+(i+1)+'<input maxlength="10" aria-label="Player '+(i+1)+' name" placeholder="'+names[p.id]+'" autocomplete="off" spellcheck="false" value="'+escape(p.name)+'"></label>'+
     '<div class="levels" role="group" aria-label="Player '+(i+1)+' challenge level"><button data-level="little">Age 4</button><button data-level="big">Age 8</button></div></div>').join('');
   all('.player').forEach((row,i)=>{
     const p=roster[i];
     row.querySelector('input').oninput=e=>p.name=e.target.value;
     row.querySelector('.avatar').onclick=()=>chooseCharacter(i);
     const levels=row.querySelectorAll('.levels button');
     levels.forEach(btn=>{
       pressed(btn,p.level===btn.dataset.level);
       btn.onclick=()=>{
         p.level=btn.dataset.level;
         levels.forEach(l=>pressed(l,l===btn));
       };
     });
   });
   showMode();
 }
 function chooseCharacter(index){
   const person=roster[index], dlg=$('popup');
   dlg.innerHTML='<button class="dismiss" aria-label="Close">'+icon('close')+'</button>'+
     '<h2 id="popupTitle">Who will you be?</h2>'+
     '<div class="choices">'+names.map((name,id)=>{
       const slot=players().findIndex(p=>p.id===id);
       const picked=id===person.id;
       const label=picked?'Your pick':slot<0?'Choose':'Swap with player '+(slot+1);
       return '<button class="choose p'+id+'" data-id="'+id+'" aria-pressed="'+picked+'">'+
         pig(id)+'<strong>'+name+'</strong><small>'+(picked?icon('check'):'')+label+'</small></button>';
     }).join('')+'</div>';
   dlg.querySelector('.dismiss').onclick=()=>dlg.close();
   all('.choose').forEach(button=>button.onclick=()=>{
     const other=roster.find(p=>p.id===Number(button.dataset.id));
     // Keep custom names and challenge levels attached to the seats.
     [other.id,person.id]=[person.id,other.id];
     dlg.close();
     const scroll=$('setup').scrollTop;
     setup();
     $('setup').scrollTop=scroll;
     focus(all('.avatar')[index]);
     audio.effect('pop');
   });
   dlg.showModal();
   focus(dlg.querySelector('[aria-pressed="true"]'));
 }
 function showMode(){
   $('modes').hidden=count===1||game!=='dash';
   $('stagePicker').hidden=game==='dash';
   if(game!=='dash'){
     const levels=library[game].stages;
     $('stageButtons').innerHTML=levels.map((s,i)=>{
       const done=cleared(game,i+1);
       return '<button type="button" data-stage="'+(i+1)+'" aria-pressed="'+(i+1===stage)+'" aria-label="Level '+(i+1)+', '+s.name+(done?', completed':'')+'">'+(i+1)+(done?icon('star'):'')+'</button>';
     }).join('');
     function describe(){
       $('stageLabel').textContent='Level '+stage+' · '+mission().name;
       $('modeNote').textContent=mission().task;
     }
     all('#stageButtons button').forEach(btn=>btn.onclick=()=>{
       stage=Number(btn.dataset.stage);
       all('#stageButtons button').forEach(b=>pressed(b,b===btn));
       describe();
       speak(mission().name+'! '+mission().task);
     });
     describe();
     return;
   }
   all('#modes button').forEach(b=>pressed(b,style===b.dataset.mode));
   $('modeNote').textContent=count===1?'Can you get to the picnic in 9 rolls?':team()?'Take turns on one trail. Reach the picnic together!':'First to the picnic wins. Everyone gets equal turns.';
 }
 $('counts').innerHTML=[1,2,3,4].map(i=>'<button aria-label="'+i+' player'+(i===1?'':'s')+'" aria-pressed="'+(count===i)+'">'+i+'<b>'+icon('check')+'</b></button>').join('');
 all('#counts button').forEach((btn,i)=>btn.onclick=()=>{
   count=i+1;
   all('#counts button').forEach(b=>pressed(b,b===btn));
   audio.effect('pop');
 });
 all('#modes button').forEach(btn=>btn.onclick=()=>{style=btn.dataset.mode;showMode()});
 function gallery(){
   change('gallery');
   $('games').innerHTML=Object.entries(library).map(([key,item])=>{
     const steps=item.stages, n=steps?.filter((_,i)=>cleared(key,i+1)).length;
     const art=steps?'<div class="coverArt">'+figure(item.host)+item.art+'</div>':item.art;
     const badge=steps?'<b class="coverLevel">'+(n?icon('star')+n+' / 5':'5 levels')+'</b>':'';
     return '<button data-game="'+key+'">'+art+'<span>'+item.name+'<small>'+item.tag+'</small>'+badge+'</span>'+
       (key==='dash'?'<span class="dashFamily">'+pig(0)+pig(1)+'</span>':'')+'</button>';
   }).join('');
   all('#games button').forEach(btn=>btn.onclick=()=>{
     game=btn.dataset.game;
     stage=nextStage(game);
     setup();
     if(game!=='dash')speak(library[game].name+'. '+mission().name+'! '+mission().task,[library[game].name,mission().name+'! '+mission().task]);
     focus($('players').querySelector('.avatar'));
   });
   speak('Pick a game!');
   focus($('games').querySelector('[data-game="'+game+'"]'));
 }
 $('next').onclick=gallery;
 $('begin').onclick=start;
 $('roll').onclick=roll;
 $('back').onclick=()=>['game','mini'].includes(screen)?showPopup(true):screen==='setup'?gallery():home();
 $('rules').onclick=()=>showPopup(false);
 document.addEventListener('click',e=>{
   if(!e.target.closest('button'))return;
   audio.unlock();
   if(!e.target.closest('.answer,#begin,#roll,#counts,.avatar,#sound,#miniStage'))audio.effect('tap');
 },true);
 $('sound').onclick=()=>{
   sound=!sound;
   audio.setSound(sound);
   audio.setVoice(sound && readAloud);
   updateSound();
   if(sound)audio.effect('pop');
 };
 function updateSound(){
   tool($('sound'),sound?'sound':'mute',sound?'Mute sound':'Turn on sound');
 }
 function fullIcon(){tool($('expand'),document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'Exit full screen':'Full screen')}
 $('expand').hidden=!document.fullscreenEnabled;
 $('expand').onclick=async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('expand').hidden=true}
 };
 document.addEventListener('fullscreenchange',fullIcon);
 function showPopup(leave){
   const dlg=$('popup');
   audio.stopSpeech();
   const browsing=screen==='home'||screen==='gallery';
   const guide=browsing?[
     'Choose 1 to 4 players. Pick a game, then tap a face to choose Peppa, George, Daddy Pig or Mummy Pig.',
     'Pick Age 4 or Age 8 for each player. The levels can be different, even on the same team.',
     'Choose any of the five levels in each family game. A gold star shows a level you have finished.',
     'Tap the book in a game for its rules. For spoken instructions, turn on sound and tap the round arrow.'
   ]:game==='dash'?library[game].guide:['Level '+stage+' · '+mission().task,...library[game].guide];
   dlg.innerHTML='<button class="dismiss" aria-label="Close">'+icon('close')+'</button>'+
    (leave?'<h2 id="popupTitle">Leave the game?</h2><p>Your current game will end.</p><div class="row"><button class="secondary" id="exit">Go home</button><button class="go">Keep playing</button></div>':
    '<h2 id="popupTitle">'+(browsing?'How to play':library[game].name)+'</h2><div class="guide">'+
    guide.map((s,i)=>'<div><b>'+(i+1)+'</b><span>'+s+'</span></div>').join('')+
    '</div><label class="voice"><input type="checkbox" id="voice" '+(readAloud?'checked':'')+'>'+(audio.voiceAvailable()?'Read aloud'+(sound?'':' (sound muted)'):'Read aloud unavailable on this device')+'</label><button class="go">Got it! '+icon('check')+'</button>');
   if(leave)$('exit').onclick=()=>{dlg.close();home()};
   else {
     $('voice').disabled=!audio.voiceAvailable();
     $('voice').onchange=e=>{readAloud=e.target.checked;audio.setVoice(sound && readAloud)};
   }
   dlg.querySelector('.go').onclick=dlg.querySelector('.dismiss').onclick=()=>dlg.close();
   dlg.showModal();
 }
 // The outer bends have a little extra room for four players sharing a space.
 const route = [[14,69],[27,67],[40,69],[53,71],[66,69],[79,68],
   [89,57],[78,46],[65,45],[52,47],[39,49],[26,48],[13,45],[10,31],
   [23,23],[38,24],[53,22],[68,23],[83,23]];
 const mud='<svg viewBox="0 0 140 128" aria-hidden="true"><g stroke-linejoin="round"><path d="M22 58Q0 32 25 40C40 44 28 12 51 28Q60 34 76 25C96 11 96 43 111 36Q144 23 120 64C115 77 146 80 130 95Q116 105 98 101C85 99 73 119 52 106Q35 99 21 99Q-6 88 19 74Q31 69 22 58Z" fill="#a9542c" stroke="#fff6d5" stroke-width="8"/><path d="M22 58Q0 32 25 40C40 44 28 12 51 28Q60 34 76 25C96 11 96 43 111 36Q144 23 120 64C115 77 146 80 130 95Q116 105 98 101C85 99 73 119 52 106Q35 99 21 99Q-6 88 19 74Q31 69 22 58Z" fill="#a9542c" stroke="#632907" stroke-width="4"/><path d="M25 49l9 7Q55 34 71 38M96 89l20-6M28 84l15 4" fill="none" stroke="#f3b075" stroke-width="5" stroke-linecap="round"/><path d="M21 26C-2 22 8-1 18 14ZM103 25Q105 2 114 8Q125 15 103 25" fill="#934723"/></g></svg>';
 const position = ([x,y])=>'left:'+x+'%;top:'+y+'%';
 function drawMap(){
   const line=route.map(([x,y],i)=>(i?'L':'M')+(x*10)+' '+y*6).join(' ');
   $('trail').innerHTML='<svg viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round">'+
     '<path stroke="#cc913f" stroke-width="38" d="'+line+'"/><path stroke="#ffe0a0" stroke-width="33" d="'+line+'"/><path stroke="#ffffff" opacity=".96" stroke-width="5" stroke-dasharray="9 11" d="'+line+'"/></g></svg>'+
     route.map((r,i)=>'<div class="tile '+(wet.includes(i)?'wet':!i?'base':i===end?'end':'')+'" style="'+position(r)+'">'+(wet.includes(i)?mud:'')+(i||'')+(!i?'<small>START</small>':i===end?'<small>PICNIC</small>':'')+'</div>').join('')+
     players().map((p,i)=>'<div class="token" id="t'+i+'">'+pig(p.id)+'</div>').join('');
   tokens();
 }
 function tokens(){
   const positions=[];
   players().forEach((p,i)=>{
     const token=$('t'+i);
     token.hidden=team() && i!==current;
     if(token.hidden)return;
     const group=team()?[p]:players().filter(other=>other.pos===p.pos);
     const n=group.length,slot=group.indexOf(p);
     const [x,y]=route[p.pos];
     token.classList.toggle('current',i===current);
     token.style.left=x+'%';token.style.top=y+'%';
     const face=token.firstElementChild;
     face.style.width=(n===1?99:n===2?70:58)+'%';
     face.style.setProperty('--x',(n===1?0:n===3&&slot===2?0:slot%2?46:-46)+'%');
     face.style.setProperty('--y',(n>2?(slot<2?-41:43):0)+'%');
     positions.push(playerName(p)+' on '+(p.pos||'Start'));
   });
   $('trail').setAttribute('aria-label',positions.join('. ')+'. Picnic on space 18.');
 }
 function score(p,active){
   return '<div class="score '+(active?'active ':'')+(count>=3?'compact':'')+'" aria-label="'+escape(playerName(p))+' has '+p.stars+' stars">'+pig(p.id)+'<span class="who">'+escape(playerName(p))+'</span>'+icon('star')+p.stars+'</div>';
 }
 function scores(){$('scores').innerHTML=players().map((p,i)=>score(p,i===current)).join('')}
 function die(value){
   $('roll').querySelector('.dice').innerHTML=({1:[5],2:[1,9],3:[1,5,9]})[value].map(k=>'<i style="grid-area:'+Math.ceil(k/3)+'/'+((k-1)%3+1)+'"></i>').join('');
 }
 function status(head,detail){
   $('status').innerHTML='<strong>'+escape(head)+'</strong><span>'+escape(detail)+'</span>';
 }
 function start(){
   generation++;
   current=0;round=1;
   roster.forEach((p,i)=>Object.assign(p,{stars:0,pos:0,cards:0,offset:i%order.length}));
   $('picnic').loading='eager';
   if(game!=='dash'){
     miniData={};
     miniIndex=0;
     change('mini');
     audio.effect('start');
     puzzle();
     return;
   }
   change('game');
   $('roll').querySelector('.dice').classList.remove('roll');
   audio.effect('start');
   drawMap();
   turn();
 }
 function clearPuzzle(){
   generation++;
   discard?.();
   discard=null;
   $('miniStage').replaceChildren();
   $('prize').hidden=true;
   $('miniStage').inert=false;
   $('miniNext').onclick=$('miniHear').onclick=null;
 }
 function puzzle(){
   clearPuzzle();
   phase='playing';
   const id=generation, p=actor(), item=library[game];
   const text=window.PicnicPrompt(game,stage,p.level==='little');
   const renderStars=()=>$('miniStars').innerHTML=icon('star')+miniIndex+' / '+goal();
   $('miniName').textContent=item.name;
   $('miniLevel').textContent='Level '+stage+' · '+mission().name;
   $('mini').dataset.stage=stage;
   $('miniTurn').innerHTML=pig(p.id)+'<span>'+escape(playerName(p))+'</span>’s turn';
   renderStars();
   $('miniHear').hidden=!audio.voiceAvailable();
   $('miniHear').onclick=()=>{
     if(!sound)$('sound').click();
     audio.setVoice(true);
     audio.speak(text);
   };
   const next=$('miniNext');
   function done({message}){
     if(id!==generation||phase!=='playing')return;
     phase='prize';
     miniIndex++;
     p.stars++;
     renderStars();
     const last=miniIndex===goal(), following=(current+1)%count;
     if(last)remember();
     $('starFriend').innerHTML=figure(p.id)+icon('star');
     $('cheer').textContent=message||'Well done!';
     $('prize').hidden=false;
     $('miniStage').inert=true;
     next.innerHTML=(last?'See results':count===1?'Keep going':pig(roster[following].id)+'<span>'+escape(playerName(roster[following]))+'’s turn</span>')+icon('arrow');
     audio.effect('star');
     burst($('cheer'));
     const fallback=game==='pairs'?'You found a pair!':game==='dino'?'You found the dinosaur!':'Well done!';
     speak(message||fallback,[window.PuddleClips?.[message]?message:fallback]);
     next.onclick=()=>{
       if(id!==generation||phase!=='prize')return;
       if(last){
         results(count===1?'You made it!':'Team picnic!',miniIndex+' '+item.unit+'!',players());
         return;
       }
       current=following;
       if(!current)round++;
       puzzle();
     };
     if(!$('popup').open)focus(next);
   }
   discard=window.PicnicModes[game]({
     root:$('miniStage'),player:{id:p.id,name:playerName(p),level:p.level},
     stage,turn:miniIndex,round,count,data:miniData,sound:audio.effect,
     say:line=>{if(id===generation && phase==='playing')speak(line)},done
   });
   const announcement=playerName(p)+'’s turn.';
   speak(announcement+' '+text,[p.name.trim()?'Your turn.':announcement,text]);
   focus($('miniHear'));
 }
 function turn(){
   phase='ready';
   const p=actor();
   tokens();scores();
   $('actor').innerHTML=pig(p.id);
   $('roll').disabled=false;
   $('rollLabel').textContent='Roll!';
   die(3);
   const head=playerName(p)+'’s turn';
   status(head,players().some(p=>p.pos===end)?'Final round!':(count===1?'Roll '+round:team()?'Team':'Round '+round)+' · '+p.pos+' / '+end+' hops');
   focus($('roll'));
   speak(head+'. Tap roll!',[p.name.trim()?'Your turn! Tap roll!':head+'. Tap roll!']);
 }

 function burst(el,splash=false){
   if(reduced.matches)return;
   const rect=el.getBoundingClientRect();
   const layer=el.closest('dialog')||$('fx');
   const colors=splash?['#88451f','#f09346','#bd602a','#ffce7a']:['#ff6964','#ffd522','#028ddd','#8ed522','#ed54a8'];
   for(let i=0;i<29;i++){
     const f=document.createElement('i');
     const x=(Math.random()-.5)*50, size=6+Math.random()*10;
     const base=layer.getBoundingClientRect();
     f.className='flake';
     f.style.cssText='left:'+(rect.left+rect.width/2-base.x)+'px;top:'+(rect.top+rect.height/2-base.y)+'px;width:'+size+'px;height:'+size*(splash?1:.65)+'px;background:'+pick(colors)+';--dx:'+x+'vw;--dy:'+(-6-31*Math.random())+'vh;--end:'+x*1.4+'vw;animation-duration:'+(1.05+Math.random()*.55)+'s';
     if(splash)f.style.borderRadius='100%';
     layer.append(f);
     setTimeout(()=>f.remove(),1800);
   }
 }
 async function hop(p,id){
   const node=$('t'+current);
   p.pos++;
   if(team())players().forEach(friend=>friend.pos=p.pos);
   node.classList.remove('hop');
   void node.offsetWidth;
   node.classList.add('hop');
   tokens();
   audio.effect('step');
   await wait(reduced.matches?50:390);
   if(id===generation)node.classList.remove('hop');
 }
 async function roll(){
   if(phase!=='ready' || screen!=='game')return;
   phase='moving';
   const p=actor(), id=generation;
   $('roll').disabled=true;
   $('rollLabel').textContent='…';
   audio.stopSpeech();
   audio.effect('roll');
   const dice=$('roll').querySelector('.dice');
   dice.classList.add('roll');
   const result=1+Math.floor(Math.random()*3);
   for(let i=0;i<(reduced.matches?1:7);i++){
     die(1+(i%3));await wait(81);
     if(id!==generation)return;
   }
   dice.classList.remove('roll');
   die(result);
   $('rollLabel').textContent=result;
   status('Rolled a '+result+'!', 'Count the hops');
   await wait(reduced.matches?0:330);
   if(id!==generation)return;
   for(let j=1;j<=result && p.pos<end;j++){
     status('Hop '+j+'!',playerName(p)+' · '+(p.pos+1)+' / '+end);
     await hop(p,id);
     if(id!==generation)return;
   }
   const splash=wet.includes(p.pos);
   if(splash){
     audio.effect('splash');
     burst($('t'+current),true);
     status('Splash!','Pop the bubbles');
   }else if(p.pos===end){
     status('Picnic time!','One last challenge');
   }else status('Star challenge!','Space '+p.pos);
   await wait(reduced.matches?0:splash?715:380);
   while($('popup').open && id===generation)await wait(90);
   if(id===generation)challenge(p,splash);
 }
 function bubbleCard(p){
   const big=p.level==='big', start=big?100+Math.floor(Math.random()*850):1+Math.floor(Math.random()*3);
   const next=big?start+Math.floor(Math.random()*17)+1:start+1;
   const sorted=[start,next,big?next+Math.floor(Math.random()*23)+1:next+1];
   const options=pick([[1,0,2],[2,1,0],[2,0,1],[0,2,1],[1,2,0]]).map(i=>sorted[i]);
   const prompt='Pop the bubbles from smallest to biggest!';
   return {sorted,prompt,options,speech:prompt+' '+options.join(', ')+'.',hint:'Find the smallest number first.',fact:sorted.join(', ')+'. You get an extra hop!'};
 }
 function fit(node){
   if(!node || !node.clientWidth)return;
   const inside=node.firstElementChild;
   inside.style.fontSize='';
   if(inside.scrollWidth>node.clientWidth*.94) inside.style.fontSize=(parseFloat(getComputedStyle(inside).fontSize)*node.clientWidth*.92/inside.scrollWidth)+'px';
 }
 function fitCard(){
   if(!$('quiz').open)return;
   fit($('visual'));
   all('.answer').forEach(fit);
 }
 window.addEventListener('resize',fitCard);
 function challenge(p,splash){
   phase='question';
   const topic=order[(p.cards+p.offset)%order.length];
   const card=splash?bubbleCard(p):window.PuddleQuestions.next(p.level,topic);
   if(!splash)p.cards++;
   let popped=0, feedback='', spoken=card.speech, clips=[card.prompt];
   const dialog=$('quiz');
   dialog.classList.toggle('bubbles',splash);
   dialog.innerHTML='<div class="cardTop">'+pig(p.id)+'<span>'+escape(playerName(p))+' · '+(splash?'Puddle pop':decks[topic])+'</span>'+
     '<button id="hear" class="tool" title="Read aloud" aria-label="Read aloud">'+icon('replay')+'</button>'+
     '<button id="quiet" class="tool"></button><button id="leave" class="tool" aria-label="Leave game">'+icon('home')+'</button></div>'+
     '<h2 id="prompt">'+escape(card.prompt)+'</h2>'+
     '<div class="visual" id="visual"><div>'+(splash?'🫧 🫧 🫧':card.visual)+'</div></div>'+
     '<div class="answers">'+card.options.map((item,i)=>{
       const text=String(item);
       const size=text.length>8?.55:text.length>=6?.64:/^[A-Za-z]{4,}$/.test(text)?.77:1;
       return '<button class="answer" aria-label="'+escape(card.optionLabels?.[i]??text)+'" style="--size:'+size+'"><span>'+escape(text)+'</span></button>';
     }).join('')+'</div><div aria-live="polite" id="message">'+(splash?'Pop all three for a bonus hop!':'Pick an answer')+'</div><button id="continue" class="go" hidden></button>';
   const answers=all('#quiz .answer');
   const next=$('continue');
   $('hear').hidden=!audio.voiceAvailable();
   $('leave').onclick=()=>showPopup(true);
   function soundIcon(){tool($('quiet'),sound?'sound':'mute',sound?'Mute sound':'Turn on sound')}
   soundIcon();
   $('quiet').onclick=()=>{$('sound').click();soundIcon()};
   $('hear').onclick=()=>{
     if(!sound){sound=true;audio.setSound(true);updateSound();soundIcon()}
     audio.setVoice(true);
     audio.speak(spoken,clips);
   };
   function reward(){
     phase='feedback';
     p.stars++;
     scores();
     answers.forEach(btn=>btn.disabled=true);
     const praise=pick(['Well done!','You got it!','Super work!','Brilliant!']);
     $('message').innerHTML='<strong>'+icon('star')+' '+praise+'</strong> '+escape(card.fact);
     spoken=praise+' '+card.fact;
     clips=[praise,splash?'Splash! You get an extra hop!':card.fact];
     audio.effect('correct');
     speak(spoken,clips);
     next.hidden=false;
     next.innerHTML=(splash?'Splash! +1':willEnd()?'See results':count===1?'Keep going':'Next turn')+' '+icon('arrow');
     focus(next);
     next.scrollIntoView({block:'nearest'});
     if(!reduced.matches && next.animate)next.animate([{transform:'scale(.85)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],260);
   }
   answers.forEach((btn,i)=>btn.onclick=()=>{
     if(phase!=='question' || btn.disabled)return;
     const correct=splash?card.options[i]===card.sorted[popped]:card.answer===i;
     if(correct){
       btn.classList.add('yes');
       btn.disabled=true;
       if(splash){
         popped++;
         $('visual').firstElementChild.textContent=card.sorted.slice(0,popped).join('  ›  ')+('  ○'.repeat(3-popped));
         audio.effect('pop');
         if(popped<3){
           spoken=card.options[i]+'! Now pop the next smallest number.';
           $('message').textContent='Pop the next smallest number!';
           clips=['Now pop the next smallest number.'];
           speak(spoken,clips);
           return;
         }
       }
       reward();
     }else{
       audio.effect('retry');
       if(!splash){btn.disabled=true;btn.classList.add('tried')}
       feedback=splash?'Try '+card.sorted[popped]+' next.':card.hint;
       $('message').textContent='Try again! '+feedback;
       spoken='Try again! '+feedback;
       clips=['Try again!',feedback];
       speak(spoken,clips);
       if(btn.animate && !reduced.matches)btn.animate([{translate:'0'},{translate:'-6px'},{translate:'6px'},{translate:'0'}],235);
     }
   });
   next.onclick=async()=>{
     if(phase!=='feedback')return;
     phase='between';
     const id=generation;
     next.disabled=true;
     audio.stopSpeech();
     dialog.close();
     if(splash){
       status('Bonus hop!','Splash!');
       audio.effect('splash');
       burst($('t'+current),true);
       await hop(p,id);
       if(id!==generation)return;
       await wait(reduced.matches?0:310);
     }
     while($('popup').open && id===generation)await wait(90);
     if(id!==generation)return;
     if(willEnd()){finish();return}
     current=(current+1)%count;
     if(current===0)round++;
     turn();
   };
   dialog.showModal();
   dialog.scrollTop=0;
   fitCard();
   speak(card.speech,clips);
 }
 function willEnd(){return (team() || current===count-1) && players().some(p=>p.pos>=end)}
 function finish(){
   const winners=team()?players():players().filter(p=>p.pos>=end);
   const title=count===1?'You made it!':team()?'Team picnic!':winners.length>1?'A tie!':playerName(winners[0])+' wins!';
   const stars=players().reduce((n,p)=>n+p.stars,0);
   const note=count===1?(round<=9?'You beat the challenge in '+round+' rolls!':'You made it in '+round+' rolls. Try for 9 next time!'):
     team()?'You reached the picnic together in '+stars+' rolls!':
     winners.length>1?'You reached the picnic in the same round!':'You collected '+stars+' stars together!';
   results(title,note,winners);
 }
 function results(title,note,winners){
   phase='finished';
   change('finish');
   $('resultTitle').textContent=title;
   $('resultNote').textContent=note;
   $('tally').innerHTML=players().map(p=>score(p,winners.includes(p))).join('');
   const steps=library[game].stages;
   $('award').hidden=!steps;
   $('advance').hidden=true;
   $('again').className='go';
   if(steps){
     const complete=steps.every((_,i)=>cleared(game,i+1));
     $('award').innerHTML=icon('star')+(complete?'All 5 levels complete!':'Level '+stage+' · '+mission().name);
     const upcoming=stage<steps.length?stage+1:complete?null:nextStage(game);
     if(upcoming){
       $('advance').hidden=false;
       $('advance').innerHTML='Level '+upcoming+' '+icon('arrow');
       $('advance').onclick=()=>{stage=upcoming;start()};
       $('again').className='secondary';
     }
   }
   $('again').onclick=start;
   $('edit').onclick=gallery;
   audio.effect('finish');
   burst($('finish').querySelector('h2'));
   if(steps)speak(steps.every((_,i)=>cleared(game,i+1))?'You finished all five levels!':'Level complete!');
   else speak(title+' '+note,[winners.length===1 && count>1?'Picnic time!':title]);
   focus($('advance').hidden?$('again'):$('advance'));
 }
 $('quiz').oncancel=e=>{e.preventDefault();if(!$('popup').open)showPopup(true)};
 document.addEventListener('keydown',e=>{
   if(e.key!=='Escape' || $('popup').open || $('quiz').open || document.fullscreenElement)return;
   if(screen!=='home'){e.preventDefault();$('back').click()}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stopSpeech()});
 $('twinkles').innerHTML=[[23,19],[69,14],[94,42],[17,59],[30,81],[44,88],[73,66],[79,87],[33,22],[57,28],[77,30],[10,86]].map(([x,y],i)=>'<i style="left:'+x+'%;top:'+y+'%;animation-delay:-'+(i*.93)+'s"></i>').join('');
 fullIcon();
 updateSound();
 home();
})();
