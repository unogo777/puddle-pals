// Dino Detective. Each visible clue is also an optional elimination filter.
(() => {
  'use strict';
  const modes=window.PicnicModes=window.PicnicModes||{};
  const paints={
    blue:['#32b5ff','#1978ce','#164482'],
    orange:['#ffac40','#f37725','#943806'],
    green:['#7eda49','#38ab44','#1b663b'],
    purple:['#bb88fa','#8c59d2','#532d87']
  };
  const shapes=['spots','stripes','star'];
  const colors=Object.keys(paints);
  const bank=colors.flatMap(color=>shapes.flatMap(shape=>[1,2,3].map(n=>({color,shape,n}))));
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const other=(items,value)=>pick(items.filter(item=>item!==value));
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  function mix(items) {
    const a=items.slice();
    for(let i=a.length-1;i;i--){
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const spikes=n=>n+' spike'+(n===1?'':'s');
  function puzzle(big,data){
    const target=pick(bank.filter(d=>d.color!==data.lastDinoColor));
    data.lastDinoColor=target.color;
    const exclude=big?pick(['color','shape','both']):'neither';
    const rules=['color','shape'].map(key=>{
      const no=exclude===key||exclude==='both';
      const value=no?other(key==='color'?colors:shapes,target[key]):target[key];
      const label=value==='star'?'a star':value;
      return {key,value,no,label:no?'Not '+label:cap(value),
        hint:no?(key==='color'?'Skip the '+value+' dinos.':'Skip dinos with '+label+'.'):'Look for '+label+'.',
        test:d=>(d[key]===value)!==no};
    });
    if(!big){
      const altColor=other(colors,target.color),altShape=other(shapes,target.shape);
      const cards=[target,{...target,color:altColor},{...target,shape:altShape},{...target,color:altColor,shape:altShape}];
      return {rules,cards:mix(cards)};
    }
    const n=other([1,2,3],target.n);
    rules.push(pick([
      {key:'n',value:n,no:true,label:'Not '+spikes(n),hint:'Skip heads with '+spikes(n)+'.',test:d=>d.n!==n},
      target.n<3?{key:'n',value:3,no:true,label:'Under 3 spikes',hint:'Look for one or two spikes.',test:d=>d.n<3}:
                 {key:'n',value:1,no:true,label:'Over 1 spike',hint:'Look for two or three spikes.',test:d=>d.n>1},
      {key:'n',value:target.n,label:spikes(target.n),hint:'Look for '+spikes(target.n)+' on the head.',test:d=>d.n===target.n}
    ]));
    // Each clue is needed. Removing any one leaves at least two possible answers.
    const cards=[target];
    for(const failed of rules){
      cards.push(pick(bank.filter(d=>rules.every(r=>r.test(d)===(r!==failed)))));
    }
    cards.push(...mix(bank.filter(d=>rules.filter(r=>!r.test(d)).length>=2)).slice(0,2));
    return {rules,cards:mix(cards)};
  }

  const svg=(view,art)=>'<svg viewBox="'+view+'" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>';
  function mark(shape,edge){
    const path={
      spots:'<circle cx="-17" cy="7" r="8"/><circle cy="-7" r="8"/><circle cx="17" cy="7" r="8"/>',
      stripes:'<path d="M-27 10L-20-12Q-17-18-10-12L-17 12Q-22 18-27 10ZM-10 10L-3-12Q0-18 7-12L0 12Q-5 18-10 10ZM7 10L14-12Q17-18 24-12L17 12Q12 18 7 10Z"/>',
      star:'<path fill="#ffdf35" d="M-2-19Q0-23 2-19L7-9 18-7Q23-7 20-3L11 6 13 17Q13 22 9 19L0 14-10 19Q-14 21-13 17L-11 6-20-3Q-23-7-18-7L-7-9Z"/>'
    };
    return '<g fill="#fffdf2" stroke="'+edge+'" stroke-width="2.1">'+path[shape]+'</g>';
  }
  function horns(n){
    return '<g stroke="#a9570d" stroke-width="2.8" fill="#ffcf34">'+
      Array.from({length:n},(_,i)=>{
        const x=(i-(n-1)/2)*22;
        return '<g transform="translate('+x+' '+(Math.abs(x)*.18)+') rotate('+(x*.85)+')"><path d="M-12 6L-3-21Q0-28 4-21L13 6Z"/><path stroke="#fff3a1" d="M-5-5L0-18"/></g>';
      }).join('')+'</g>';
  }
  function dinosaur(d){
    const [fill,shade,edge]=paints[d.color];
    return svg('0 0 220 173',
      '<ellipse cx="106" cy="156" rx="86" ry="9" fill="#a9cacf" opacity=".45"/>'+
      '<g fill="'+fill+'" stroke="'+edge+'" stroke-width="3.3">'+
      '<path fill="'+shade+'" d="M104 120L132 117 143 138Q161 137 158 150Q157 156 136 154L115 152Z"/>'+
      '<path d="M144 72Q102 50 71 86Q51 113 16 74Q5 65 7 81Q12 134 67 133Q88 148 125 143Q167 137 164 92Z"/>'+
      '<path fill="'+shade+'" stroke="none" d="M11 83Q32 116 63 107Q117 143 153 124Q139 152 81 137L66 131Q22 131 11 83Z"/>'+
      '<path stroke="none" fill="#fff4cc" d="M144 87Q176 109 150 131Q131 149 101 140Q133 132 127 101Z"/>'+
      '<path d="M69 118Q51 136 54 149Q55 157 92 156Q102 155 101 146Q100 139 89 139L98 125"/>'+
      '<path fill="'+shade+'" stroke="none" d="M69 121L70 144Q72 151 97 152Q83 158 57 151Q52 139 69 121Z"/>'+
      '<path stroke-width="2" d="M84 155L85 149M92 155L93 149M143 153L144 148M151 153L152 148"/>'+
      '<path d="M130 99Q135 114 160 106Q177 100 177 113Q174 127 155 128Q136 128 125 117"/>'+
      '<path stroke-width="2" d="M171 122L166 119M176 114L170 113"/>'+
      '<g transform="translate(146 35)">'+horns(d.n)+'</g>'+
      '<path d="M111 86Q98 82 101 66Q102 27 145 30Q184 28 185 60Q209 60 210 81Q211 104 173 106Q124 107 111 86Z"/>'+
      '<path fill="'+shade+'" stroke="none" d="M103 63Q116 99 158 99Q197 105 207 82Q203 107 158 103Q99 101 103 63Z"/>'+
      '<path stroke="#fff" opacity=".68" stroke-width="5.8" d="M119 45Q132 35 148 37"/>'+
      '<circle cx="148" cy="62" r="15" fill="#fff" stroke-width="2.2"/>'+
      '<ellipse fill="#192846" cx="152" cy="63" rx="9.2" ry="11" stroke="none"/>'+
      '<circle cx="155" cy="59" r="3.3" fill="white" stroke="none"/>'+
      '<ellipse fill="#fa8481" stroke="none" cx="130" cy="81" rx="10.5" ry="6"/>'+
      '<ellipse fill="'+edge+'" cx="192" cy="72" rx="2" ry="1"/>'+
      '<path fill="#ae4050" stroke-width="2.6" d="M156 85Q182 93 197 81Q178 111 156 85Z"/>'+
      '<path fill="#fff" stroke-width="1.3" d="M168 88L172 95 176 89Z"/>'+
      '<path d="M25 104l8 7M43 116l2 1" opacity=".55" stroke-width="5"/>'+
      '</g><g transform="translate(86 102) rotate(-7)">'+mark(d.shape,edge)+'</g>');
  }
  const lens=svg('0 0 40 40','<path d="M13 25 5 34" stroke="#694018" stroke-width="10"/><path d="M13 25 5 34" stroke="#f9ae37" stroke-width="6"/><circle cx="22" cy="16" r="13" fill="#50d4f8" stroke="#194571" stroke-width="4"/><path d="M15 15Q16 10 22 9" stroke="white" stroke-width="4"/>');
  const tick=svg('0 0 24 24','<path d="M4 13 9 18 20 6" stroke="white" stroke-width="4"/>');
  const cross=svg('0 0 24 24','<path d="M5 5 19 19M5 19 19 5" stroke="white" stroke-width="4"/>');
  function clueIcon(rule){
    const {key,value,no}=rule;
    const art=key==='color'?'<circle r="23" fill="'+paints[value][0]+'" stroke="'+paints[value][2]+'" stroke-width="3"/><path d="M-13-9Q-8-17-2-16" stroke="#fff" stroke-width="5"/>':
      key==='shape'?mark(value,'#345479'):
      '<g transform="translate(0 7) scale(.87)">'+horns(value)+'<path d="M-28 7Q0-1 28 7" stroke="#31516c" stroke-width="4"/></g>';
    return svg('-33 -29 66 58',art+(no?'<path d="M-26 22 26-22" stroke="white" stroke-width="9"/><path d="M-26 22 26-22" stroke="#ef4055" stroke-width="5"/>':''));
  }
  const css=`
.dd-stage{height:100%;width:100%;display:grid;justify-items:center;align-items:center;grid-template-rows:auto minmax(0,1fr) auto;gap:min(2.7cqh,1.5cqw);padding:min(1.3cqh,1.4cqw) .5cqw min(2.2cqh,1.7cqw);font:800 clamp(14px,min(2.3cqw,3.55cqh),28px)/1.16 var(--font,sans-serif);color:#19365c;text-align:center}
.dd-stage *{box-sizing:border-box}
.dd-stage button{font-family:var(--heading,sans-serif);font-weight:400;cursor:pointer;color:inherit;touch-action:manipulation;line-height:1.05}
.dd-stage button:disabled{cursor:default}
.dd-stage svg{display:block;pointer-events:none}
.dd-stage .dd-panel{display:flex;align-items:center;gap:1em;background:linear-gradient(#fffdf3,#fff4dc);border:2.5px solid #995024;border-radius:1.45em;padding:.5em .74em .6em;box-shadow:inset 0 0 0 .16em #fff,0 .18em 0 #ba7032,0 .35em .45em #26452742;max-width:100%}
.dd-stage .dd-head{font:400 1.4em/1.03 var(--heading,sans-serif);display:flex;align-items:center;gap:.36em;max-width:8.5em;text-align:left}
.dd-stage .dd-head svg{width:1.5em;flex:none;transform:rotate(-9deg)}
.dd-stage .dd-clues{display:flex;justify-content:center;gap:.5em}
.dd-stage .dd-clue{display:flex;position:relative;align-items:center;gap:.31em;justify-content:center;padding:.19em .65em .19em .38em;background:#fff;border:2px solid #b1c7d8;box-shadow:0 .13em #849eb2;border-radius:.82em;min-height:42px;font-size:1em}
.dd-stage .dd-clue>svg{width:2.42em;flex:none}
.dd-stage .dd-clue[aria-pressed=true]{border-color:#2f8340;background:#e7fed9;box-shadow:0 .13em #227238}
.dd-stage .dd-clue[aria-pressed=false].dd-hint{border-color:#df7213;box-shadow:0 .13em #e67814,0 0 0 .19em #ffdb60;background:#fff7c5}
.dd-stage .dd-badge{position:absolute;z-index:2;right:.42em;top:.41em;width:1.7em;height:1.7em;padding:.2em;display:grid;align-items:center;border:2px solid #fff;background:#338e37;border-radius:50%;box-shadow:0 .1em .1em #1233504a}
.dd-stage .dd-badge svg{width:100%}
.dd-stage .dd-clue .dd-badge{width:1.2em;height:1.2em;right:-.33em;top:-.39em;padding:.085em;display:none}
.dd-stage .dd-clue[aria-pressed=true] .dd-badge{display:block}
.dd-stage .dd-picks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:1fr;gap:min(2.5cqh,1.6cqw);width:100%;height:100%;max-height:29cqw;align-self:center;min-height:0}
.dd-stage.dd-big .dd-picks{grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));max-width:135cqh;max-height:66cqw}
.dd-stage .dd-dino{min-width:0;min-height:0;position:relative;border:2.5px solid var(--dd-rim);border-radius:1.26em;background:linear-gradient(#fffefa,#fff 66%,var(--dd-tint)),white;box-shadow:inset 0 0 0 .15em white,inset 0 -.32em #00000009,0 .19em var(--dd-rim),0 .32em .32em #15283732;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.08em;padding:.32em .2em .44em;isolation:isolate}
.dd-stage .dd-dino>.dd-toy{min-height:0;min-width:0;width:100%;height:100%;filter:drop-shadow(0 .1em .05em #13375f17)}
.dd-stage .dd-label{font-size:.87em;color:var(--dd-rim);text-shadow:0 1px white;line-height:1}
.dd-stage .dd-dino:disabled:not(.dd-solved){background:#f4eacfee;box-shadow:0 .12em #847765;border-color:#ac9c83}
.dd-stage .dd-dino:disabled:not(.dd-solved)>:not(.dd-badge){opacity:.31;filter:grayscale(.8)}
.dd-stage .dd-dino:disabled:not(.dd-solved) .dd-badge{background:#765f56}
.dd-stage .dd-dino.dd-solved{background:#ffffb7;border-color:#287a2f;box-shadow:0 0 0 .17em #fff187,0 .24em 0 #39852d;animation:ddCheer .37s ease}
.dd-stage .dd-help{max-width:100%;font-size:.94em;padding:.36em 1em;line-height:1.18;background:#fffcef;border:2px solid #b57231;border-radius:2em;box-shadow:0 .13em #a5643390}
@keyframes ddCheer{40%{transform:translateY(-4%) rotate(-3deg) scale(1.03)}75%{transform:rotate(2deg)}}
@container (max-aspect-ratio: 5/4){
  .dd-stage{font-size:clamp(13px,min(4.05cqw,3.1cqh),26px);gap:min(2.5cqh,3.3cqw);height:100%;padding:1.5cqh 1.2cqw 1.9cqh}
  .dd-stage .dd-panel{flex-direction:column;gap:.42em;width:min(100%,28em);padding:.55em .62em .75em}
  .dd-stage .dd-head{max-width:none;font-size:1.37em}
  .dd-stage .dd-head svg{width:1.23em}
  .dd-stage .dd-clues{width:100%;gap:.48em}
  .dd-stage .dd-clue{min-width:0;flex:1;padding:.28em .21em}
  .dd-stage.dd-big .dd-clue{flex-direction:column;font-size:.94em;gap:.06em}
  .dd-stage .dd-picks,.dd-stage.dd-big .dd-picks{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:min(2cqh,2.9cqw);max-height:101cqw;max-width:84cqh}
  .dd-stage.dd-big .dd-picks{grid-template-rows:repeat(3,minmax(0,1fr));max-height:144cqw;max-width:59cqh}
  .dd-stage .dd-dino{border-radius:1.04em}
  .dd-stage .dd-help{padding:.45em .72em}
}
@container (min-aspect-ratio: 2/1){
  .dd-stage{grid-template-columns:minmax(0,24fr) minmax(0,76fr);grid-template-rows:minmax(0,1fr) auto;align-content:center;gap:2.9cqh 2cqw;padding:1.4cqh .8cqw 2.5cqh;font-size:clamp(12px,min(2.3cqw,4.6cqh),25px)}
  .dd-stage .dd-panel{width:100%;display:grid;justify-items:center;gap:2cqh;padding:.51em}
  .dd-stage .dd-head{font-size:1.2em;line-height:1.04}
  .dd-stage .dd-head svg{width:1.23em}
  .dd-stage .dd-clues{display:grid;grid-template-columns:1fr;gap:2cqh;width:100%}
  .dd-stage .dd-clue{min-height:min(15cqh,42px);justify-content:flex-start;padding:.15em .25em}
  .dd-stage .dd-clue>svg{width:2.1em}
  .dd-stage .dd-picks,.dd-stage.dd-big .dd-picks{grid-area:1/2/3/3;gap:min(4cqh,1.8cqw);max-height:100%;max-width:181cqh}
  .dd-stage:not(.dd-big) .dd-picks{max-height:26cqw}
  .dd-stage .dd-dino{padding:.17em .1em .3em}
  .dd-stage .dd-help{padding:.28em .51em;font-size:.92em;border-radius:.94em}
}
@container (min-aspect-ratio:5/4) and (max-aspect-ratio:2/1) and (max-height:355px){
  .dd-stage .dd-panel{gap:.4em;padding:.29em .45em .4em}
  .dd-stage .dd-head{font-size:1.14em}
  .dd-stage .dd-clue{padding:.2em .35em;font-size:.9em}
  .dd-stage .dd-clue>svg{width:1.9em}
  .dd-stage .dd-label{display:none}
}
@media(prefers-reduced-motion:reduce){.dd-stage .dd-dino.dd-solved{animation:none}}
`;
  modes.dino=function(ctx){
    const big=ctx.player.level==='big';
    const {rules,cards}=puzzle(big,ctx.data);
    const clues=rules.map((rule,i)=>
      '<button type="button" class="dd-clue" aria-pressed="false" data-rule="'+i+'">'+clueIcon(rule)+
      '<span>'+rule.label+'</span><span class="dd-badge">'+tick+'</span></button>').join('');
    const toys=cards.map((d,i)=>{
      const [color,,edge]=paints[d.color];
      return '<button type="button" class="dd-dino" style="--dd-tint:'+color+'40;--dd-rim:'+edge+'" data-choice="'+i+'" aria-label="'+
        cap(d.color)+' dinosaur with '+(d.shape==='star'?'a star':d.shape)+' and '+spikes(d.n)+'">'+
        dinosaur(d).replace('<svg ','<svg class="dd-toy" ')+
        '<span class="dd-label">'+cap(d.color)+'</span><span hidden class="dd-badge"></span></button>';
    }).join('');
    const stage=document.createElement('section');
    stage.className='dd-stage'+(big?' dd-big':'');
    stage.innerHTML='<style>'+css+'</style><div class="dd-panel"><h2 class="dd-head">'+lens+'Which dino matches?</h2>'+
      '<div class="dd-clues" role="group" aria-label="Clues">'+clues+'</div></div>'+
      '<div class="dd-picks">'+toys+'</div><div class="dd-help" role="status"></div>';
    ctx.root.replaceChildren(stage);
    const tips=[...stage.querySelectorAll('.dd-clue')];
    const choices=[...stage.querySelectorAll('.dd-dino')];
    const help=stage.querySelector('.dd-help');
    const filters=new Set(),misses=new Set();
    let timer,locked=false;
    function filter(){
      tips.forEach((tip,i)=>{
        tip.classList.remove('dd-hint');
        tip.setAttribute('aria-pressed',String(filters.has(i)));
      });
      let count=0;
      choices.forEach((btn,i)=>{
        btn.disabled=misses.has(i)||rules.some((rule,j)=>filters.has(j)&&!rule.test(cards[i]));
        btn.lastElementChild.innerHTML=cross;
        btn.lastElementChild.hidden=!btn.disabled;
        if(!btn.disabled)count++;
      });
      help.textContent=count===1?'Just one left. Tap your dino!':
        filters.size||misses.size?count+' left. Check the other clues!':'Tap a clue for help.';
    }
    filter();
    stage.onclick=e=>{
      const btn=e.target.closest('button');
      if(!btn||btn.disabled||locked)return;
      if(btn.classList.contains('dd-clue')){
        const i=Number(btn.dataset.rule);
        if(filters.has(i))filters.delete(i);else filters.add(i);
        filter();
        ctx.sound('pop');
        return;
      }
      const i=Number(btn.dataset.choice);
      const missed=rules.findIndex(rule=>!rule.test(cards[i]));
      if(missed>=0){
        misses.add(i);
        filter();
        tips[missed].classList.add('dd-hint');
        help.textContent=rules[missed].hint+' Try again!';
        ctx.sound('retry');
        ctx.say('Try again!');
        return;
      }
      locked=true;
      btn.classList.add('dd-solved');
      btn.lastElementChild.innerHTML=tick;
      btn.lastElementChild.hidden=false;
      for(const b of [...tips,...choices])b.disabled=true;
      tips.forEach(t=>{t.classList.remove('dd-hint');t.setAttribute('aria-pressed','true')});
      help.textContent='All the clues match!';
      ctx.sound('star');
      timer=setTimeout(()=>ctx.done({stars:1,message:'You found the matching dinosaur!'}),420);
    };
    return ()=>{ locked=true;clearTimeout(timer);stage.onclick=null;stage.remove(); };
  };
})();
