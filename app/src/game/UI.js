import { Sound } from './Sound.js';
import { lane } from './Valley.js';

const el=id=>document.getElementById(id);
const each=(selector,fn)=>document.querySelectorAll(selector).forEach(fn);
const titles={rooms:'Multiplayer',guide:'How to play',settings:'Settings','pause-panel':'Paused'};
const preferences='heralds:preferences';
const colors=['#ffd375','#6deaff','#ff7988','#da98ff'];
function label(id,value) {
  if (el(id).textContent!==value) el(id).textContent=value;
}
function tool(id,icon,title) {
  const button=el(id);
  button.querySelector('use').setAttribute('href',`#${icon}`);
  button.title=title;
  button.setAttribute('aria-label',title);
}

function readSettings() {
  let stored;
  try { stored=JSON.parse(localStorage.getItem(preferences)); } catch { /* private browsing */ }
  return {
    volume:Number.isFinite(stored?.volume) ? stored.volume : 62,
    muted:!!stored?.muted,
    reduced:stored?.reduced ?? matchMedia('(prefers-reduced-motion: reduce)').matches,
    quality:['high','low'].includes(stored?.quality) ? stored.quality : 'auto',
  };
}

export class UI {
  constructor() {
    this.panel=null;
    this.settings=readSettings();
    this.sound=new Sound();
    this.map=el('map').getContext('2d');
    this.syncSettings();
    window.addEventListener('pointerdown',()=>this.sound.unlock(),{passive:true});
    window.addEventListener('keydown',()=>this.sound.unlock());
    window.addEventListener('click',e=>{
      if (e.target.closest('button:not(#burst,#surge)')) this.sound.select();
    });
  }

