'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const elem = (tag,cls,text) => {const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el};
  const str=(x,n=300)=>String(x??'').slice(0,n);
  function validApp(v){
    try{const u=new URL(v);if(u.origin!=='https://script.google.com'||u.username||u.password||u.search||u.hash||/GANTI_DENGAN/.test(u.pathname)||!/^\/(?:macros|a\/macros\/[A-Za-z0-9.-]+|a\/[A-Za-z0-9.-]+\/macros)\/s\/[A-Za-z0-9_-]+\/exec$/.test(u.pathname))return null;return u}catch{return null}
  }
  function validPhoto(v){
    try{const u=new URL(v);return u.origin==='https://drive.google.com'&&u.pathname==='/thumbnail'&&/^[A-Za-z0-9_-]{1,200}$/.test(u.searchParams.get('id')||'')&&/^w[0-9]{1,5}$/.test(u.searchParams.get('sz')||'')&&!u.username&&!u.password?u.href:''}catch{return ''}
  }
  function image(v,alt){const u=validPhoto(v);if(!u)return null;const im=elem('img');im.alt=alt;im.loading='lazy';im.referrerPolicy='no-referrer';im.src=u;im.addEventListener('error',()=>im.remove(),{once:true});return im}
  function status(s,live=false){$('#status').textContent=s;$('#status-dot').classList.toggle('live',live)}
  const initialProfile=$('#profile-content').cloneNode(true), initialProcess=$('#process-list').cloneNode(true), initialGallery=$('#gallery').cloneNode(true);
  function restoreIntro(){for(const el of $$('[data-logo]'))el.replaceChildren(document.createTextNode('S'));for(const original of [initialProfile,initialProcess,initialGallery])document.getElementById(original.id).replaceChildren(...Array.from(original.cloneNode(true).childNodes))}
  const base=validApp(window.SACITA_CONFIG?.APP_URL);
  for(const a of $$('[data-app]')){
    if(!base){a.removeAttribute('href');continue}
    const u=new URL(base);if(a.dataset.app==='admin')u.searchParams.set('halaman','admin');
    a.href=u.href;a.removeAttribute('aria-disabled');a.rel='noopener noreferrer';
  }
  $('#menu').addEventListener('click',()=>{const open=$('#nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(open))});
  for(const a of $$('#nav a'))a.addEventListener('click',()=>{$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')});
  function render(d){
    for(const el of $$('[data-logo]')){
      const im=image(d.logo,'Logo sekolah');
      el.replaceChildren(im||document.createTextNode('S'));if(im)im.addEventListener('error',()=>el.replaceChildren(document.createTextNode('S')),{once:true});
    }
    const contents=Array.isArray(d.konten)?d.konten.slice(0,40):[];
    const profile=contents.find(x=>x&&x.jenis==='profil');
    if(!profile)$('#profile-content').replaceChildren(...Array.from(initialProfile.cloneNode(true).childNodes));
    if(profile){
      const p=$('#profile-content'),mark=elem('div','profile-mark'),im=image(profile.foto,'Dokumentasi profil sekolah');
      if(im){mark.append(im);im.addEventListener('error',()=>mark.replaceChildren(document.createTextNode('S.')),{once:true})}else mark.textContent='S.';
      const detail=elem('div');detail.append(elem('h3','',str(profile.judul,120)||'UPT SMP Negeri 4 Pringsewu'),elem('p','',str(profile.isi)));p.replaceChildren(mark,detail);
    }
    if(!d.proses.length){const empty=elem('div','empty');empty.append(elem('strong','','Belum ada tahap publik.'));$('#process-list').replaceChildren(empty)}
    if(Array.isArray(d.proses)&&d.proses.length){
      const list=$('#process-list');list.replaceChildren();
      d.proses.slice(0,20).filter(x=>x&&typeof x==='object').sort((a,b)=>(Number(a.urutan)||0)-(Number(b.urutan)||0)).forEach((p,i)=>{
        const card=elem('article'),im=image(p.foto,str(p.judul,100));card.append(elem('span','step-indicator',String(i+1).padStart(2,'0')));if(im)card.append(im);
        card.append(elem('h3','',str(p.judul,100)),elem('p','',str(p.deskripsi)));list.append(card);
      })
    }
    const gallery=$('#gallery'),entries=contents.filter(x=>x&&x.jenis==='galeri');
    gallery.replaceChildren();
    if(!entries.length){const blank=elem('div','empty');blank.append(elem('strong','','Dokumentasi kegiatan'),elem('p','','Belum ada dokumentasi publik.'));gallery.append(blank)}
    for(const item of entries){
      const card=elem('article'),im=image(item.foto,str(item.judul,120)),caption=elem('div','caption');
      if(im){const btn=elem('button','photo-button');btn.type='button';btn.setAttribute('aria-label','Lihat foto '+str(item.judul,120));btn.append(im);btn.addEventListener('click',()=>{const large=$('#photo-large');large.src=im.src;large.alt=im.alt;$('#photo-caption').textContent=str(item.judul,120);$('#photo-dialog').showModal()});im.addEventListener('error',()=>btn.remove(),{once:true});card.append(btn)}
      caption.append(elem('h3','',str(item.judul,120)),elem('p','',str(item.isi)));card.append(caption);gallery.append(card);
    }
  }
  $('#close-photo').addEventListener('click',()=>$('#photo-dialog').close());
  $('#photo-dialog').addEventListener('close',()=>$('#photo-large').removeAttribute('src'));
  async function load(){
    if(!base){status('Informasi pengantar • tautan aplikasi belum diatur');return}
    const btn=$('#refresh'),controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
    btn.disabled=true;status('Memuat informasi resmi…');
    try{
      const u=new URL(base);u.searchParams.set('portal','1');
      // Simple, anonymous read-only request. Never send cookies, secrets, login data or transactions.
      const reply=await fetch(u.href,{method:'GET',credentials:'omit',mode:'cors',redirect:'follow',cache:'no-store',signal:controller.signal});
      if(!reply.ok)throw Error('HTTP');
      const d=await reply.json();if(d.ok!==true||d.service!=='SACITA_PORTAL'||d.version!=='2.6'||!Array.isArray(d.konten)||!Array.isArray(d.proses))throw Error('FORMAT');
      render(d);status('Informasi tersinkron dari aplikasi sekolah',true);
    }catch{restoreIntro();status('Informasi live belum tersedia. Buka aplikasi SACITA untuk data terbaru.')}
    finally{clearTimeout(timeout);btn.disabled=false}
  }
  $('#refresh').hidden=!base;$('#refresh').addEventListener('click',load);load();
  let install;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;$('#install').hidden=false});
  $('#install').addEventListener('click',async()=>{if(install){try{await install.prompt()}catch{}install=null;$('#install').hidden=true}});
  if(location.protocol==='https:'&&'serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
