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
const titles={'work':'Richard LaConte, design engineer','about':'About Richard LaConte','welcome-email':'Welcome email, by Richard LaConte','cart-recovery':'Cart recovery, by Richard LaConte','velocitime':'Velocitime, by Richard LaConte'};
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
    video.setAttribute('aria-label',(name==='list'?'Welcome email':'Cart recovery')+', '+versionLabel+', edited screen recording without audio');
    navigate.id='steps-'+name;
    video.setAttribute('aria-describedby',navigate.id);
    navigate.replaceChildren();
    data.scenes.forEach(([title,desc],i)=>{
      const button=document.createElement('button');
      button.innerHTML='<span class="num">'+(i+1)+'</span><span><strong>'+title+'</strong><span class="description">'+desc+'</span></span>';
      button.addEventListener('click',()=>seek(i,true));
      navigate.append(button);
    });
    current(scene);
    const selected=scene;
    video.onloadedmetadata=()=>{
      if(loading!==id)return;
      if(selected)video.currentTime=data.points[selected]+.06;
    };
    video.dataset.src=data.file;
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
  root.querySelector('.enlarge').addEventListener('click',()=>enlarge(video));
  choose(root.dataset.start||'after');
}
// The larger view, for phones. Where the action is in each recording: [seconds, how far across].
const action={
  'media/list-after.mp4':[[0,.75],[4.25,.5],[12.6,.75]],
  'media/list-before.mp4':[[0,.25],[3,.5],[5.2,.35],[10.6,.5],[14.6,.7],[18.4,.5],[24.4,.75],[28,.3]],
  'media/cart-after.mp4':[[0,.3],[12.2,.7],[14.4,.3]],
  'media/cart-before.mp4':[[0,.3],[1.2,.75],[2.8,.6],[6.2,.3],[14.4,.65],[19.6,.75]]
};
const viewer=document.querySelector('.viewer'),stage=viewer.querySelector('.viewer-stage');
const zoomButton=viewer.querySelector('.viewer-zoom'),playButton=viewer.querySelector('.viewer-play');
const upright=matchMedia('(orientation: portrait)'),calm=matchMedia('(prefers-reduced-motion: reduce)');
let shown,origin,wasPlaying,follow;
function lookAt(across,smooth) {
  stage.scrollTo({left:across*stage.scrollWidth-stage.clientWidth/2,behavior:smooth&&!calm.matches?'smooth':'instant'});
}
function zoom(on) {
  viewer.toggleAttribute('data-zoomed',on);
  zoomButton.textContent=on?'Show all':'Zoom in';
  viewer.querySelector('.viewer-hint').textContent=on?'Swipe to look around, or turn your phone to see it all.':'Turn your phone sideways to make it bigger.';
  follow=null;
  if(on)shown.localName==='video'?track():lookAt(0);
}
// While a recording is zoomed in, the view moves with it until the visitor takes over.
function track() {
  if(follow===false||!viewer.hasAttribute('data-zoomed'))return;
  const [,across]=action[origin.dataset.src].findLast(([from])=>shown.currentTime>=from);
  if(across===follow)return;
  lookAt(across,follow!==null);
  follow=across;
}
function enlarge(source) {
  const isVideo=source.localName==='video';
  origin=source;
  shown=document.createElement(isVideo?'video':'img');
  if(isVideo){
    wasPlaying=!source.paused;
    source.pause();
    Object.assign(shown,{muted:true,loop:true,playsInline:true,poster:source.poster});
    shown.setAttribute('aria-label',source.getAttribute('aria-label'));
    const label=()=>{playButton.textContent=shown.paused?'Play':'Pause'};
    shown.addEventListener('play',label);
    shown.addEventListener('pause',label);
    shown.addEventListener('timeupdate',track);
    const from=source.currentTime;
    shown.addEventListener('loadedmetadata',()=>{shown.currentTime=from},{once:true});
    shown.src=resource(source.dataset.src,'video/mp4');
    label();
    if(wasPlaying||!calm.matches)shown.play().catch(()=>{});
  }else{
    shown.src=source.currentSrc||source.src;
    shown.alt=source.alt;
  }
  shown.style.setProperty('--ratio',isVideo?2048/1056:source.getAttribute('width')/source.getAttribute('height'));
  playButton.hidden=!isVideo;
  stage.replaceChildren(shown);
  viewer.setAttribute('aria-label',isVideo?'Recording':'Screenshot');
  viewer.showModal();
  viewer.querySelector('.viewer-close').focus();
  zoom(upright.matches);
  // The phone's Back button closes the view instead of leaving the page.
  history.pushState({viewer:true},'');
}
for(const type of ['pointerdown','wheel','keydown'])stage.addEventListener(type,()=>{follow=false},{passive:true});
zoomButton.addEventListener('click',()=>zoom(!viewer.hasAttribute('data-zoomed')));
playButton.addEventListener('click',()=>{if(shown.paused)shown.play().catch(()=>{});else shown.pause()});
viewer.querySelector('.viewer-close').addEventListener('click',()=>viewer.close());
upright.addEventListener('change',()=>{if(viewer.open)zoom(upright.matches)});
window.addEventListener('popstate',()=>{if(viewer.open)viewer.close()});
viewer.addEventListener('close',()=>{
  if(shown.localName==='video'){
    if(origin.src)origin.currentTime=shown.currentTime;
    shown.pause();
    if(wasPlaying)origin.play().catch(()=>{});
  }
  stage.replaceChildren();
  if(history.state?.viewer)history.back();
});
document.querySelectorAll('.recording>video,.recording>img,.shot:not(.small)>img').forEach(source=>{
  const button=document.createElement('button');
  button.type='button';
  button.className='enlarge';
  button.textContent='View larger';
  button.addEventListener('click',()=>enlarge(source));
  (source.localName==='video'?source.parentElement.querySelector('.playback'):source).after(button);
  // On the homepage a tap on the picture opens the case study, so only the button enlarges there.
  if(source.closest('.shot'))source.addEventListener('click',()=>{if(button.offsetParent)enlarge(source)});
});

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
document.querySelectorAll('[data-welcome]').forEach(control=>{
  control.addEventListener('click',()=>{
    const enabled=control.getAttribute('aria-checked')!=='true';
    control.setAttribute('aria-checked',String(enabled));
    control.querySelector('b').textContent=enabled?'Welcome email is on':'Welcome email is off';
    control.querySelector('small').textContent=enabled
      ? 'Automatically sent when new contacts join this list.'
      : 'New contacts who join this list will not receive a welcome email.';
  });
});
function stopRule(checkbox,reminder,title,copy) {
  const heading=reminder.querySelector('strong,b'),detail=reminder.querySelector('small');
  const original=[heading.textContent,detail.textContent];
  const update=()=>{
    [heading.textContent,detail.textContent]=checkbox.checked?[title,copy]:original;
    reminder.classList.toggle('skip-reminder',checkbox.checked);
  };
  checkbox.addEventListener('change',update);
  update();
}
stopRule(document.querySelector('#purchased'),document.querySelector('#second'),'Second reminder canceled','The shopper already bought the item. No further email goes out.');

