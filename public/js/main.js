document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealables = document.querySelectorAll('[data-reveal]');

  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add('is-visible'));
  }

  /* Count-up animation for 8+ stat card */
  document.querySelectorAll('[data-countup]').forEach((el) => {
    const hedef = Number(el.dataset.countup) || 8;
    if (reduceMotion) {
      el.textContent = hedef;
      return;
    }
    let mevcut = 0;
    const adim = Math.max(1, Math.ceil(hedef / 16));
    const timer = setInterval(() => {
      mevcut += adim;
      if (mevcut >= hedef) {
        el.textContent = hedef;
        clearInterval(timer);
      } else {
        el.textContent = mevcut;
      }
    }, 55);
  });

  /* Kadro filter buttons */
  const filterScope = document.querySelector('[data-kadro-filter-scope]');
  if (filterScope) {
    const buttons = filterScope.querySelectorAll('[data-kadro-filter]');
    const items = filterScope.querySelectorAll('[data-kadro-cat]');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const hedef = btn.dataset.kadroFilter;
        buttons.forEach((b) => {
          const aktif = b === btn;
          b.classList.toggle('active', aktif);
          b.setAttribute('aria-pressed', String(aktif));
        });

        items.forEach((item) => {
          const goster = hedef === 'all' || item.dataset.kadroCat === hedef;
          item.classList.toggle('d-none', !goster);
        });
      });
    });
  }

  /* FlowingMenu directional marquee & magnet cursor */
  document.querySelectorAll('[data-flowing-item]').forEach((item) => {
    const marquee = item.querySelector('.flowing-marquee');
    if (!marquee) return;

    const getEdge = (e) => {
      const rect = item.getBoundingClientRect();
      const topDist = Math.abs(e.clientY - rect.top);
      const bottomDist = Math.abs(rect.bottom - e.clientY);
      return topDist < bottomDist ? '-101%' : '101%';
    };

    item.addEventListener('mouseenter', (e) => {
      const edge = getEdge(e);
      marquee.style.transition = 'none';
      marquee.style.transform = `translate3d(0, ${edge}, 0)`;
      marquee.offsetHeight;
      marquee.style.transition = 'transform 0.42s cubic-bezier(0.19, 1, 0.22, 1)';
      marquee.style.transform = 'translate3d(0, 0%, 0)';
    });

    item.addEventListener('mousemove', (e) => {
      if (reduceMotion) return;
      const rect = item.getBoundingClientRect();
      const relX = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
      const relY = ((e.clientY - rect.top) / rect.height - 0.5) * 4;
      item.style.transform = `translate3d(${relX}px, ${relY}px, 0)`;
    });

    item.addEventListener('mouseleave', (e) => {
      const edge = getEdge(e);
      item.style.transform = '';
      marquee.style.transition = 'transform 0.42s cubic-bezier(0.19, 1, 0.22, 1)';
      marquee.style.transform = `translate3d(0, ${edge}, 0)`;
    });
  });

  /* LaserFlow initialization on Gallery section */
  const laserHost = document.getElementById('laserGallerySection');
  const laserCard = document.getElementById('laserGalleryCard');
  if (laserHost && typeof window.initLaserFlow === 'function') {
    window.initLaserFlow(laserHost, {
      surfaceEl: laserCard,
      beamPosition: 0.6,
      color: '#3847ff',
      intensity: 1.8,
      flare: 1.5,
      spread: 1.5,
      spill: 1,
      fog: 0.2,
      dust: 1.6,
      revealImage: '/images/adalettv-onizleme.jpg',
      revealRadius: 220,
      revealOpacity: 0.6,
      beamWidth: 1.5,
      streaks: 1.5,
      dots: 1,
      pulse: 1.5,
      speed: 1.5,
      seed: 3,
      mouseInteraction: true,
      intro: true
    });
  }

  /* Gallery modal preview */
  const galeriModal = document.getElementById('galeriModal');
  if (galeriModal) {
    galeriModal.addEventListener('show.bs.modal', (event) => {
      const trigger = event.relatedTarget;
      if (!trigger) return;
      galeriModal.querySelector('#galeriModalBaslik').textContent = trigger.dataset.resimBaslik || '';
      const img = galeriModal.querySelector('#galeriModalImg');
      img.src = trigger.dataset.resimYol || '';
      img.alt = trigger.dataset.resimBaslik || '';
    });
  }
});
