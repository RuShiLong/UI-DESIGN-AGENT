(() => {
  const one = (s) => document.querySelector(s),
    { work, gallery } = JSON.parse(one("#portfolio-data").content.textContent),
    area = one("textarea"),
    note = one("[role=status]");
  let index = 0,
    image = 0,
    subject = "";
  const drafts = new Map();
  // srcdoc resolves fragment links against the outer file in a sandbox.
  document.querySelectorAll('a[href^="#"]').forEach(
    (link) =>
      (link.onclick = (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const target = document.getElementById(link.hash.slice(1));
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
      }),
  );
  function openPanel(id) {
    const active = one("dialog[open]");
    if (active) active.close();
    if (id === "contact") {
      area.value = drafts.get(subject) || "";
      note.textContent = subject;
    }
    document.getElementById(id).showModal();
  }
  function render() {
    const [title, tag, desc] = work[index];
    one("#t-project").textContent = title;
    one("#project small").textContent = tag;
    one("#project p").textContent = desc;
    const extra = one("#project details");
    if (extra) {
      extra.open = false;
      extra.querySelector("p").textContent = work[index][3];
    }
    const art = one("#project .art");
    art.style.setProperty("--angle", 25 + index * 44 + image * 35 + "deg");
    art.textContent = gallery
      ? "Ảnh " + (image + 1) + " / 4"
      : "Dự án " + (index + 1) + " / " + work.length;
  }
  function step(delta) {
    if (gallery) image = (image + delta + 4) % 4;
    else index = (index + delta + work.length) % work.length;
    render();
  }
  one("#next").onclick = () => step(1);
  one("#prev").onclick = () => step(-1);
  one("#project").onkeydown = (e) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };
  document
    .querySelectorAll(".close")
    .forEach((btn) => (btn.onclick = () => btn.closest("dialog").close()));
  document.querySelectorAll("[data-open]").forEach(
    (btn) =>
      (btn.onclick = () => {
        if (btn.dataset.open === "contact")
          subject = btn.closest("#project") ? work[index][0] : "";
        openPanel(btn.dataset.open);
      }),
  );
  document.querySelectorAll("[data-project]").forEach(
    (btn) =>
      (btn.onclick = () => {
        index = Number(btn.dataset.project);
        image = 0;
        render();
        openPanel("project");
      }),
  );
  document.querySelectorAll("[data-service]").forEach(
    (btn) =>
      (btn.onclick = () => {
        subject = btn.dataset.service;
        openPanel("contact");
        if (!area.value) area.value = "Tôi quan tâm đến " + subject + ". ";
      }),
  );
  document.querySelectorAll("form").forEach((form) => {
    const formArea = form.querySelector("textarea"),
      formNote = form.querySelector("[role=status]");
    if (!formArea || !formNote) return;
    formArea.oninput = () => {
      if (form.closest("#contact")) formNote.textContent = subject;
      else formNote.textContent = "";
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!formArea.value.trim()) {
        formArea.focus();
        return;
      }
      const key = form.closest("#contact") ? subject : "__inline__";
      drafts.set(key, formArea.value);
      formNote.textContent =
        form.dataset.saved || "Đã lưu nháp trong lần xem này.";
    };
  });
  document.body.inert = false;
})();
