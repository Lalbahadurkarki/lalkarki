/* ---------- visitor insights ---------- */
(function(){
  const NS="ganga-computer-suppliers", API="https://api.counterapi.dev/v1/";
  const LS="gangaVisitLog", fmt=n=>Number(n).toLocaleString("en-US");
  const get=(k)=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
  const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const ua=navigator.userAgent;
  const device=/Mobi|Android|iPhone/i.test(ua)?"Mobile":/iPad|Tablet/i.test(ua)?"Tablet":"Desktop";
  const browser=/Edg\//.test(ua)?"Edge":/OPR\/|Opera/.test(ua)?"Opera":/Chrome\//.test(ua)?"Chrome":/Firefox\//.test(ua)?"Firefox":/Safari\//.test(ua)?"Safari":"Other";
  const now=new Date();
  const stamp=now.toLocaleString("en-GB",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
  let ref="Direct";
  try{if(document.referrer){const h=new URL(document.referrer).hostname;ref=h===location.hostname?"This site":h}}catch(e){}

  /* local log: one entry per browser session */
  let log=get(LS)||[];
  let newSession=true;
  try{newSession=!sessionStorage.getItem("gangaSeen")}catch(e){}
  if(newSession){
    log.unshift({t:now.toISOString(),s:stamp,d:device,b:browser});
    log=log.slice(0,50);set(LS,log);
    try{sessionStorage.setItem("gangaSeen","1")}catch(e){}
  }
  const todayKey=now.toDateString();
  const todayCount=log.filter(v=>new Date(v.t).toDateString()===todayKey).length;

  const $v=id=>document.getElementById(id);
  $v("vMine").textContent=fmt(log.length);
  $v("vToday").textContent=fmt(todayCount);
  $v("dTime").textContent=stamp;
  $v("dDevice").textContent=device;
  $v("dBrowser").textContent=browser;
  $v("dScreen").textContent=screen.width+" × "+screen.height;
  $v("dLang").textContent=navigator.language||"—";
  $v("dTz").textContent=Intl.DateTimeFormat().resolvedOptions().timeZone||"—";
  $v("dRef").textContent=ref;

  function drawLog(){
    $v("vLog").innerHTML=log.length?log.slice(0,10).map((v,i)=>`<tr><td>${log.length-i}</td><td>${v.s}</td><td>${v.d}</td><td>${v.b}</td></tr>`).join(""):'<tr><td colspan="4">No visits recorded yet.</td></tr>';
  }
  drawLog();

  /* global counters (shared across all visitors) */
  const call=async(key,up)=>{
    const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);
    try{const r=await fetch(API+NS+"/"+key+(up?"/up":"/"),{signal:c.signal});const j=await r.json();return j.count}
    finally{clearTimeout(t)}
  };
  (async()=>{
    try{
      const isNewDevice=!get("gangaUnique");
      const total=await call("total-visits",newSession);
      const unique=await call("unique-visitors",isNewDevice);
      if(isNewDevice)set("gangaUnique",1);
      $v("vTotal").textContent=fmt(total);
      $v("vUnique").textContent=fmt(unique);
    }catch(e){
      $v("vTotal").textContent=fmt(log.length);
      $v("vUnique").textContent="1";
    }
  })();

  $v("vClear").addEventListener("click",()=>{
    log=[];set(LS,log);drawLog();
    $v("vMine").textContent="0";$v("vToday").textContent="0";
    if(typeof toast==="function")toast("History cleared");
  });
})();

