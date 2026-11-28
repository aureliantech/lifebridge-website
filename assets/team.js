/* LifeBridge team pages: who is signed in and who is on the list. */
(function(w){
  var PK='lifebridge-team-people', MK='lifebridge-team-me';
  function people(){
    var p=[{name:'Nate Korpi',email:'pastor@lifebridgeic.com',role:'admin'}];
    try{var j=JSON.parse(localStorage.getItem(PK)||'null'); if(Array.isArray(j)&&j.length&&j.every(function(x){return x&&typeof x.name==='string'&&typeof x.email==='string'})&&j.some(function(x){return x.role==='admin'})) p=j.slice(0,100)}catch(e){}
    return p;
  }
  function find(e){e=String(e||'').trim().toLowerCase();return people().filter(function(p){return p.email===e})[0]||null}
  function me(){var e='';try{e=localStorage.getItem(MK)||''}catch(x){}return e?find(e):null}
  var VK='lifebridge-team-tasks';
  function tasks(){var o={};try{var j=JSON.parse(localStorage.getItem(VK)||'null'); if(j&&typeof j==='object') Object.keys(j).forEach(function(k){if(/^vol\.[\w.]+$/.test(k)&&typeof j[k]==='string') o[k]=j[k].slice(0,500)})}catch(e){} return o}
  // every N weeks, and for weekly tasks the weekday they become due (0 = Sunday)
  var SCHED={g1:[1],g2:[6],g3:[13],g4:[4],s1:[1],s2:[1],e1:[1,4],u1:[1,0],l1:[4]};
  function dueCount(){
    var log=[],S=tasks(),D=86400000,n=0;
    try{var j=JSON.parse(localStorage.getItem('lifebridge-volunteer')||'null'); if(j&&Array.isArray(j.log)) log=j.log}catch(e){}
    var dn=function(ts){return Math.floor((ts-5*3600000)/D)}, today=dn(Date.now()), wd=((today+4)%7+7)%7, ws=today-wd;
    Object.keys(SCHED).forEach(function(id){
      if(S['vol.'+id+'.on']==='off') return;
      var ev=parseInt(S['vol.'+id+'.every'],10); if(!(ev>=1&&ev<=52)) ev=SCHED[id][0];
      var last=null; for(var i=log.length-1;i>=0;i--) if(log[i]&&log[i].t===id&&typeof log[i].at==='number'){last=log[i].at;break}
      if(ev===1){ if(last!==null&&dn(last)>=ws) return; if(SCHED[id][1]!=null&&wd<SCHED[id][1]) return; n++; }
      else if(last===null||today>=dn(last)+ev*7) n++;
    });
    return n;
  }
  w.Team={
    dueCount:dueCount,
    tasks:tasks, saveTasks:function(o){try{localStorage.setItem(VK,JSON.stringify(o))}catch(e){}},
    people:people, find:find, me:me,
    save:function(p){try{localStorage.setItem(PK,JSON.stringify(p))}catch(e){}},
    signIn:function(e){try{localStorage.setItem(MK,String(e).trim().toLowerCase())}catch(x){}},
    signOut:function(home){try{localStorage.removeItem(MK)}catch(x){} location.href=home},
    first:function(p){return p?p.name.split(' ')[0]:''},
    // Sends anyone who is not signed in (or not an admin, where that is needed) back to the team page.
    guard:function(home,admin){var m=me(); if(!m){location.replace(home);return null} if(admin&&m.role!=='admin'){location.replace(home);return null} return m},
    // Draws the header: tabs for the pages this person can open, and a button with their name that holds Sign out.
    head:function(m,home,cur){
      var d=document, nav=d.getElementById('tnav'), ac=d.getElementById('tac'); if(!nav||!ac) return;
      var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
      var tabs=[['tasks','Volunteer tasks',home+'../volunteer/']]; if(m.role==='admin') tabs.unshift(['site','Update the website',home+'../admin/'],['people','Manage volunteers',home+'#people']);
      nav.innerHTML=tabs.map(function(x){return '<a href="'+x[2]+'"'+(x[0]===cur?' aria-current="page"':'')+'>'+x[1]+'</a>'}).join(''); nav.hidden=false; var on=nav.querySelector('[aria-current]'); if(on) nav.scrollLeft=Math.max(0,on.offsetLeft-nav.offsetLeft-10);
      var ini=m.name.split(/\s+/).filter(Boolean).slice(0,2).map(function(x){return x[0].toUpperCase()}).join('');
      if(!ac.firstChild){
        ac.innerHTML='<button type="button" class="t-acb" aria-haspopup="true" aria-expanded="false" aria-label="Your account"><span class="t-av">'+esc(ini)+'</span><span class="nm">'+esc(w.Team.first(m))+'</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>'+
          '<div class="t-mn" hidden><div class="t-mn-me"><span class="t-av lg">'+esc(ini)+'</span><div><b>'+esc(m.name)+'</b><small>'+esc(m.email)+'</small><i>'+(m.role==='admin'?'Admin':'Volunteer')+'</i></div></div><button type="button" class="t-mn-i" data-out>Sign out</button></div>';
        var b=ac.querySelector('.t-acb'), mn=ac.querySelector('.t-mn'), set=function(o){b.setAttribute('aria-expanded',o); mn.hidden=!o};
        b.addEventListener('click',function(){set(mn.hidden)});
        d.addEventListener('click',function(e){ if(!ac.contains(e.target)) set(false) });
        d.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!mn.hidden){ set(false); b.focus() } });
        ac.querySelector('[data-out]').addEventListener('click',function(){w.Team.signOut(home)});
      }
      ac.hidden=false;
    }
  };
})(window);
