(() => {
  const enabled = matchMedia("screen and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
  const layer = document.createElement("div");
  layer.className = "cursor-particles";
  layer.setAttribute("aria-hidden", "true");

  let points = [];
  let pointer = null;
  let frame = 0;

  function distribute() {
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const columns = Math.min(12, Math.max(3, Math.ceil(width / 160)));
    const rows = Math.min(8, Math.max(2, Math.ceil(height / 145)));
    const fragment = document.createDocumentFragment();
    points = [];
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
      const dot = document.createElement("i");
      dot.style.left = x.toFixed(1) + "px";
      dot.style.top = y.toFixed(1) + "px";
      dot.style.setProperty("--size", size.toFixed(1) + "px");
      dot.style.setProperty("--rest-opacity", opacity.toFixed(2));
      fragment.append(dot);
      points.push({ dot, x, y, opacity, active: false });
    }
    layer.replaceChildren(fragment);
    if (pointer) schedule();
  }

  function paint() {
    frame = 0;
    const reach = 155;
    for (const point of points) {
      const dx = pointer ? point.x - pointer.x : 0;
      const dy = pointer ? point.y - pointer.y : 0;
      const distance = pointer ? Math.hypot(dx, dy) : Infinity;
      if (distance >= reach) {
        if (point.active) {
          point.dot.style.removeProperty("transform");
          point.dot.style.removeProperty("opacity");
          point.active = false;
        }
        continue;
      }
      const weight = (1 - distance / reach) ** 2;
      const offset = 19 * weight / Math.max(distance, 1);
      point.dot.style.transform = `translate(${(dx * offset).toFixed(2)}px, ${(dy * offset).toFixed(2)}px)`;
      point.dot.style.opacity = (point.opacity + .31 * weight).toFixed(2);
      point.active = true;
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function rest() {
    pointer = null;
    schedule();
  }

  function follow(event) {
    if (event.pointerType === "touch") {
      rest();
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
      window.addEventListener("pointermove", follow, { passive: true });
      window.addEventListener("blur", rest);
      document.documentElement.addEventListener("pointerleave", rest);
      return;
    }
    window.removeEventListener("resize", distribute);
    window.removeEventListener("pointermove", follow);
    window.removeEventListener("blur", rest);
    document.documentElement.removeEventListener("pointerleave", rest);
    cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    points = [];
    layer.remove();
  }

  enabled.addEventListener("change", update);
  update();
})();
