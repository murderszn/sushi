// Small faceted sugar grains in front of the featured pieces. Only render
// while the pointer moves or the grains are settling into place.
(() => {
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine)');
  if (!ctx) return;

  const vertices = [[1,0,0],[0,1,0],[-1,0,0],[0,-1,0],[0,0,1.25],[0,0,-1.25]];
  const faces = [[0,1,4],[1,2,4],[2,3,4],[3,0,4],[1,0,5],[2,1,5],[3,2,5],[0,3,5]];
  // Position, radius and depth
  const grains = [
    [.476,.32,4,.45],[.52,.18,7,.72],[.537,.215,2,.84],[.464,.625,3,.45],
    [.407,.51,6,.91],[.442,.45,2,.53],[.582,.858,5,.68],[.63,.816,2,.78],
    [.811,.735,4,.64],[.926,.62,6,.82],[.956,.64,2,.45],[.75,.07,3,.62]
  ];
  let x = 0, y = 0, targetX = 0, targetY = 0, frame, width, height;

  function drawGrain([u,v,size,depth], index) {
    const a = index + x * 2, b = index * 2.7 - y * 2;
    const radius = size * width / 1400;
    const points = vertices.map(([i,j,k]) => {
      const px = i * Math.cos(a) + k * Math.sin(a);
      const pz = k * Math.cos(a) - i * Math.sin(a);
      const py = j * Math.cos(b) - pz * Math.sin(b);
      const z = j * Math.sin(b) + pz * Math.cos(b);
      const scale = radius / (1 - z * .12);
      return [px * scale, py * scale, z];
    });
    ctx.save();
    ctx.translate(width * u + x * depth * 38, height * v + y * depth * 33);
    for (const [i,j,k] of faces) {
      const [ax,ay,az] = points[i], [bx,by,bz] = points[j], [cx,cy,cz] = points[k];
      if ((bx-ax)*(cy-ay) - (by-ay)*(cx-ax) <= 0) continue;
      const light = (.55 * (az+bz+cz) - (.3*(ax+bx+cx) + .78*(ay+by+cy))/radius) / 1.9;
      ctx.fillStyle = `rgba(255,246,236,${Math.min(1,.18 + .74 * Math.max(0,light)**3)})`;
      ctx.beginPath();
      ctx.moveTo(ax,ay);
      ctx.lineTo(bx,by);
      ctx.lineTo(cx,cy);
      ctx.fill();
    }
    ctx.restore();
  }

  function render() {
    frame = null;
    ctx.clearRect(0,0,width,height);
    if (!motion.matches || width < 901) return;
    x += (targetX - x) * .14;
    y += (targetY - y) * .14;
    grains.forEach(drawGrain);
    if (Math.abs(targetX-x) + Math.abs(targetY-y) > .001) frame = requestAnimationFrame(render);
  }
  function target(dx,dy) {
    targetX = dx;
    targetY = dy;
    if (!frame) frame = requestAnimationFrame(render);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio,2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio,ratio);
    target(0,0);
  }
  hero.addEventListener('pointermove', event => {
    if (!motion.matches || width < 901) return;
    const bounds = canvas.getBoundingClientRect();
    target((event.clientX-bounds.left)/width - .5, (event.clientY-bounds.top)/height - .5);
  });
  hero.addEventListener('pointerleave', () => target(0,0));
  motion.addEventListener('change', resize);
  new ResizeObserver(resize).observe(canvas);
})();
