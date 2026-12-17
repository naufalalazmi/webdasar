(() => {
  const c = window.WEDDING_CONFIG || {};
  const $ = s => document.querySelector(s);
  const setAll = (s,v) => document.querySelectorAll(s).forEach(x => x.textContent = v || "XXX");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  setAll("[data-groom]", c.groom); setAll("[data-bride]", c.bride);
  setAll("[data-groom-father]",c.groomFather); setAll("[data-groom-mother]",c.groomMother); setAll("[data-bride-parents]",c.brideParents);
  setAll("[data-date]",c.dateLabel);
  $("#eventDate").textContent = c.dateLabel || "XXX"; $("#eventTime").textContent = c.timeLabel || "XXX";
  $("#venueName").textContent = c.venueName || "XXX"; $("#venueAddress").textContent = c.venueAddress || "XXX";
  $("#bankAccount").textContent = c.bankAccount || "XXX"; $("#bankName").textContent = c.bankName || "XXX"; $("#giftAddress").textContent = c.giftAddress || "XXX";
  const photo = (id,path) => { if(!path)return; const el=$(id), img=new Image(); img.onload=()=>{el.style.backgroundImage='url("'+path+'")';el.textContent="";};img.src=path; };
  photo("#heroPhoto",c.photos?.hero);photo("#groomPhoto",c.photos?.groom);photo("#bridePhoto",c.photos?.bride);
  const mapUrl = "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(c.mapsQuery || c.venueAddress || "");
  ["#mapLink","#mapDirections"].forEach(s=>$(s).href=mapUrl);
  const start=c.dateTime?new Date(c.dateTime):null;
  if(start && !Number.isNaN(start.getTime())){
    const end=new Date(start.getTime()+2*3600000), stamp=d=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
    const p=new URLSearchParams({action:"TEMPLATE",text:"The Wedding of "+c.groom+" & "+c.bride,dates:stamp(start)+"/"+stamp(end),details:c.description||"",location:c.venueAddress||c.venueName||""});
    $("#calendar").href="https://calendar.google.com/calendar/render?"+p.toString();
    const tick=()=>{let n=Math.max(0,start-Date.now()),d=Math.floor(n/86400000);n%=86400000;let h=Math.floor(n/3600000);n%=3600000;let m=Math.floor(n/60000);n%=60000;let s=Math.floor(n/1000);$("#days").textContent=d;$("#hours").textContent=String(h).padStart(2,"0");$("#minutes").textContent=String(m).padStart(2,"0");$("#seconds").textContent=String(s).padStart(2,"0");};
    tick();setInterval(tick,1000);
  }else $("#calendar").href="#event";
  const audio=$("#music"), musicBtn=$("#musicToggle");
  $("#openInvite").addEventListener("click",()=>{ $("#cover").classList.add("closed");$("#site").classList.remove("locked");setTimeout(()=>$("#cover").remove(),950);
    if(c.music){audio.src=c.music;musicBtn.hidden=false;audio.play().then(()=>musicBtn.classList.add("playing")).catch(()=>{});}
  });
  musicBtn.addEventListener("click",async()=>{if(audio.paused){try{await audio.play();musicBtn.classList.add("playing");}catch(e){}}else{audio.pause();musicBtn.classList.remove("playing");}});
  const form=$("#rsvpForm"), status=$("#formStatus"), count=$("#guestCount");
  form.elements.attendance.addEventListener("change",e=>{count.disabled=e.target.value==="Tidak hadir";if(count.disabled)count.value="0";else if(count.value==="0")count.value="1";});
  form.addEventListener("submit",async e=>{
    e.preventDefault(); if(!c.appsScriptUrl){status.textContent="RSVP belum aktif. Silakan hubungi keluarga mempelai.";return;}
    const data=Object.fromEntries(new FormData(form).entries());if(data.website)return;
    data.guestCount=Number(data.guestCount||0);data.timestamp=new Date().toISOString();
    if(data.attendance==="Tidak hadir")data.guestCount=0;
    const btn=form.querySelector("button[type=submit]");btn.disabled=true;status.textContent="Mengirim konfirmasi...";
    try{await fetch(c.appsScriptUrl,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(data)});status.textContent="Terima kasih! Konfirmasi Anda telah dikirim.";form.reset();count.disabled=false;setTimeout(loadWishes,1800);}
    catch(err){status.textContent="Pengiriman gagal. Periksa koneksi dan coba kembali.";}
    finally{btn.disabled=false;}
  });
  function loadWishes(){
    if(!c.appsScriptUrl)return;
    const cb="__weddingWishesCb",s=document.createElement("script"),clean=()=>{delete window[cb];s.remove();};
    window[cb]=json=>{const rows=(json.data||[]).filter(x=>x.message&&String(x.message).trim());const box=$("#wishes");
      box.innerHTML=rows.length?rows.reverse().map(x=>'<article class="wish"><p>“'+esc(x.message)+'”</p><strong>'+esc(x.name)+'</strong></article>').join(""):'<p class="muted">Jadilah yang pertama mengirimkan doa terbaik.</p>';clean();};
    s.onerror=clean;s.src=c.appsScriptUrl+"?action=list&limit=30&callback="+cb+"&ts="+Date.now();document.body.appendChild(s);
  }
  loadWishes();setInterval(loadWishes,20000);
  const copy=async(value,button)=>{try{await navigator.clipboard.writeText(value);const old=button.textContent;button.textContent="Copied ✓";setTimeout(()=>button.textContent=old,1500);}catch(e){button.textContent="Copy unavailable";}};
  $("#copyBank").addEventListener("click",e=>copy(c.bankAccount||"",e.currentTarget));$("#copyAddress").addEventListener("click",e=>copy(c.giftAddress||"",e.currentTarget));
})();