export async function api(path, body, method = body ? "POST" : "GET") {
  const r = await fetch("/api/v1/" + path, {
    method,
    headers: { "Content-Type": "application/json", "X-Forma": "1" },
    body: body == null ? undefined : JSON.stringify(body),
  });
  const value = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(value.error || "Yêu cầu thất bại " + r.status);
  return value;
}
export async function sample(file) {
  const video = file.type.startsWith("video/");
  if (!video && !file.type.startsWith("image/"))
    throw Error("Chọn ảnh hoặc video");
  const el = document.createElement(video ? "video" : "img");
  el.muted = true;
  el.preload = "auto";
  const wait = (ev) =>
    new Promise((resolve, reject) => {
      el["on" + ev] = resolve;
      el.onerror = () => reject(Error("Không đọc được tệp"));
    });
  const ready = wait(video ? "loadeddata" : "load"),
    src = URL.createObjectURL(file);
  try {
    el.src = src;
    await ready;
    let canvas = document.createElement("canvas"),
      w = el.videoWidth || el.naturalWidth,
      h = el.videoHeight || el.naturalHeight;
    let scale = Math.min(1, (video ? 640 : 1200) / Math.max(w, h));
    canvas.width = w * scale;
    canvas.height = h * scale;
    const frames = [];
    for (let i = 0; i < (video ? 4 : 1); i++) {
      if (video) {
        let ready = wait("seeked");
        el.currentTime = el.duration * (0.05 + 0.3 * i);
        await ready;
      }
      canvas.getContext("2d").drawImage(el, 0, 0, canvas.width, canvas.height);
      frames.push(canvas.toDataURL("image/jpeg", 0.78));
    }
    return { frames, video, name: file.name };
  } finally {
    URL.revokeObjectURL(src);
  }
}
