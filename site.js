const path = '/' + location.pathname.split('/').pop().replace(/\.html$/, '');
const section = path.startsWith('/christmas-part-') ? 'events' :
  (({ '/wiki': 'wiki', '/help': 'help', '/support': 'support', '/events': 'events' })[path] ?? 'home');
document.querySelector(`[data-page="${section}"]`)?.setAttribute('aria-current', 'page');

const intro = document.querySelector('#intro');
if (intro) {
  const replay = document.querySelector('#replay');
  const video = intro.querySelector('video');
  const emblem = intro.querySelector('.intro-logo');
  const logo = document.querySelector('#brand-logo');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const content = [...document.querySelectorAll('body > header, body > main, body > footer')];
  let animation;
  let playingAttempt = 0;
  let fromReplay = false;
  let introTimeout;

  function showIntro(manual = false) {
    intro.classList.toggle("initial", !manual);
    fromReplay = manual;
    animation?.cancel();
    intro.classList.remove('closing', 'playing');
    intro.hidden = false;
    document.body.classList.add('intro-active');
    content.forEach(element => { element.inert = true; });
    intro.focus({ preventScroll: true });
    clearTimeout(introTimeout);
    introTimeout = setTimeout(finishIntro, 15000);
    if (!video.querySelector('source')) {
      for (const [src, type] of [['./opening.webm', 'video/webm'], ['./intro.mp4', 'video/mp4']]) {
        const source = document.createElement('source');
        source.src = src;
        source.type = type;
        source.addEventListener('error', () => {
          if (type === 'video/mp4') finishIntro();
        });
        video.append(source);
      }
    }
    video.currentTime = 0;
    if (manual) startVideo();
    else if (!video.readyState) video.load();
    if (!manual) setTimeout(() => {
      if (!intro.hidden && !intro.classList.contains('closing')) startVideo();
    }, 2250);
  }

  async function startVideo() {
    const attempt = ++playingAttempt;
    video.muted = false;
    clearTimeout(introTimeout);
    introTimeout = setTimeout(finishIntro, 15000);
    try {
      await video.play();
    } catch (error) {
      if (attempt !== playingAttempt) return;
      if (error.name !== 'NotAllowedError') return finishIntro();
      video.muted = true;
      try {
        await video.play();
      } catch {
        if (attempt === playingAttempt) finishIntro();
      }
    }
  }

  async function finishIntro() {
    if (intro.hidden || intro.classList.contains('closing')) return;
    clearTimeout(introTimeout);
    playingAttempt++;
    video.pause();
    const target = logo.getBoundingClientRect();
    intro.classList.add('closing');
    document.body.classList.remove('intro-active');
    const origin = emblem.getBoundingClientRect();
    animation = emblem.animate([
      { transform: 'translate(0, 0) scale(1)', opacity: 0 },
      { transform: 'translate(0, 0) scale(1)', opacity: 0, offset: .19 },
      { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: .32 },
      { transform: `translate(${target.x - origin.x}px, ${target.y - origin.y}px) scale(${target.width / origin.width})`, opacity: 1 }
    ], { duration: reducedMotion.matches ? 1 : 1800, easing: 'cubic-bezier(.4,0,.18,1)', fill: 'forwards' });
    await animation.finished.catch(() => {});
    intro.hidden = true;
    content.forEach(element => { element.inert = false; });
    if (fromReplay || document.activeElement === intro) {
      (fromReplay ? replay : logo.closest('a')).focus({ preventScroll: true });
    }
  }

  function enableAudio() {
    if (!intro.hidden && video.muted && !video.paused) video.muted = false;
  }
  intro.addEventListener('click', enableAudio);
  intro.addEventListener('keydown', enableAudio);
  replay.addEventListener('click', () => showIntro(true));
  video.addEventListener('error', finishIntro);
  video.addEventListener('ended', finishIntro);
  video.addEventListener('playing', () => intro.classList.add('playing'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') finishIntro();
  });

  // Let visitors navigate between pages without replaying the opening.
  const navigation = performance.getEntriesByType('navigation')[0];
  const internalLink = document.referrer.startsWith(location.origin + '/') && navigation?.type === 'navigate';
  if (!reducedMotion.matches && !internalLink && navigation?.type !== 'back_forward') showIntro();
}

