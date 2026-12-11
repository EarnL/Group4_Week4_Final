window.createPortalHeader=function({api,escapeHtml:e,navigate,currentUser,onOpenNotification}){
 const $=s=>document.querySelector(s);let data={notifications:[],unread:0},generation=0,lastWidth=window.innerWidth,openingNotif=false;
 const todayLabel=()=>new Date().toLocaleDateString('en-PH',{timeZone:'Asia/Manila',weekday:'short',month:'short',day:'numeric'})+' · PHT';
 function identity(){const u=currentUser(),photo=u.avatar&&u.avatar!=='/images/default-avatar.png';return `<span class="header-avatar">${photo?`<img src="${e(u.avatar)}" alt="Your profile photo" data-fallback-next="true">`:''}<span class="header-initials" ${photo?'hidden':''}>${e(u.name.split(' ').filter(Boolean).map(x=>x[0]).slice(0,2).join(''))}</span></span><div class="header-identity"><strong>${e(u.name)}</strong><small>${e(u.role)}</small></div>`;}
 const small=()=>window.innerWidth<=900;
 function sidebarState(){
  const open=small()?$('#sidebar').classList.contains('open'):!$('#app').classList.contains('sidebar-collapsed');
  const toggle=$('#menu-toggle');if(toggle){toggle.hidden=open;toggle.setAttribute('aria-expanded',String(open));}
  $('#sidebar-dismiss')?.setAttribute('aria-expanded',String(open));
  $('#sidebar').inert=!open;
  const drawer=small()&&open;$('#main-content').inert=drawer;$('#mobile-header').inert=drawer;
  document.body.classList.toggle('navigation-drawer-open',drawer);
 }
 function closeSidebar(){ $('#sidebar').classList.remove('open');$('#sidebar-overlay').classList.remove('show');sidebarState();}
 function onResize(){if(window.innerWidth!==lastWidth){lastWidth=window.innerWidth;closeSidebar();}}
 function closePopup(focus=false){const popup=$('#header-notifications');if(popup)popup.hidden=true;$('#mobile-notif-btn')?.setAttribute('aria-expanded','false');if(focus)$('#mobile-notif-btn')?.focus();}
 function outside(event){if(!event.target.closest('.header-notification-wrap'))closePopup();}
 function keys(event){
  if(small()&&$('#sidebar').classList.contains('open')){
   if(event.key==='Escape'){event.preventDefault();closeSidebar();$('#menu-toggle').focus();return;}
   if(event.key==='Tab'){const buttons=[...$('#sidebar').querySelectorAll('button:not([disabled])')],first=buttons[0],last=buttons[buttons.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}return;
  }
  if(event.key==='Escape'&&!$('#header-notifications')?.hidden)closePopup(true);
 }
 function update(value){data=value;const count=$('#header-notif-count');if(!count)return;count.textContent=value.unread>99?'99+':String(value.unread);count.hidden=value.unread===0;$('#mobile-notif-btn').setAttribute('aria-label',`Notifications, ${value.unread} unread`);if(!$('#header-notifications').hidden)draw();}
 function icon(n){
  if(/next in line|starting soon/i.test(n.title))return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 7-3 9-3 9h20s-3-2-3-9a7 7 0 0 0-7-7Z"/><path d="M9 21h6"/></svg>';
  if(/request|reschedule/i.test(n.title))return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v12H8l-4 4V5Z"/><path d="M8 10h8M8 13h5"/></svg>';
  if(/cancel|reject|missed/i.test(n.title))return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/></svg>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 10v6m0-9h.01"/></svg>';
 }
 function draw(){
  const list=$('#header-notification-list');if(!list)return;
  $('#header-unread-label').textContent=`${data.unread} unread`;
  list.innerHTML=data.notifications.length?data.notifications.slice(0,6).map(n=>`<button type="button" class="header-notification ${n.is_read?'':'is-unread'}" data-notification="${n.id}" aria-label="Open notification: ${e(n.title)}"><span class="header-notification-icon" aria-hidden="true">${icon(n)}</span><span class="header-notification-copy"><strong>${e(n.title)}</strong><span>${e(n.message)}</span><small>${n.is_read?'Opened':'New'}${n.related_id?' · View details':''}</small></span><span class="header-notification-arrow" aria-hidden="true">›</span></button>`).join(''):'<p class="header-empty">You are all caught up. New appointment updates will appear here.</p>';
  list.querySelectorAll('[data-notification]').forEach(button=>button.onclick=async()=>{
   if(openingNotif)return;openingNotif=true;
   const id=generation;
   try{const notification=data.notifications.find(n=>Number(n.id)===Number(button.dataset.notification));if(!notification)return;await onOpenNotification?.(notification);if(id!==generation||!currentUser())return;closePopup();}catch(err){if(id===generation)list.innerHTML=`<p class="header-empty" role="alert">${e(err.message)}</p>`;}
   finally{openingNotif=false;}
  });
 }
 function mount(){
  generation++;lastWidth=window.innerWidth;document.removeEventListener('click',outside);document.removeEventListener('keydown',keys);window.removeEventListener('resize',onResize);
  $('#mobile-header').innerHTML=`<div class="portal-header-left"><button type="button" id="menu-toggle" aria-label="Toggle sidebar" aria-controls="sidebar" aria-expanded="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button><div class="header-context"><span>IT CONSULTATION PORTAL</span><strong id="header-page-title">Dashboard</strong></div></div><div class="portal-header-right"><span class="header-today" id="header-today-date">${e(todayLabel())}</span><div class="header-notification-wrap"><button type="button" id="mobile-notif-btn" aria-label="Notifications" aria-expanded="false" aria-controls="header-notifications"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M10 21h4"/></svg><span id="header-notif-count" hidden></span></button><section id="header-notifications" aria-label="Recent notifications" hidden><div class="header-notification-heading"><strong>Notifications</strong><span id="header-unread-label"></span></div><div id="header-notification-list"></div><button type="button" id="header-view-all">View all notifications →</button></section></div><button type="button" id="header-profile" class="header-profile" aria-label="Open your profile">${identity()}</button></div>`;
  $('#menu-toggle').setAttribute('aria-label','Open navigation');$('#menu-toggle').title='Open navigation';
  $('#menu-toggle').onclick=()=>{if(small()){$('#sidebar').classList.add('open');$('#sidebar-overlay').classList.add('show');}else{$('#app').classList.remove('sidebar-collapsed');try{localStorage.setItem('dll_sidebar_collapsed','false');}catch{}}closePopup();sidebarState();($('#sidebar-nav [aria-current="page"]')||$('#sidebar-dismiss')).focus();};
  try{$('#app').classList.toggle('sidebar-collapsed',localStorage.getItem('dll_sidebar_collapsed')==='true');}catch{}
  $('#sidebar-overlay').onclick=()=>{closeSidebar();$('#menu-toggle').focus();};
  let dismiss=$('#sidebar-dismiss');if(!dismiss){dismiss=document.createElement('button');dismiss.type='button';dismiss.id='sidebar-dismiss';$('#sidebar .sidebar-brand').append(dismiss);}
  dismiss.setAttribute('aria-label','Collapse navigation');dismiss.setAttribute('aria-controls','sidebar');dismiss.title='Collapse navigation';dismiss.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
  dismiss.onclick=()=>{if(small())closeSidebar();else{$('#app').classList.add('sidebar-collapsed');try{localStorage.setItem('dll_sidebar_collapsed','true');}catch{}sidebarState();}closePopup();$('#menu-toggle').focus();};
  $('#mobile-notif-btn').onclick=async()=>{const popup=$('#header-notifications');if(!popup.hidden){closePopup();return;}popup.hidden=false;$('#mobile-notif-btn').setAttribute('aria-expanded','true');draw();const id=generation;try{const fresh=await api('/api/notifications');if(id===generation&&currentUser())update(fresh);}catch(err){if(id===generation)$('#header-notification-list').innerHTML=`<p class="header-empty" role="alert">${e(err.message)}. Close and reopen to retry.</p>`;}};
  $('#header-view-all').onclick=()=>{closePopup();navigate('notifications');};$('#header-profile').onclick=()=>navigate('profile');
  document.addEventListener('click',outside);document.addEventListener('keydown',keys);window.addEventListener('resize',onResize);sidebarState();update(data);
 }
 function setPage(title){const el=$('#header-page-title');if(el)el.textContent=title;const dt=$('#header-today-date');if(dt)dt.textContent=todayLabel();closePopup();closeSidebar();}
 function destroy(){generation++;data={notifications:[],unread:0};closePopup();closeSidebar();$('#main-content').inert=false;$('#mobile-header').inert=false;document.body.classList.remove('navigation-drawer-open');document.removeEventListener('click',outside);document.removeEventListener('keydown',keys);window.removeEventListener('resize',onResize);}
 return {mount,update,setPage,closeSidebar,destroy};
};
