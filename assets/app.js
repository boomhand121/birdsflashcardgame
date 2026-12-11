'use strict';
const $=id=>document.getElementById(id),storageKey='hk-birds-flashcards-v1';
const focus=[[29,40],[63,22],[47,56],[60,25],[53,32],[52,31],[20,38],[32,29],[51,35],[38,39],[54,46],[55,43],[65,26],[56,39],[42,50],[35,28],[62,30],[76,67],[68,46],[39,36],[35,60],[57,24],[57,23],[59,32]];
let extras=[];try{const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(saved))extras=saved.filter(d=>Array.isArray(d)&&d.length>=4&&d.slice(0,4).every(x=>typeof x==='string')&&/^data:image\/(jpeg|png|webp);base64,/.test(d[3]));}catch{}
let birds=SEED.concat(extras),order=birds.map((_,i)=>i),position=0,mode='learn',revealed=false,answered=false,score=0,attempts=0,crop=[50,50,2.5];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function button(text,fn,parent,cls){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;if(cls)b.className=cls;parent.append(b);return b}
function p(text,parent,cls){const e=document.createElement('p');e.textContent=text;if(cls)e.className=cls;parent.append(e);return e}
function current(){return birds[order[position]]}
function say(english){const synth=window.speechSynthesis;if(!synth){$('msg').textContent='此瀏覽器未支援語音播放。';return}const voices=synth.getVoices(),voice=voices.find(v=>english?/^en[-_]/i.test(v.lang):/zh[-_]HK|yue|cantonese/i.test(v.lang+' '+v.name));if(!english&&!voice){$('msg').textContent='未找到廣東話聲線。請在裝置語音設定安裝香港粵語聲線，再重新開啟網頁。';return}const u=new SpeechSynthesisUtterance(current()[english?1:0]);u.lang=english?'en-GB':'zh-HK';if(voice)u.voice=voice;u.rate=.85;u.onerror=()=>{$('msg').textContent='未能播放語音，請檢查裝置語音設定。'};synth.cancel();synth.speak(u)}
const activities = {
  match: {title: '相片配對', instruction: '根據鳥名，選出相符的相片。'},
  traits: {title: '特徵選擇題', instruction: '閱讀特徵，選出符合描述的雀鳥。'}
};

function renderActivity(id, bird, heading, content) {
  const activity = activities[mode];
  const question = Boolean(activity && !revealed);
  document.querySelector('.card').classList.toggle('question-only', question);
  document.querySelector('.library').hidden = mode !== 'learn';
  for (const name of Object.keys(activities)) {
    $(name).classList.toggle('active', mode === name);
    $(name).setAttribute('aria-pressed', String(mode === name));
  }
  if (!activity) return false;
  $('modeLabel').textContent = activity.instruction;
  $('field').textContent = activity.title;
  $('progress').textContent = '答對 ' + score + ' / 已答 ' + attempts;
  if (!question) return false;

  const matching = mode === 'match';
  heading.textContent = matching ? bird[0] + ' · ' + bird[1] : '這些特徵屬於哪種雀鳥？';
  p(matching ? activity.instruction : bird[2].split(bird[0]).join('這種雀鳥'), content, 'question-clue');
  const choices = document.createElement('div');
  choices.className = matching ? 'photo-choices' : 'options';
  content.append(choices);
  const names = new Set([bird[0]]);
  const alternatives = shuffle(order).filter(index => {
    const name = birds[index][0];
    if (names.has(name)) return false;
    names.add(name);
    return true;
  }).slice(0, 3);
  shuffle([id, ...alternatives]).forEach((index, slot) => {
    const label = '相片 ' + String.fromCharCode(65 + slot);
    const choice = button(matching ? label : birds[index][0], () => {
      if (answered) return;
      answered = revealed = true;
      attempts++;
      if (index === id) score++;
      render();
      $('msg').textContent = index === id ? '答對了！' : '正確答案是' + bird[0] + '。再看看相片和辨認筆記。';
    }, choices);
    if (matching) {
      const image = new Image();
      image.src = birds[index][3];
      image.alt = '';
      choice.prepend(image);
    }
  });
  return true;
}