const copy = document.querySelector('#copy');
if (copy) {
  let reset;
  copy.addEventListener('click', async () => {
    const address = document.querySelector('#address');
    const message = document.querySelector('#copy-message');
    try {
      await navigator.clipboard.writeText(address.textContent);
      copy.textContent = 'Copied!';
      message.textContent = 'Server address copied.';
    } catch (error) {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = 'IP selected';
      message.textContent = 'Server address selected. Use your device’s copy command.';
    }
    clearTimeout(reset);
    reset = setTimeout(() => { copy.textContent = 'Copy IP'; message.textContent = ''; }, 2500);
  });

  const status = document.querySelector('#status');
  const count = document.querySelector('#count');
  const dot = document.querySelector('#dot');
  async function refreshStatus() {
    let state = 'unknown';
    let label = 'Status unavailable';
    let players = '';
    try {
      const response = await fetch('https://api.mcstatus.io/v2/status/java/playcakesmp.net', {
        signal: AbortSignal.timeout(10000), cache: 'no-store'
      });
      if (!response.ok) throw new Error('Status lookup failed');
      const data = await response.json();
      if (data.online === true) {
        state = 'online';
        const { online, max } = data.players ?? {};
        label = Number.isInteger(online) ? online + (online === 1 ? ' player online' : ' players online') : 'Player count unavailable';
        players = Number.isInteger(max) && max > 0 ? max + ' slots' : '';
      } else if (data.online === false) {
        state = 'offline';
        label = 'Server offline';
      }
    } catch {}
    status.textContent = label;
    count.textContent = players;
    dot.className = state;
  }
  refreshStatus();
  setInterval(refreshStatus, 60000);
}

const countdowns = [...document.querySelectorAll('.ny')].map(card => ({
  target: Date.parse(card.querySelector('time').dateTime),
  display: card.querySelector('.countdown'),
  elapsed: card.querySelector('.event-elapsed'),
  digits: [...card.querySelectorAll('[data-unit]')]
}));

if (countdowns.length) {
  function updateCountdowns() {
    const now = Date.now();
    for (const { target, display, elapsed, digits } of countdowns) {
      const remaining = Math.max(0, Math.ceil((target - now) / 1000));
      display.hidden = remaining === 0;
      elapsed.hidden = remaining > 0;
      if (!remaining) continue;
      const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24,
        Math.floor(remaining / 60) % 60, remaining % 60];
      digits.forEach((digit, index) => {
        const value = String(values[index]).padStart(2, '0');
        if (digit.textContent === value) return;
        digit.textContent = value;
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          digit.animate([{ opacity: .65, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }],
            { duration: 225, easing: 'ease-out' });
        }
      });
    }
  }
  updateCountdowns();
  setInterval(updateCountdowns, 250);
}

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion:no-preference)').matches) {
  const entrance = new IntersectionObserver(entries => {
    let stagger = 0;
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      entrance.unobserve(target);
      target.style.setProperty('--lag', stagger++ * 90 + 'ms');
      target.classList.add('arriving');
    }
  });
  document.querySelectorAll('.guide .tile,.events-page .panel').forEach(card => entrance.observe(card));
}

const sky = document.getElementById('sky');
if (sky) {
  const ctx=sky.getContext('2d'), motion=matchMedia('(prefers-reduced-motion: reduce)');
  let frame, visible=true, last=0;
  function paint(now){
    const w=sky.clientWidth, h=sky.clientHeight, mobile=w<=760;
    const scale=Math.min(devicePixelRatio,1.5);
    if(sky.width!==Math.round(w*scale)||sky.height!==Math.round(h*scale)){
      sky.width=Math.round(w*scale); sky.height=Math.round(h*scale);
      ctx.setTransform(scale,0,0,scale,0,0);
    }
    ctx.clearRect(0,0,w,h);
    const t=motion.matches?0:now/1000;
    for(const [x,y,size,color,offset] of [[.72,.32,1,'#ffcb78',1.8],[.88,.21,.6,'#73deff',.85],[.57,.46,.54,'#ffae61',3.3]]){
      const phase=((t+offset)%5)/5;
      const cx=w*(mobile?(x-.46)*2:x),cy=mobile?y*300:h*y;
      const radius=size*(mobile?Math.min(w*.24,94):Math.min(w*.13,h*.24));
      ctx.fillStyle=color;
      if(phase<.12){
        for(let i=0;i<18;i++){
          ctx.globalAlpha=(1-i/18)*.9;
          ctx.fillRect(cx,cy+radius*(1-phase/.12)+i*2,2,3);
        }
        continue;
      }
      const p=(phase-.12)/.88;
      for(let i=0;i<88;i++){
        const angle=i*2.39996, length=radius*(.3+.7*((i*53)%89)/89);
        for(let j=0;j<7;j++){
          const a=Math.max(0,p-j*.009),r=length*(1-Math.exp(-4*a));
          ctx.globalAlpha=(1-p*p)*(1-j/7)*(.76+.23*Math.cos(i+15*p));
          const d=(mobile?1.6:2.6)*(1-j*.08);
          ctx.fillRect(cx+r*Math.cos(angle),cy+r*Math.sin(angle)+radius*a*a*.65,d,d);
        }
      }
    }
    ctx.globalAlpha=1;
  }
  function loop(now){
    if(now-last>32){paint(now);last=now}
    frame=requestAnimationFrame(loop);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    paint(performance.now());
    if(visible&&!motion.matches&&!document.hidden)frame=requestAnimationFrame(loop);
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(sky);
  motion.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('resize',refresh);
  refresh();
}
