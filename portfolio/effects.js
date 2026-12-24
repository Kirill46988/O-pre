(() => {
  "use strict";
  const field = document.querySelector(".field");
  const svg = field?.querySelector("svg");
  const hero = document.querySelector(".hero");
  if (!field || !svg || !hero) return;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(pointer: fine)");
  const flowers = Array.from(svg.querySelectorAll(".flower"), element => {
    const match = element.getAttribute("transform")?.match(/translate\(([\d.-]+)\s+([\d.-]+)\)/);
    return match ? { element, x: Number(match[1]), y: Number(match[2]) } : null;
  }).filter(Boolean);
  let pointer = null;
  let lit = new Set();
  let frame = 0;
  const smooth = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  function clearLight(element) {
    element.classList.remove("is-lit");
    element.style.removeProperty("--bloom-scale");
    element.style.removeProperty("--bloom-strength");
  }
  function render() {
    frame = 0;
    const heroRect = hero.getBoundingClientRect();
    const progress = Math.max(0, -heroRect.top / Math.max(1, heroRect.height));
    const fade = reducedMotion.matches ? 1 : 1 - smooth(0.04, 0.88, progress);
    field.style.setProperty("--scroll-opacity", fade.toFixed(3));
    const next = new Set();
    const matrix = svg.getScreenCTM();
    const rect = field.getBoundingClientRect();
    if (pointer && matrix && fade > 0 && finePointer.matches && !reducedMotion.matches &&
        pointer.x >= rect.left && pointer.x <= rect.right &&
        pointer.y >= rect.top && pointer.y <= rect.bottom) {
      const point = new DOMPoint(pointer.x, pointer.y).matrixTransform(matrix.inverse());
      field.style.setProperty("--pointer-x", (pointer.x - rect.left) + "px");
      field.style.setProperty("--pointer-y", (pointer.y - rect.top) + "px");
      field.style.setProperty("--spot-opacity", "1");
      for (const flower of flowers) {
        const distance = Math.hypot((flower.x - point.x) * matrix.a, (flower.y - point.y) * matrix.d);
        if (distance > 150) continue;
        const strength = 1 - smooth(0, 150, distance);
        next.add(flower.element);
        flower.element.classList.add("is-lit");
        flower.element.style.setProperty("--bloom-scale", (1 + 0.5 * strength).toFixed(3));
        flower.element.style.setProperty("--bloom-strength", strength.toFixed(3));
      }
    } else {
      field.style.setProperty("--spot-opacity", "0");
    }
    for (const element of lit) if (!next.has(element)) clearLight(element);
    lit = next;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  document.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;
    pointer = { x: event.clientX, y: event.clientY };
    schedule();
  }, { passive: true });
  function clearPointer() { pointer = null; schedule(); }
  document.documentElement.addEventListener("pointerleave", clearPointer);
  window.addEventListener("blur", clearPointer);
  window.addEventListener("scroll", clearPointer, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  reducedMotion.addEventListener("change", clearPointer);
  schedule();
})();
