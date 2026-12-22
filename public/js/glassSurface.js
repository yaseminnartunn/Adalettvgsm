(function () {
  function detectSvgBackdropSupport() {
    const ua = navigator.userAgent || '';
    const isWebkit = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg\//.test(ua);
    if (isWebkit || /Firefox\//.test(ua)) return false;
    const probe = document.createElement('div');
    probe.style.backdropFilter = 'url(#glass-probe)';
    return probe.style.backdropFilter !== '';
  }

  function buildDisplacementSvg(id, w, h, opts) {
    const borderRadius = opts.borderRadius ?? 38;
    const borderWidth = opts.borderWidth ?? 0.07;
    const brightness = opts.brightness ?? 50;
    const opacity = opts.opacity ?? 0.93;
    const blur = opts.blur ?? 11;
    const mixBlendMode = opts.mixBlendMode ?? 'difference';
    const edgeSize = Math.min(w, h) * (borderWidth * 0.5);

    const svg = `
      <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${id}-red" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="red"/>
          </linearGradient>
          <linearGradient id="${id}-blue" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="blue"/>
          </linearGradient>
          <filter id="${id}-soft" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">
            <feGaussianBlur stdDeviation="${blur}" />
          </filter>
        </defs>
        <rect x="0" y="0" width="${w}" height="${h}" fill="black"></rect>
        <rect x="0" y="0" width="${w}" height="${h}" rx="${borderRadius}" fill="url(#${id}-red)" />
        <rect x="0" y="0" width="${w}" height="${h}" rx="${borderRadius}" fill="url(#${id}-blue)" style="mix-blend-mode: ${mixBlendMode}" />
        <rect x="${edgeSize}" y="${edgeSize}" width="${Math.max(1, w - edgeSize * 2)}" height="${Math.max(1, h - edgeSize * 2)}" rx="${borderRadius}" fill="hsl(0 0% ${brightness}% / ${opacity})" filter="url(#${id}-soft)" />
      </svg>
    `;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }

  function initOne(el, index) {
    const svgSupported = detectSvgBackdropSupport();
    const borderRadius = Number(el.dataset.borderRadius || 38);
    const distortionScale = Number(el.dataset.distortionScale || -180);
    const displace = Number(el.dataset.displace || 0.5);
    const backgroundOpacity = Number(el.dataset.backgroundOpacity || 0.1);
    const saturation = Number(el.dataset.saturation || 1.2);
    const redOffset = Number(el.dataset.redOffset || 0);
    const greenOffset = Number(el.dataset.greenOffset || 10);
    const blueOffset = Number(el.dataset.blueOffset || 20);

    const uid = `glass-surface-${index}-${Math.random().toString(36).slice(2, 7)}`;
    const filterId = `glass-filter-${uid}`;

    el.style.borderRadius = `${borderRadius}px`;
    el.style.setProperty('--glass-frost', String(backgroundOpacity));
    el.style.setProperty('--glass-saturation', String(saturation));
    el.style.setProperty('--filter-id', `url(#${filterId})`);

    if (!svgSupported) {
      el.classList.add('glass-surface--fallback');
      return;
    }

    el.classList.add('glass-surface--svg');

    const svgNS = 'http://www.w3.org/2000/svg';
    const filterSvg = document.createElementNS(svgNS, 'svg');
    filterSvg.setAttribute('class', 'glass-surface__filter');
    filterSvg.setAttribute('xmlns', svgNS);
    filterSvg.innerHTML = `
      <defs>
        <filter id="${filterId}" colorInterpolationFilters="sRGB" x="0%" y="0%" width="100%" height="100%">
          <feImage class="glass-fe-img" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map" />
          <feDisplacementMap class="glass-red" in="SourceGraphic" in2="map" scale="${distortionScale + redOffset}" xChannelSelector="R" yChannelSelector="G" result="dispRed" />
          <feColorMatrix in="dispRed" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red" />
          <feDisplacementMap class="glass-green" in="SourceGraphic" in2="map" scale="${distortionScale + greenOffset}" xChannelSelector="R" yChannelSelector="G" result="dispGreen" />
          <feColorMatrix in="dispGreen" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green" />
          <feDisplacementMap class="glass-blue" in="SourceGraphic" in2="map" scale="${distortionScale + blueOffset}" xChannelSelector="R" yChannelSelector="G" result="dispBlue" />
          <feColorMatrix in="dispBlue" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue" />
          <feBlend in="red" in2="green" mode="screen" result="rg" />
          <feBlend in="rg" in2="blue" mode="screen" result="output" />
          <feGaussianBlur in="output" stdDeviation="${displace}" />
        </filter>
      </defs>
    `;
    el.prepend(filterSvg);

    const feImg = filterSvg.querySelector('.glass-fe-img');
    const updateMap = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(120, Math.round(rect.width || el.offsetWidth || 320));
      const h = Math.max(60, Math.round(rect.height || el.offsetHeight || 76));
      feImg.setAttribute('href', buildDisplacementSvg(uid, w, h, { borderRadius }));
    };

    updateMap();
    if ('ResizeObserver' in window) {
      new ResizeObserver(updateMap).observe(el);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-glass-surface]').forEach((el, idx) => initOne(el, idx));
  });
})();
