(() => {
  const fine = matchMedia('(pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('year').textContent = new Date().getFullYear();

  // Quầng sáng theo con trỏ
  if (fine) {
    addEventListener('pointermove', (e) => {
      document.body.classList.add('has-mouse');
      document.documentElement.style.setProperty('--mx', e.clientX + 'px');
      document.documentElement.style.setProperty('--my', e.clientY + 'px');
    }, { passive: true });
  }

  // Thanh tiến trình cuộn
  const bar = document.querySelector('.progress i');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hiện dần khi cuộn tới + đếm số
  const countUp = (el) => {
    const target = Number(el.dataset.count);
    if (reduce) { el.textContent = target; return; }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1200);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      entry.target.querySelectorAll?.('[data-count]').forEach(countUp);
      io.unobserve(entry.target);
    }
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 70 + 'ms';
    io.observe(el);
  });
  document.querySelectorAll('.hero [data-count]').forEach((el) => io.observe(el.closest('.reveal')));

  // Nút hút theo chuột + ánh sáng trên thẻ
  if (fine && !reduce) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * 0.25) + 'px');
        btn.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * 0.35) + 'px');
      });
      btn.addEventListener('pointerleave', () => { btn.style.setProperty('--bx', '0px'); btn.style.setProperty('--by', '0px'); });
    });
  }
  document.querySelectorAll('.card, .jar-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--gx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--gy', (e.clientY - r.top) + 'px');
    });
  });

  // Điện thoại nghiêng theo chuột, bấm để thả quà
  const phone = document.getElementById('phone');
  const drops = document.getElementById('drops');
  const toast = document.getElementById('toast');
  const hudCoins = document.getElementById('hudCoins');
  const hudBar = document.getElementById('hudBar');
  let coins = 680;
  if (fine && !reduce) {
    const stage = document.getElementById('stage');
    stage.addEventListener('pointermove', (e) => {
      const r = phone.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      phone.style.setProperty('--ry', (x * 16) + 'deg');
      phone.style.setProperty('--rx', (-y * 12) + 'deg');
    });
    stage.addEventListener('pointerleave', () => { phone.style.setProperty('--ry', '0deg'); phone.style.setProperty('--rx', '0deg'); });
  }
  const gifts = ['🌼', '🧧', '🎁', '💛', '✨', '🌸'];
  const dropGift = () => {
    if(drops.childElementCount>=16)return;
    const gift = document.createElement('span');
    gift.className = 'drop';
    gift.textContent = gifts[Math.floor(Math.random() * gifts.length)];
    gift.style.left = 60 + Math.random() * 150 + 'px';
    drops.append(gift);
    setTimeout(() => gift.remove(), 1200);
    const add = [1, 5, 10, 30][Math.floor(Math.random() * 4)];
    coins = coins + add > 1000 ? add : coins + add;
    hudCoins.textContent = `${coins} / 1000`;
    hudBar.style.width = (coins / 10) + '%';
    toast.textContent = `🎁 Người xem vừa tặng quà +${add} xu`;
    toast.classList.add('pop');
    setTimeout(() => toast.classList.remove('pop'), 350);
  };
  phone.addEventListener('click', dropGift);
  phone.addEventListener('keydown', e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();dropGift();}});
  document.getElementById('giftBurst').addEventListener('click',()=>{
    dropGift();
    if(reduce || phone.querySelectorAll('.fx-spark').length>24)return;
    for(let i=0;i<24;i++){
      const p=document.createElement('i');p.className='fx-spark';phone.append(p);
      const a=i/24*Math.PI*2;
      const anim=p.animate([{opacity:1,transform:'translate(0,0) scale(1.8)'},{opacity:0,transform:`translate(${Math.cos(a)*150}px,${Math.sin(a)*180}px) scale(.2)`}],{duration:900,easing:'ease-out'});
      anim.onfinish=()=>p.remove();
    }
  });
  if (!reduce) setInterval(() => { if (!document.hidden && phone.getBoundingClientRect().bottom>0 && phone.getBoundingClientRect().top<innerHeight) dropGift(); }, 2600);

  // Bản demo Hành động & Sự kiện
  const demo = {
    gift: { video: 'pháo-hoa.mp4', sound: 'cảm-ơn.mp3', text: 'Cảm ơn bạn đã tặng quà!', fx: '🎆', alert: '🎁 Người xem vừa tặng Hoa hồng ×10' },
    follow: { video: '—', sound: 'theo-dõi.mp3', text: 'Cảm ơn bạn đã theo dõi!', fx: '💖', alert: '➕ Người xem mới vừa theo dõi' },
    like: { video: 'tim-bay.webm', sound: '—', text: 'Cảm ơn 50 tim!', fx: '❤️', alert: '❤️ Phòng LIVE vừa đạt 50 tim' },
    share: { video: '—', sound: 'chia-sẻ.mp3', text: 'Cảm ơn bạn đã chia sẻ!', fx: '🔗', alert: '🔗 Người xem vừa chia sẻ LIVE' },
    join: { video: 'chào-mừng.mp4', sound: '—', text: 'Chào mừng bạn đến phòng LIVE', fx: '👋', alert: '🚪 Khách mới vừa vào phòng' },
    chat: { video: '—', sound: 'ting.mp3', text: 'Bạn vừa nhắc tới TFL!', fx: '💬', alert: '💬 Bình luận có từ khóa “TFL”' },
    sub: { video: 'sub-đặc-biệt.mp4', sound: 'sub.mp3', text: 'Cảm ơn hội viên mới!', fx: '⭐', alert: '⭐ Có người vừa đăng ký SUB' },
  };
  const actionCard = document.getElementById('actionCard');
  const miniFx = document.getElementById('miniFx');
  const miniAlert = document.getElementById('miniAlert');
  const flowSteps = [...document.querySelectorAll('#flowSteps li')];
  let trigger = 'gift';
  let runToken = 0;
  document.querySelectorAll('.trigger').forEach((btn) => btn.addEventListener('click', () => {
    trigger = btn.dataset.trigger;
    document.querySelectorAll('.trigger').forEach((b) => b.classList.toggle('on', b === btn));
    const d = demo[trigger];
    document.getElementById('actVideo').textContent = d.video;
    document.getElementById('actSound').textContent = d.sound;
    document.getElementById('actText').textContent = d.text;
  }));
  const runDemo = () => {
    const d = demo[trigger];
    const token = ++runToken;
    flowSteps.forEach((li) => li.classList.remove('done'));
    miniFx.classList.remove('show');
    miniAlert.classList.remove('show');
    actionCard.classList.remove('playing');
    flowSteps.forEach((li, i) => setTimeout(() => {
      if (token !== runToken) return;
      li.classList.add('done');
      if (i === 3) {
        actionCard.classList.add('playing');
        miniFx.textContent = d.fx;
        void miniFx.offsetWidth;
        miniFx.classList.add('show');
        miniAlert.textContent = d.alert + ' · ' + d.text;
        miniAlert.classList.add('show');
        setTimeout(() => { if (token === runToken) actionCard.classList.remove('playing'); }, 2200);
      }
    }, reduce ? 0 : 350 * (i + 1)));
  };
  document.getElementById('runDemo')?.addEventListener('click', runDemo);

  // Chọn mẫu hũ
  const heroJar = document.getElementById('heroJar');
  const cards = [...document.querySelectorAll('.jar-card')];
  const pick = (card) => {
    cards.forEach((c) => c.classList.toggle('on', c === card));
    heroJar.classList.add('swap');
    setTimeout(() => {
      heroJar.src = `assets/jars/${card.dataset.jar}.png`;
      heroJar.alt = 'Hũ quà ' + card.dataset.name;
      heroJar.classList.remove('swap');
    }, 250);
  };
  cards.forEach((card) => card.addEventListener('click', () => {
    pick(card);
    document.getElementById('stage').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }));
  cards[0]?.classList.add('on');

  // Dải hũ chạy ngang (nhân đôi để chạy liền mạch)
  const marquee = document.getElementById('marquee');
  const imgs = cards.map((c) => `<img src="assets/jars/${c.dataset.jar}.png" alt="" />`).join('');
  marquee.innerHTML = imgs + imgs;

  // Hạt nền hero
  const canvas = document.querySelector('.particles');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let w, h, parts;
    const mouse = { x: -999, y: -999 };
    const resize = () => {
      w = canvas.width = canvas.offsetWidth * devicePixelRatio;
      h = canvas.height = canvas.offsetHeight * devicePixelRatio;
      parts = Array.from({ length: 24 }, () => ({
        x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: Math.random() * 2 + 2,
      }));
    };
    resize();
    addEventListener('resize', resize);
    canvas.parentElement.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * devicePixelRatio;
      mouse.y = (e.clientY - r.top) * devicePixelRatio;
    });
    let frame=0,visible=true;
    const sync=()=>{document.body.classList.toggle('page-paused',document.hidden);if(document.hidden||!visible){cancelAnimationFrame(frame);frame=0;}else if(!frame)frame=requestAnimationFrame(draw);};
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();}).observe(canvas);
    document.addEventListener('visibilitychange',sync);
    const draw = () => {
      frame=0;if(document.hidden||!visible)return;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 140 * devicePixelRatio && d > 0) { p.vx += (dx / d) * .04; p.vy += (dy / d) * .04; }
        p.vx *= .98; p.vy *= .98;
        p.x += p.vx + Math.sign(p.vx || 1) * .15; p.y += p.vy + .35 * devicePixelRatio;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0; if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r * devicePixelRatio, p.r * .45 * devicePixelRatio, p.x / 120, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,213,112,.65)';
        ctx.fill();
      }
      frame=requestAnimationFrame(draw);
    };
    draw();
  }
})();
