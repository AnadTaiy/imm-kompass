// Run in the head, before first paint. Only store the palette and colour mode.
(()=>{
 'use strict';
 const key='imm-theme-v1';
 const root=document.documentElement;
 const paletteKey=key+'-palette';
 let palette='fjord', dark=false;
 function apply(){
   root.dataset.palette=palette;
   root.dataset.theme=dark?'dark':palette==='fjord'?'fjord':'light';
 }
 function restore(){
   // Keep the existing mode key compatible with older builds.
   try{
     const mode=localStorage.getItem(key);
     const saved=localStorage.getItem(paletteKey);
     dark=mode==='dark';
     palette=saved==='fjord'||saved==='classic'?saved:
       mode==='light'||dark?'classic':'fjord';
   }catch{} // A blocked store must not prevent an in-memory change.
   apply();
 }
 restore();

 document.addEventListener('DOMContentLoaded',()=>{
   const toggle=document.getElementById('theme-toggle');
   if(!toggle)return;
   const choices=document.querySelectorAll('#tools-menu [data-palette-choice]');
   const menu=document.getElementById('tools-menu');
   toggle.innerHTML=`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
     <defs><mask id="imm-daylight"><rect width="24" height="24" fill="white"/><circle class="eclipse" cx="17" cy="7" r="8" fill="black"/></mask></defs>
     <g class="sky" fill="currentColor">
       <circle class="disc" cx="12" cy="12" r="8.5" mask="url(#imm-daylight)"/>
       <path class="rays" d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
       <path class="stars" d="m16.8 3 .8 2.4 2.4.8-2.4.8-.8 2.4L16 7l-2.4-.8 2.4-.8zm3.4 6.8.48 1.37 1.32.48-1.32.45-.48 1.4-.5-1.4-1.33-.45 1.33-.48z"/>
     </g>
   </svg><span></span>`;
   function paint(){
     const target=dark?'lys':'mørk';
     toggle.querySelector('span').textContent=dark?'Lys':'Mørk';
     toggle.title='Bytt til '+target+' modus';
     toggle.setAttribute('aria-label',toggle.title);
     if(menu)menu.querySelector('.palette-picker strong').textContent=dark?'Farger i lys modus':'Fargetema';
     for(const b of choices)b.setAttribute('aria-pressed',String(b.dataset.paletteChoice===palette));
   }
   function change(nextPalette,nextDark){
     palette=nextPalette==='classic'?'classic':'fjord';
     dark=nextDark;
     apply();
     paint();
     try{
       localStorage.setItem(paletteKey,palette);
       localStorage.setItem(key,dark?'dark':'light');
     }catch{} // Storage may be disabled.
   }
   toggle.addEventListener('click',()=>change(palette,!dark));
   for(const b of choices)b.addEventListener('click',()=>{
     change(b.dataset.paletteChoice,dark);
     menu.open=false;
     menu.querySelector('summary').focus({preventScroll:true});
   });
   window.addEventListener('storage',event=>{
     if(event.key===key||event.key===paletteKey||event.key===null){restore();paint()}
   });
   window.addEventListener('pageshow',event=>{
     if(event.persisted){restore();paint()}
   });
   paint();
 },{once:true});
})();
