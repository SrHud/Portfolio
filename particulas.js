(() => {
  const enabled = matchMedia("screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
  const finePointer = matchMedia("(any-hover: hover) and (any-pointer: fine)");
  const layer = document.createElement("div");
  layer.className = "cursor-particles";
  layer.setAttribute("aria-hidden", "true");

  let points = [];
  let pointer = null;
  let frame = 0;
  let hoverTimer = 0;

  function distribute() {
    if (!finePointer.matches) pointer = null;
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const spacing = finePointer.matches ? 160 : 260;
    const columns = Math.min(12, Math.max(2, Math.ceil(width / spacing)));
    const rows = Math.min(8, Math.max(2, Math.ceil(height / (spacing * .9))));
    const fragment = document.createDocumentFragment();
    points = [];
    // Start and finish just outside the viewport so each loop is seamless.
    const travel = height + 24;
    layer.style.setProperty("--rise", -travel + "px");
    // Repeat the same irregular pattern when returning to this viewport size.
    let seed = 473;
    function sample() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }

    for (let i = 0; i < columns * rows; i++) {
      const x = ((i % columns + .13 + .74 * sample()) / columns) * width;
      const y = ((Math.floor(i / columns) + .12 + .76 * sample()) / rows) * height;
      const size = 1.6 + 1.45 * sample();
      const opacity = .14 + .12 * sample();
      const speed = (13 + 9 * sample()) * (finePointer.matches ? 1 : .6);
      const drift = (i % 2 ? -1 : 1) * (3 + 4 * sample());
      const bubble = document.createElement("span");
      bubble.style.left = x.toFixed(1) + "px";
      bubble.style.setProperty("--drift", drift.toFixed(2) + "px");
      bubble.style.animationDuration = (travel / speed).toFixed(3) + "s";
      bubble.style.animationDelay = (-(height + 12 - y) / speed).toFixed(3) + "s";
      const dot = document.createElement("i");
      dot.style.setProperty("--size", size.toFixed(1) + "px");
      dot.style.setProperty("--rest-opacity", opacity.toFixed(2));
      bubble.append(dot);
      fragment.append(bubble);
      points.push({ bubble, dot, x, opacity, active: false });
    }
    layer.replaceChildren(fragment);
    if (pointer) schedule();
  }

  function paint() {
    frame = 0;
    clearTimeout(hoverTimer);
    const reach = 164;
    // Read the moving origins together, before updating the reaction on the inner dots.
    const nearby = new Map();
    if (pointer) {
      for (const point of points) {
        if (Math.abs(point.x - pointer.x) <= reach + 8) {
          nearby.set(point, point.bubble.getBoundingClientRect());
        }
      }
    }
    for (const point of points) {
      const origin = nearby.get(point);
      const dx = origin ? origin.x - pointer.x : 0;
      const dy = origin ? origin.y - pointer.y : 0;
      const distance = origin ? Math.hypot(dx, dy) : Infinity;
      if (distance >= reach) {
        if (point.active) {
          point.dot.style.removeProperty("transform");
          point.dot.style.removeProperty("opacity");
          point.active = false;
        }
        continue;
      }
      const weight = (1 - distance / reach) ** 1.6;
      const offset = 19 * weight / Math.max(distance, 1);
      const scale = (1 + .35 * weight).toFixed(2);
      point.dot.style.transform = `translate(${(dx * offset).toFixed(2)}px, ${(dy * offset).toFixed(2)}px) scale(${scale})`;
      point.dot.style.opacity = (point.opacity + .46 * weight).toFixed(2);
      point.active = true;
    }
    // The bubbles keep rising past a stationary pointer. CSS handles the drift on its own.
    if (pointer && !document.hidden) hoverTimer = setTimeout(schedule, 100);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function rest() {
    clearTimeout(hoverTimer);
    pointer = null;
    schedule();
  }

  function visibilityChanged() {
    layer.classList.toggle("is-paused", document.hidden);
    if (document.hidden) rest();
  }

  function follow(event) {
    if (!finePointer.matches || event.pointerType === "touch") {
      if (pointer) rest();
      return;
    }
    pointer = { x: event.clientX, y: event.clientY };
    schedule();
  }

  function update() {
    if (enabled.matches) {
      document.body.prepend(layer);
      distribute();
      window.addEventListener("resize", distribute);
      finePointer.addEventListener("change", distribute);
      window.addEventListener("pointermove", follow, { passive: true });
      window.addEventListener("blur", rest);
      document.documentElement.addEventListener("pointerleave", rest);
      document.addEventListener("visibilitychange", visibilityChanged);
      visibilityChanged();
      return;
    }
    window.removeEventListener("resize", distribute);
    finePointer.removeEventListener("change", distribute);
    window.removeEventListener("pointermove", follow);
    window.removeEventListener("blur", rest);
    document.documentElement.removeEventListener("pointerleave", rest);
    document.removeEventListener("visibilitychange", visibilityChanged);
    clearTimeout(hoverTimer);
    cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    points = [];
    layer.remove();
  }

  enabled.addEventListener("change", update);
  update();
})();