for (const name of Object.keys(activities)) {
  $(name).onclick = () => {
    mode = name;
    score = attempts = position = 0;
    order = shuffle(order);
    move(0);
  };
}
$('size').onclick=()=>{window.speechSynthesis?.cancel();mode='size';render()};
function render(){
const isSize=mode==='size';
$('sizePanel').hidden=!isSize;
for(const selector of ['.meta','.card','.turn','.library'])document.querySelector(selector).hidden=isSize;
$('shuffle').hidden=isSize;
for(const name of ['learn','quiz','match','traits','size']){$(name).classList.toggle('active',mode===name);$(name).setAttribute('aria-pressed',String(mode===name))}
if(isSize)return;
const d=current(),id=order[position],hidden=!revealed;$('content').replaceChildren();$('msg').textContent='';$('pic').src=d[3];$('pic').alt=hidden?'待辨認的雀鳥相片':d[0]+' — '+d[1];$('photo').classList.toggle('challenge',mode==='quiz'&&hidden);const f=d[4]||[...(focus[id]||[50,50]),2.5];$('pic').style.objectPosition=mode==='quiz'&&hidden?`${f[0]}% ${f[1]}%`:'center';$('pic').style.transformOrigin=`${f[0]}% ${f[1]}%`;$('pic').style.transform=mode==='quiz'&&hidden?`scale(${f[2]||2.5})`:'none';$('tag').textContent='FIELD CARD / '+String(id+1).padStart(2,'0');$('photoLabel').textContent=mode==='quiz'&&hidden?'局部放大 · 你認得這個特徵嗎？':'觀察頭部、嘴喙、翅膀與尾羽';$('field').textContent=mode==='learn'?'OBSERVE & REMEMBER':'DETAIL DETECTIVE';$('count').textContent=`${position+1} / ${order.length}`;$('progress').textContent=mode==='quiz'?`答對 ${score} / 已答 ${attempts}`:`${birds.length} 張雀鳥圖卡`;$('modeLabel').textContent=mode==='learn'?'先觀察，再揭曉鳥名':'根據局部相片，選出正確鳥名';$('learn').classList.toggle('active',mode==='learn');$('quiz').classList.toggle('active',mode==='quiz');$('learn').setAttribute('aria-pressed',mode==='learn');$('quiz').setAttribute('aria-pressed',mode==='quiz');document.querySelector('.intro-note span').textContent=birds.length;const c=$('content'),h=document.createElement('h2');h.textContent=hidden?'這位雀鳥朋友是誰？':d[0];c.append(h);
if(renderActivity(id,d,h,c)){renderLibrary();return}
if(hidden&&mode==='learn'){p('先留意牠的羽色、嘴形和身體輪廓。心中有答案後，翻卡看看吧！',c,'hint');button('↻ 翻卡・揭曉鳥名',()=>{revealed=true;render()},c,'primary')}
else if(hidden){p('細看相片中的一個小細節，選出牠的名字。',c,'hint');const opts=document.createElement('div');opts.className='options';c.append(opts);shuffle([id,...shuffle(birds.map((_,j)=>j).filter(j=>j!==id)).slice(0,3)]).forEach(j=>{const b=button(birds[j][0],()=>{if(answered)return;answered=true;attempts++;const correct=j===id;if(correct)score++;revealed=true;render();$('msg').textContent=correct?'✓ 答對了！看看完整相片，再記住牠的特徵。':`再記住這個特徵：正確答案是「${d[0]}」。`},opts)});button('查看答案',()=>{if(!answered){attempts++;answered=true}revealed=true;render();$('msg').textContent='一起認識牠，下次再挑戰！'},c)}
else{p(d[1],c,'eng');const sounds=document.createElement('div');sounds.className='sound';c.append(sounds);button('◖)) 廣東話',()=>say(false),sounds);button('◖)) English',()=>say(true),sounds);const note=document.createElement('div');note.className='note';c.append(note);const strong=document.createElement('b');strong.textContent='辨認筆記';note.append(strong);p(d[2],note);if(mode==='learn')button('↻ 再看相片',()=>{revealed=false;render()},note)}renderLibrary()}
function renderLibrary(){const q=$('search').value.trim().toLowerCase();$('row').replaceChildren();birds.forEach((d,j)=>{if(!(d[0]+' '+d[1]).toLowerCase().includes(q))return;const b=button('',()=>{position=order.indexOf(j);revealed=false;answered=false;render();$('modeLabel').scrollIntoView({behavior:'smooth',block:'start'})},$('row'),'mini'+(j===order[position]?' selected':''));const im=new Image();im.src=d[3];im.alt='';im.loading='lazy';const text=document.createElement('div'),name=document.createElement('b'),en=document.createElement('small');name.textContent=d[0];en.textContent=d[1];text.append(name,en);b.append(im,text)});$('empty').hidden=$('row').children.length>0}
function move(n){window.speechSynthesis?.cancel();position=(position+n+order.length)%order.length;revealed=false;answered=false;render()}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);$('learn').onclick=()=>{mode='learn';revealed=false;answered=false;render()};$('quiz').onclick=()=>{mode='quiz';revealed=false;answered=false;score=0;attempts=0;order=shuffle(order);position=0;render()};$('shuffle').onclick=()=>{order=shuffle(order);position=0;revealed=false;answered=false;render()};$('search').oninput=renderLibrary;$('manage').onclick=()=>{$('status').textContent='';$('dlg').showModal()};$('close').onclick=()=>$('dlg').close();$('pic').onerror=()=>{$('msg').textContent='相片未能載入，請保留 assets 資料夾，或使用匯出的單一 HTML 遊戲。'};
document.addEventListener('keydown',e=>{if(mode==='size'||$('dlg').open||/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName))return;if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1);if(e.code==='Space'&&mode==='learn'){e.preventDefault();revealed=!revealed;render()}});
function encode(img){const canvas=document.createElement('canvas'),k=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.round(img.naturalWidth*k);canvas.height=Math.round(img.naturalHeight*k);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',.86)}
let previewURL; $('file').onchange=async()=>{if(previewURL)URL.revokeObjectURL(previewURL);const file=$('file').files[0];if(!file)return;previewURL=URL.createObjectURL(file);$('uploadPreview').src=previewURL;try{await $('uploadPreview').decode();$('uploadPreview').hidden=false;crop=[50,50,2.5];$('marker').hidden=true;$('status').textContent=''}catch{$('status').textContent='無法讀取相片，請選擇 JPG、PNG 或 WebP。'}};
$('uploadPreview').onclick=e=>{const r=e.target.getBoundingClientRect();crop[0]=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100));crop[1]=Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100));const box=$('cropPreview').getBoundingClientRect();$('marker').hidden=false;$('marker').style.left=(e.clientX-box.left)+'px';$('marker').style.top=(e.clientY-box.top)+'px'};
$('form').onsubmit=async e=>{e.preventDefault();try{const cn=$('cn').value.trim(),en=$('en').value.trim(),hint=$('hint').value.trim();if(!cn||!en||!hint)throw Error('請填寫名稱及辨認特徵。');await $('uploadPreview').decode();crop[2]=Number($('zoom').value);const d=[cn,en,hint,encode($('uploadPreview')),[...crop]],pending=extras.concat([d]);try{localStorage.setItem(storageKey,JSON.stringify(pending))}catch{throw Error('瀏覽器空間不足或不允許儲存，請先匯出現有遊戲，再使用較小相片。')}extras=pending;birds=SEED.concat(extras);order.push(birds.length-1);position=order.length-1;revealed=true;mode='learn';$('form').reset();$('uploadPreview').hidden=true;$('marker').hidden=true;$('dlg').close();render()}catch(err){$('status').textContent=err.message||'無法儲存，請檢查相片格式。'}};
$('download').onclick=async()=>{const b=$('download');b.disabled=true;$('status').textContent='正在製作包含所有相片的遊戲，請稍候…';try{const data=await Promise.all(birds.map(async d=>{if(d[3].startsWith('data:'))return d;const im=new Image();im.src=d[3];await im.decode();return [d[0],d[1],d[2],encode(im),d[4]]}));const html=document.documentElement.cloneNode(true);let sizeData=$('sizeImage').src;if(!sizeData.startsWith('data:')){const response=await fetch(sizeData);if(!response.ok)throw Error();const imageBlob=await response.blob();sizeData=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(imageBlob)})}html.querySelector('#sizeImage').src=sizeData;html.querySelector('#sizeOriginal').href=sizeData;html.querySelector('#dlg').removeAttribute('open');html.querySelector('#content').replaceChildren();html.querySelector('#row').replaceChildren();html.querySelector('#pic').removeAttribute('src');html.querySelector('#uploadPreview').removeAttribute('src');html.querySelector('#uploadPreview').hidden=true;html.querySelector('#marker').hidden=true;html.querySelector('#status').textContent='';html.querySelector('#download').disabled=false;html.querySelector('#form').reset();html.querySelector('script[src="birds.js"]')?.remove();html.querySelector('#inline-seed')?.remove();;const seed=document.createElement('script');seed.id='inline-seed';seed.textContent='const SEED = '+JSON.stringify(data).replace(/</g,'\\u003c')+';';(html.querySelector('script[src="app.js"]')||html.querySelector('#inline-app')).before(seed);const css=$('inline-style')?.textContent||await fetch('style.css').then(r=>{if(!r.ok)throw Error();return r.text()}),js=$('inline-app')?.textContent||await fetch('app.js').then(r=>{if(!r.ok)throw Error();return r.text()});const style=document.createElement('style');style.id='inline-style';style.textContent=css;(html.querySelector('link[rel=stylesheet]')||html.querySelector('#inline-style')).replaceWith(style);const script=document.createElement('script');script.id='inline-app';script.textContent=js;(html.querySelector('script[src="app.js"]')||html.querySelector('#inline-app')).replaceWith(script);html.querySelector('footer a').href='data:text/plain;charset=utf-8,'+encodeURIComponent(document.querySelector('a[href^="data:text/plain"]')?decodeURIComponent(document.querySelector('a[href^="data:text/plain"]').href.split(',').slice(1).join(',')):await fetch('credits.txt').then(r=>r.text()));const blob=new Blob(['<!doctype html>'+html.outerHTML],{type:'text/html;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='香港雀鳥Flash卡遊戲.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);$('status').textContent='已匯出遊戲。請將下載的 HTML 檔分享給學生。'}catch{$('status').textContent='匯出失敗，請透過本機網頁伺服器開啟，或使用已提供的單檔版遊戲。'}finally{b.disabled=false}};
window.speechSynthesis?.getVoices();render();
