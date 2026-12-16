/* Yachy's day: shows notifications sent by the reminder service */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));

/* Joel's admin alerts get a friendly look: picture, app icon, status-bar badge, buttons */
function dress(d){
  const t=String(d.title||''),body=String(d.body||''),admin=/admin\.html/.test(d.url||'');
  const base={icon:'icon-192.png',badge:'badge-96.png',data:{url:d.url||'./'},timestamp:Date.now()};
  if(!admin)return {title:d.title||"Yachy's day",opt:{...base,body}};
  const a={...base,icon:'admin-icon-192.png',vibrate:[90,50,90],renotify:true,requireInteraction:false,
    actions:[{action:'open',title:'Open dashboard'}]};
  if(/picked/i.test(t))return {title:`🎉 Yachy picked ${body.trim()||'her surprise'}!`,opt:{...a,tag:'pick-'+body,body:'Time to make it happen. Tap to open your dashboard 💛',image:'alert-picked.jpg'}};
  if(/opened/i.test(t))return {title:`🎁 Yachy opened ${body.trim()||'your gift'}`,opt:{...a,tag:'open-'+body,body:'She just saw your surprise and your note.',image:'alert-opened.jpg'}};
  if(/note/i.test(t))return {title:'💌 Yachy saw your note',opt:{...a,tag:'note',body:body&&body!=='Your picture'?`“${body}”`:'She just saw your picture.',image:'alert-note.jpg'}};
  if(/working|test/i.test(t))return {title:"🔔 You're all set!",opt:{...a,tag:'test',body:"You'll get an alert the moment Yachy opens or picks a surprise.",image:'alert-test.jpg'}};
  return {title:t||"Yachy's day",opt:{...a,body}};
}
self.addEventListener('push',e=>{
  let d={};
  try{d=e.data?e.data.json():{}}catch(err){d={body:e.data?e.data.text():''}}
  const n=dress(d);
  e.waitUntil(self.registration.showNotification(n.title,n.opt));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    const want=new URL(url).pathname;
    for(const c of list)if(new URL(c.url).pathname===want&&'focus' in c)return c.focus();
    return self.clients.openWindow(url);
  }));
});