// Homepage recordings load and play only while they're on screen.
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.recording:not(.still)').forEach(box=>{
  const video=box.querySelector('video'),button=box.querySelector('.playback');
  const name=button.getAttribute('aria-label').replace('Play ','');
  let wanted=!still;
  const play=()=>{
    if(viewer.open)return;
    if(!video.src)video.src=resource(video.dataset.src,'video/mp4');
    video.play().catch(()=>{});
  };
  const label=()=>{
    const text=video.paused?'Play':'Pause';
    button.textContent=text;
    button.setAttribute('aria-label',text+' '+name);
  };
  video.addEventListener('play',label);
  video.addEventListener('pause',label);
  button.addEventListener('click',()=>{
    wanted=video.paused;
    if(wanted)play();else video.pause();
  });
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)video.pause();
    else if(wanted)play();
  },{threshold:.4}).observe(box);
});
document.querySelectorAll('[name=palette]').forEach(input=>{
  const apply=()=>{if(input.checked)document.documentElement.dataset.palette=input.value};
  input.addEventListener('change',apply);
  apply();
});

// The typed bar from the Velocitime redesign. Names match from the start of any word.
const typed=document.querySelector('#typed');
const projectNames=['Harbor Point','County Office','Elm Street','North Park'];
const workTypes=['Design','Permitting','Construction'];
const dayNames=['Today','Yesterday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function readEntry(text) {
  let minutes=null,project=null,work=null,day=null;
  const rest=[];
  for(const word of text.toLowerCase().split(/\s+/).filter(Boolean)) {
    const clock=word.match(/^(\d{1,2}):([0-5]\d)$/),amount=word.match(/^(\d+(?:\.\d+)?|\.\d+)(h|hr|hrs|m|min|mins)?$/);
    if(minutes===null&&clock){minutes=+clock[1]*60+ +clock[2];continue;}
    if(minutes===null&&amount){minutes=Math.round(+amount[1]*(amount[2]&&amount[2][0]==='m'?1:60));continue;}
    const starts=name=>word.length>1&&name.toLowerCase().startsWith(word);
    if(project&&project.toLowerCase().split(' ').some(part=>part===word))continue;
    const foundDay=!day&&word.length>2&&dayNames.find(starts);
    if(foundDay){day=foundDay;continue;}
    const foundProject=!project&&word.length>2&&projectNames.find(name=>name.split(' ').some(starts));
    if(foundProject){project=foundProject;continue;}
    const foundWork=!work&&word.length>2&&workTypes.find(starts);
    if(foundWork){work=foundWork;continue;}
    rest.push(word);
  }
  return {minutes,project,work:work||'Design',day:day||'Today',rest:rest.join(' ')};
}
const duration=minutes=>Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0');
function node(tag,text,className) {
  const element=document.createElement(tag);
  if(text)element.textContent=text;
  if(className)element.className=className;
  return element;
}
{
  const input=typed.querySelector('input'),save=typed.querySelector('[type=submit]');
  const result=typed.querySelector('.typed-result'),saved=document.querySelector('.typed-saved');
  let entry=null;
  const read=()=>{
    entry=null;
    result.replaceChildren();
    const text=input.value.trim();
    if(text) {
      const found=readEntry(text);
      if(!found.project&&found.rest) {
        result.append(node('p','No project matches “'+found.rest+'”.'+(found.minutes?' The '+duration(found.minutes)+' is kept.':'')+' Pick one:'));
        const choices=node('div','','typed-examples');
        projectNames.forEach(name=>{
          const choice=node('button',name);
          choice.type='button';
          choice.addEventListener('click',()=>{
            input.value=[found.minutes?duration(found.minutes):'',name,found.work,found.day].filter(Boolean).join(' ').toLowerCase();
            read();
            input.focus();
          });
          choices.append(choice);
        });
        result.append(choices);
      } else if(!found.project)result.append(node('p','Now add a project.'));
      else if(!found.minutes)result.append(node('p','Now add a duration, like 1.5, 1:30, or 90m.'));
      else {
        entry=found;
        const list=node('dl');
        [['Duration',duration(found.minutes)],['Project',found.project],['Work type',found.work],['Day',found.day],['Note',found.rest]].forEach(([name,value])=>{
          if(!value)return;
          const item=node('div');
          item.append(node('dt',name),node('dd',value));
          list.append(item);
        });
        result.append(list);
        if(found.minutes>720)result.append(node('p','That’s more than 12 hours in one entry. You can still save it.'));
      }
    }
    save.disabled=!entry;
  };
  input.addEventListener('input',read);
  typed.querySelectorAll('.typed-row~.typed-examples button').forEach(button=>button.addEventListener('click',()=>{input.value=button.textContent;read();input.focus();}));
  typed.addEventListener('submit',event=>{
    event.preventDefault();
    if(!entry)return;
    const item=node('li'),undo=node('button','Undo');
    const text=duration(entry.minutes)+' on '+entry.project+', '+entry.work+', '+entry.day.toLowerCase().replace(/^(?!today|yesterday)./,letter=>letter.toUpperCase());
    undo.type='button';
    undo.setAttribute('aria-label','Undo '+text);
    undo.addEventListener('click',()=>{item.remove();input.focus();});
    item.append(node('span',text),undo);
    saved.prepend(item);
    input.value='';
    read();
    result.append(node('p','Saved.'));
    input.focus();
  });
}
