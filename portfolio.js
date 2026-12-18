// A version switch jumps to the same decision rather than the same elapsed second.
const footage = {
  "list-after": {
    file: "media/list-after.mp4", points: [0, 4.25, 8.417],
    scenes: [
      ["Start on the list", "“Welcome email: Off” sits beside the button for a one-time email."],
      ["Review the AI draft", "Constant Contact’s AI drafts the greeting. It stays off while you review or edit it."],
      ["Turn it on", "The panel explains who gets the email. Close it and the list still shows On."]
    ]
  },
  "list-before": {
    file: "media/list-before.mp4", points: [0, 11.667, 24.667],
    scenes: [
      ["Find the template", "Leave the dashboard for Automations and look for “Added to specific list.”"],
      ["Build the email", "Choose the list, find the email step on the path, then pick a design and save it."],
      ["Activate the path", "Return to the builder and select Activate. A separate reporting page confirms it’s active."]
    ]
  },
  "cart-after": {
    file: "media/cart-after.mp4", points: [0, 6.167, 14.958],
    scenes: [
      ["Preview on the store page", "The recovery card opens a preview inside Constant Contact’s Shopify integration."],
      ["Check the reminders", "Review both messages, their timing, and the rule that cancels a follow-up after purchase."],
      ["Turn on or disable", "The status changes to Active and the same panel offers a way to stop both emails."]
    ]
  },
  "cart-before": {
    file: "media/cart-before.mp4", points: [0, 14.75, 22.542],
    scenes: [
      ["Leave the integration", "“Automate your outreach” opens Automations. Look through templates for “Abandoned cart: Basic.”"],
      ["Read the path", "Trace the trigger, two delays, and two emails to work out what a shopper will receive."],
      ["Activate the path", "Check the builder, activate the path, and look for confirmation on the reporting page."]
    ]
  }
};
const pages=[...document.querySelectorAll('[data-page]')];
const titles={'work':'Richard LaConte — Design Engineer','about':'About — Richard LaConte','welcome-email':'Welcome email — Richard LaConte','cart-recovery':'Cart recovery — Richard LaConte'};
const main=document.querySelector('main');
const singleFile = document.getElementById('offline-media');
const sources = singleFile ? JSON.parse(singleFile.textContent) : null;
const cache = new Map();
function resource(path,type){
  if(!sources) return path;
  if(!cache.has(path)){
    const data=atob(sources[path]);
    const bytes=new Uint8Array(data.length);
    for(let j=0;j<data.length;j++) bytes[j]=data.charCodeAt(j);
    cache.set(path,URL.createObjectURL(new Blob([bytes],{type})));
  }
  return cache.get(path);
}
const resume=document.querySelector('.resume');
if(sources) resume.href=resource(resume.getAttribute('href'),'application/pdf');

function mountPlayer(root) {
  const name=root.dataset.study;
  root.append(document.getElementById('walk').content.cloneNode(true));
  const video=root.querySelector('video'), navigate=root.querySelector('.chapters');
  const modes=Array.from(root.querySelectorAll('[data-mode]'));
  const note=root.querySelector('.demo-note'), status=root.querySelector('.sr');
  let data,mode,scene=0,loading=0;
  function current(n) {
    scene=n;
    [...navigate.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===scene)));
  }
  function seek(n,play) {
    current(n);
    video.currentTime=data.points[n]+.06;
    if(play)video.play().catch(()=>{});
  }
  function choose(version) {
    if(version===mode)return;
    const wasPlaying=!video.paused&&!video.ended;
    const id=++loading;
    mode=version;
    video.pause();
    data=footage[name+'-'+version];
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    const versionLabel=version==='before'?'Before':'After';
    video.setAttribute('aria-label',(name==='list'?'Welcome email':'Cart recovery')+' — '+versionLabel+', edited screen recording without audio');
    navigate.id='steps-'+name;
    video.setAttribute('aria-describedby',navigate.id);
    navigate.replaceChildren();
    data.scenes.forEach(([title,desc],i)=>{
      const button=document.createElement('button');
      button.innerHTML='<span class="num">0'+(i+1)+'</span><span><strong>'+title+'</strong><span class="description">'+desc+'</span></span>';
      button.addEventListener('click',()=>seek(i,true));
      navigate.append(button);
    });
    current(scene);
    const selected=scene;
    video.onloadedmetadata=()=>{
      if(loading!==id)return;
      if(selected)video.currentTime=data.points[selected]+.06;
    };
    video.src=resource(data.file,'video/mp4');
    video.preload='auto';
    video.load();
    if(wasPlaying)video.play().catch(()=>{});
    status.textContent=versionLabel+'. '+data.scenes[scene][0]+'. '+data.scenes[scene][1];
    note.textContent=(name==='cart'&&version==='after'?'Early prototype with sample data. ':'')+'Silent excerpts edited for clarity. Switch versions to compare the same decision.';
  }
  modes.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.mode)));
  video.addEventListener('timeupdate',()=>{
    if(video.readyState<2||video.seeking)return;
    const n=video.currentTime>=data.points[2]?2:video.currentTime>=data.points[1]?1:0;
    if(n!==scene)current(n);
  });
  video.addEventListener('error',()=>{note.textContent='This recording could not load. The three steps describe each interaction.'});
  choose('after');
}
function route(reset) {
  const hash=location.hash.slice(1);
  const key=Object.hasOwn(titles,hash)?hash:'work';
  document.querySelectorAll('video').forEach(v=>v.pause());
  for(const p of pages) {
    p.hidden=key!==p.dataset.page;
    if(!p.hidden) {
      const root=p.querySelector('.walkthrough');
      if(root&&!root.childElementCount)mountPlayer(root);
    }
  }
  document.title=titles[key];
  document.querySelectorAll('.mast nav a').forEach(a=>a.removeAttribute('aria-current'));
  document.querySelector(key==='about'?'.about-link':'.work-link').setAttribute('aria-current',key==='work'||key==='about'?'page':'location');
  if(reset){main.focus({preventScroll:true});window.scrollTo(0,0);}
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView()});
window.addEventListener('hashchange',()=>route(true));
route(false);

// These two small examples run locally. They have no connection to a live store or contact list.
const welcome=document.querySelector('#welcome');
welcome.addEventListener('click',()=>{
  const enabled=welcome.getAttribute('aria-checked')!=='true';
  welcome.setAttribute('aria-checked',String(enabled));
  welcome.querySelector('b').textContent=enabled?'Welcome email is on':'Welcome email is off';
  document.getElementById('switch-copy').textContent=enabled
    ? 'Automatically sent when new contacts join this list.'
    : 'New contacts who join this list will not receive a welcome email.';
});
const purchased=document.querySelector('#purchased'),second=document.querySelector('#second');
function updateSchedule() {
  const bought=purchased.checked;
  second.querySelector('strong').textContent=bought?'Second reminder canceled':'Second reminder';
  second.querySelector('small').textContent=bought?'The shopper already bought the item. No further email goes out.':'Twenty hours after the first email.';
  second.classList.toggle('skip-reminder',bought);
}
purchased.addEventListener('change',updateSchedule);
updateSchedule();
