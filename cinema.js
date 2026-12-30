(() => {
  const label=document.querySelector('#label');
  const movie=document.querySelector('.screen video');
  if(movie){
    const watch=document.querySelector('#watch');
    const full=document.querySelector('#full');
    watch.onclick=()=>{if(movie.error)movie.load();return movie.paused?movie.play().catch(()=>label.textContent='Press play on the video to start.'):movie.pause()};
    movie.onplay=()=>{watch.textContent='Pause trailer';label.textContent='Now playing · 33 seconds'};
    movie.onpause=()=>{watch.textContent=movie.ended?'Replay trailer':'Resume trailer';label.textContent=movie.ended?'Watch again':'Paused'};
    movie.onerror=()=>{label.textContent='Video unavailable. Press Watch trailer to retry.';watch.textContent='Watch trailer'};
    const exit=document.createElement('button');
    exit.className='leave';
    exit.textContent='Exit full screen ×';
    exit.hidden=true;
    document.body.append(exit);
    function expand(on){
      document.body.classList.toggle('theater-mode',on);
      exit.hidden=!on;
      if(on)exit.focus({preventScroll:true});
    }
    exit.onclick=()=>expand(false);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)});
    document.addEventListener('fullscreenchange',()=>expand(false));
    full.onclick=async()=>{
      if(movie.paused)movie.play().catch(()=>{});
      try{
        if(movie.requestFullscreen){await movie.requestFullscreen();if(!document.fullscreenElement)expand(true);}
        else if(movie.webkitEnterFullscreen)movie.webkitEnterFullscreen();
        else throw Error();
      }catch{expand(true)}
    };
  }
})();
