/**
 * UI check: text contrast (WCAG AA) and sideways scrolling on the page you have open.
 *
 * Open the page in Chrome, press F12, choose Console, paste this whole file and press Enter.
 * Repeat at 375, 768, 1024 and 1440px wide. You want: overflow false, low [].
 * `overPhoto` counts text on top of images, which this cannot judge. Check that by eye.
 */
(() => {
  // Colours go through a 1px canvas because Tailwind 4 writes oklab(), which rgb() parsing misreads.
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const rgba = (colour) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const channel = (v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  const blend = (top, base) => [0, 1, 2].map((i) => top[i] * top[3] + base[i] * (1 - top[3]));

  const background = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const style = getComputedStyle(e);
      if (e.querySelector(":scope > img") || style.backgroundImage.includes("url(")) return null;
      const colour = rgba(style.backgroundColor);
      if (colour[3] > 0) layers.push(colour);
      if (colour[3] >= 0.95) break;
    }
    return layers.reduceRight((base, layer) => blend(layer, base), [8, 7, 6]);
  };

  const low = new Map();
  let checked = 0;
  let overPhoto = 0;
  for (const el of document.querySelectorAll("main *, header *, footer *")) {
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!hasText || el.closest("[aria-hidden=true], .sr-only, script, style")) continue;
    const box = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const colour = rgba(style.color);
    if (box.width < 2 || box.height < 2 || style.visibility === "hidden" || colour[3] < 0.05) continue;
    const bg = background(el);
    if (!bg) {
      overPhoto++;
      continue;
    }
    checked++;
    const [a, b] = [luminance(blend(colour, bg)), luminance(bg)];
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const size = parseFloat(style.fontSize);
    const need = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
    if (ratio < need) low.set(el.textContent.trim().slice(0, 40), `${ratio.toFixed(2)} (needs ${need})`);
  }

  console.log({ page: location.pathname, width: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth, checked, overPhoto, low: [...low] });
})();