  bind(game) {
    this.game=game;
    el('solo').onclick=()=>this.play('solo');
    el('multi').onclick=()=>this.open('rooms');
    el('host').onclick=()=>this.play('host');
    el('join').onsubmit=e=>{e.preventDefault();this.play('join');};
    el('view').onclick=()=>{el('home').hidden=true;el('return').hidden=false;};
    el('return').onclick=()=>this.back();
    el('pause').onclick=()=>this.open('pause-panel');
    el('resume').onclick=()=>this.enter();
    el('restart').onclick=()=>game.restart();
    el('quit').onclick=()=>game.title();
    el('close').onclick=()=>this.back();
    el('panel').oncancel=e=>{e.preventDefault();this.back();};
    each('[data-back]',button=>button.onclick=()=>this.back());
    each('[data-panel]',button=>button.onclick=()=>this.open(button.dataset.panel));
    each('[data-copy]',button=>button.onclick=()=>this.copyLink());
    el('sound').onclick=()=>{
      this.settings.muted=!this.settings.muted;
      if (!this.settings.muted && !this.settings.volume) this.settings.volume=50;
      this.syncSettings();
    };
    el('volume-range').oninput=e=>{
      this.settings.volume=Number(e.target.value);
      this.settings.muted=!this.settings.volume;
      this.syncSettings();
    };
    el('quality').onchange=e=>{
      this.settings.quality=e.target.value;
      game.resize();
      this.syncSettings();
    };
    el('reduced').onchange=e=>{
      this.settings.reduced=e.target.checked;
      this.syncSettings();
    };
    el('fullscreen').hidden=!document.fullscreenEnabled;
    document.onfullscreenchange=()=>{
      const active=!!document.fullscreenElement;
      tool('fullscreen',active ? 'shrink' : 'expand',active ? 'Exit fullscreen' : 'Enter fullscreen');
    };
    el('fullscreen').onclick=async()=>{
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch { this.notify('Fullscreen is unavailable in this window.'); }
    };
    label('total',String(game.sim.plots.length));
    el('loading').hidden=true;
    this.title();
    const invite=location.hash.match(/^#join=([A-Z0-9]{6})$/i);
    if (invite) {
      el('friend-code').value=invite[1].toUpperCase();
      this.open('rooms');
      history.replaceState(null,'',location.pathname+location.search);
    }
  }

  syncSettings() {
    const {volume,muted,reduced,quality}=this.settings;
    this.sound.setVolume(muted ? 0 : volume/100);
    tool('sound',muted ? 'mute' : 'volume',muted ? 'Enable sound' : 'Mute sound');
    el('volume-range').value=muted ? 0 : volume;
    label('percent',`${muted ? 0 : volume}%`);
    el('quality').value=quality;
    el('reduced').checked=reduced;
    try { localStorage.setItem(preferences,JSON.stringify(this.settings)); } catch { /* session only */ }
  }

  async play(mode) {
    if (mode==='solo') return this.game.play(mode);
    this.busy(true);
    label('network',mode==='host' ? 'Creating a room…' : 'Connecting to the host…');
    try {
      await this.game.play(mode,el('friend-code').value);
    } catch (error) {
      label('network',error.message);
      this.busy(false);
    }
  }

  busy(locked) {
    each('#rooms button, #rooms input',button=>button.disabled=locked);
  }

  open(id) {
    this.panel=id;
    this.game.controls.enabled=false;
    this.game.controls.release();
    this.sound.setPaused(!this.game.room && this.game.playing);
    el('home').hidden=el('hud').hidden=true;
    label('panel-note','');
    label('network','');
    each('#panel section',section=>section.hidden=section.id!==id);
    if (id==='pause-panel') {
      const {room,complete}=this.game;
      el('live-note').hidden=!room;
      el('restart').hidden=!!room?.slot;
      label('quit',!room ? 'Main menu' : room.slot===0 ? 'End room' : 'Leave room');
      label('heading',complete ? 'Valley reborn' : room ? 'Room menu' : 'Paused');
    } else label('heading',titles[id]);
    el('panel').showModal();
    el('panel').scrollTop=0;
    el(id).querySelector('button:not([hidden]), input')?.focus({preventScroll:true});
  }

  close() {
    this.panel=null;
    this.busy(false);
    el('panel').close();
    el('return').hidden=true;
    this.sound.setPaused(document.hidden);
  }

  back() {
    if (this.panel==='rooms' && this.game.room) return this.game.title();
    if (!this.game.playing) return this.title();
    if (this.panel==='pause-panel') return this.enter();
    this.open('pause-panel');
  }

  title() {
    this.close();
    this.game.controls.enabled=false;
    el('home').hidden=false;
    el('hud').hidden=true;
  }

  enter() {
    this.close();
    el('home').hidden=true;
    el('hud').hidden=false;
    document.activeElement?.blur();
    this.game.controls.enabled=true;
    this.roomCount=-1;
    this.lastMap=-1;
    this.hud(this.game);
  }

  victory() {
    this.notify('Valley reborn · All structures reclaimed',6000);
  }

  toggleHUD() {
    if (this.game.playing && !this.panel) el('hud').hidden=!el('hud').hidden;
  }

  async copyLink() {
    const url=new URL(location.href);
    url.hash=`join=${this.game.room.code}`;
    try {
      await navigator.clipboard.writeText(url.href);
      this.notify('Invite link copied');
    } catch {
      this.notify(`Share room code ${this.game.room?.code ?? ''}`);
    }
  }

  notify(text,ms=3200) {
    const id=this.panel ? 'panel-note' : 'notice';
    clearTimeout(this.timer);
    label('notice','');
    label(id,text);
    this.timer=setTimeout(()=>label(id,''),ms);
  }

  hud(game) {
    const {sim,room}=game;
    const count=room?.count ?? 0;
    if (count!==this.roomCount) {
      this.roomCount=count;
      each('[data-copy]',button=>button.hidden=!room);
      each('.players',span=>span.textContent=`${count}/4`);
      each('.code',span=>span.textContent=room?.code ?? '');
    }
    if (this.panel || el('hud').hidden) return;
    label('power',`${Math.round(sim.player.power)}%`);
    el('fill').style.transform=`scaleX(${sim.player.power/100})`;
    label('score',String(sim.destroyed));
    const cd=Math.ceil(Math.max(sim.wait,sim.suppressed));
    label('ability',cd ? `Rupture · ${cd}s` : 'Rupture');
    el('ability').classList.toggle('charging',!!cd);
    label('burst-text',cd ? `${cd}s` : 'Rupture');
    el('burst').disabled=!!cd;
    let status='';
    if (sim.suppressed) status=`Storm suppressed · ${Math.ceil(sim.suppressed)}s`;
    else if (game.jets.timer<2.5 || game.jets.timer>29) status='Seeding jet inbound';
    else if (sim.atEdge) status='Valley boundary';
    label('warning',status);
    if (game.time-this.lastMap>.1) {
      this.lastMap=game.time;
      this.radar(game);
    }
  }

  radar({sim,room,peers,camera}) {
    const c=this.map;
    const circle=(x,y,r)=>{
      c.beginPath();
      c.arc(x,y,r,0,2*Math.PI);
    };
    c.clearRect(0,0,328,328);
    c.save();
    c.translate(164,164);
    c.rotate(camera.yaw);
    circle(0,0,157);
    c.fillStyle='rgba(7,14,21,.77)';
    c.fill();
    c.strokeStyle='#d8b678aa';
    c.lineWidth=2;
    c.stroke();
    circle(0,0,151);
    c.stroke();
    c.scale(.769,.769);
    c.strokeStyle='#eef0eb38';
    c.beginPath();
    for (const x of [-104,-49,0,49,104]) {
      if (x) { c.moveTo(x,-138); c.lineTo(x,138); }
      c.moveTo(-138,x); c.lineTo(138,x);
    }
    c.moveTo(lane(-138),-138);
    for (let i=-130;i<=138;i+=4) c.lineTo(lane(i),i);
    c.stroke();
    for (const plot of sim.plots) {
      c.fillStyle=plot.stage===2 ? '#604133' : '#f8e4c1';
      c.fillRect(plot.x-2.8,plot.z-2.8,5.6,5.6);
    }
    const dot=(p,slot)=>{
      circle(p.x,p.z,10);
      c.fillStyle=colors[slot];
      c.strokeStyle='#0a0c12';
      c.lineWidth=3;
      c.fill();
      c.stroke();
    };
    peers.forEach(dot);
    dot(sim.player,room?.slot ?? 0);
    const p=sim.player;
    c.translate(p.x,p.z);
    c.rotate(-camera.yaw);
    c.fillStyle='white';
    c.beginPath();c.moveTo(0,-22);c.lineTo(-8,-12);c.lineTo(8,-12);c.fill();
    c.restore();
  }
}
