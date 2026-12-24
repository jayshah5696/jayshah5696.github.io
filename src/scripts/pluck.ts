// Kolam dividers are two strings. Cross one with the pointer and it rings, then settles.
const live = new WeakSet<SVGElement>();
let lastY = 0, lastX = 0;

function ring(svg: SVGElement, at: number, force: number) {
  if (live.has(svg)) return;
  live.add(svg);
  const { width: w, height: h } = (svg as SVGSVGElement).viewBox.baseVal, mid = h / 2;
  const strings = [...svg.querySelectorAll<SVGPathElement>('path')], rest = strings.map((p) => p.getAttribute('d')!);
  const waves = rest.map((_, i) => (i ? 1 : -1) * (mid - 2)), step = w / 160, half = w / (rest[0].length > 300 ? 8 : 4);
  const start = performance.now();
  const tick = (time: number) => {
    const t = (time - start) / 1000;
    if (t > 1.8 || !svg.isConnected) {
      strings.forEach((p, i) => p.setAttribute('d', rest[i]));
      live.delete(svg);
      return;
    }
    strings.forEach((p, i) => {
      let d = '';
      for (let x = 0; x <= w; x += step) {
        const far = Math.abs(x - at) / w, late = Math.max(0, t - far * 0.35);
        const pull = force * Math.exp(-late * 3.2) * Math.sin(late * 42 + i) * Math.sin((Math.PI * x) / w) * Math.exp(-far * 3);
        const y = Math.max(0.6, Math.min(h - 0.6, mid + waves[i] * Math.sin((Math.PI * x) / half) + pull));
        d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(2)}`;
      }
      p.setAttribute('d', d);
    });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  addEventListener('pointermove', (e) => {
    const x0 = lastX, y0 = lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    for (const svg of document.querySelectorAll<SVGSVGElement>('[data-pluck]')) {
      const b = svg.getBoundingClientRect(), mid = b.top + b.height / 2;
      if (e.clientX < b.left || e.clientX > b.right || Math.abs(x0 - lastX) > 400) continue;
      if ((y0 - mid) * (lastY - mid) <= 0 && y0 !== lastY)
        ring(svg, ((e.clientX - b.left) / b.width) * svg.viewBox.baseVal.width, Math.min(9, 3 + Math.abs(lastY - y0) * 0.35));
    }
  }, { passive: true });
}
