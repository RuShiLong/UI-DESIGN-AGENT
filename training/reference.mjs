// Positive examples only. Compare measured regions, without labeling other designs as disliked.
export function inspectRegions() {
  const style = (s) => getComputedStyle(document.querySelector(s));
  const head = style("header"),
    photo = style(".hero figure");
  return {
    navigation: {
      surface: head.backgroundColor,
      roundBottom: parseFloat(head.borderBottomLeftRadius) > 0,
      uppercase: style("header nav a").textTransform === "uppercase",
      serif: style(".logo").fontFamily.includes("Times"),
    },
    portrait: {
      ratio: photo.aspectRatio,
      framed: parseFloat(style(".hero .photo").borderTopWidth) > 0,
      badges: document.querySelectorAll(".hero .photo strong").length,
    },
  };
}
export function learnRegions(example, candidates) {
  if (example?.localTraining !== true) return null;
  const learned = {};
  for (const key of ["navigation", "portrait"]) {
    const desired = example[key];
    if (!desired) continue;
    const fields = Object.keys(desired);
    const matches = candidates.filter(
      (x) =>
        fields.length === Object.keys(x[key]).length &&
        fields.every(
          (f) => Object.hasOwn(x[key], f) && x[key][f] === desired[f],
        ),
    );
    if (!matches.length) throw Error("Không có vùng khớp " + key);
    learned[key] = { prototype: desired, sources: matches.map((x) => x.id) };
  }
  return learned;
}

export function referenceCss() {
  return `
body {background:#090909;color:#fff}
body.A header,body header{display:flex;width:min(94%,1240px);margin:0 auto;background:#171717;border:0;border-radius:0 0 26px 26px;justify-content:space-between;align-items:center;padding:6px 4%;gap:12px;position:sticky;top:0;z-index:4}
body header a,body header nav .cta{color:#fff;background:transparent;text-decoration:none}
body header .logo{font:28px 'Times New Roman',serif;letter-spacing:-2px}
body header nav{display:flex;gap:5px;padding:0;background:transparent;flex-wrap:wrap;align-items:center;justify-content:center}
body header nav a,body header nav .cta{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 12px;font:bold 11px Arial;text-transform:uppercase;border-radius:16px;white-space:nowrap;cursor:pointer}
body header nav a:hover,body header nav .cta:hover,body header nav :focus-visible{background:#fff;color:#111}
body header :focus-visible{outline:2px solid white;outline-offset:2px}
html{scroll-padding-top:90px}
@media(max-width:720px){
body.A header,body header{width:100%;gap:3px;justify-content:center;flex-wrap:wrap;position:relative;padding:8px 6px}
body header nav{width:100%;display:grid;gap:2px;grid-template-columns:repeat(3,minmax(0,1fr))}body header nav:has(>:nth-child(4):last-child){grid-template-columns:repeat(2,minmax(0,1fr))}
body header nav a,body header nav .cta{padding:6px 2px;font-size:10px}
html{scroll-padding-top:16px}}
`;
}
export function portraitCss() {
  return `
.A .hero .photo,.photo{box-sizing:border-box;position:relative;margin:auto;width:min(80%,285px);border:1px solid #383838;border-radius:18px;padding:9px}
.photo figure{position:relative;overflow:hidden;margin:0;aspect-ratio:9/16;border-radius:12px}
.photo svg{width:100%;height:100%;position:absolute;display:block}
.photo figcaption{position:absolute;bottom:8%;left:50%;transform:translateX(-50%);background:white;color:#111;white-space:nowrap;padding:4px 9px;font:600 10px/1.6 monospace}
.photo strong{position:absolute;top:14%;left:-10%;border-radius:8px;background:white;color:#111;padding:9px 14px;box-shadow:0 4px 15px #0003;font:700 12px Arial}
.photo strong+strong{top:auto;bottom:calc(8% + 40px);left:12%}
@media(max-width:500px){.photo strong{font-size:12px;padding:8px 12px}.photo figcaption{font-size:10px}}
`;
}
