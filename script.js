// SpamDrafter — site de téléchargement : ciel étoilé, cartes qui s'inclinent, galerie, dernière version publiée.
(() => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Ciel étoilé qui scintille doucement (comme le fond de l'application) ----------
  const canvas = document.getElementById("stars");
  const ctx = canvas.getContext("2d");
  let stars = [];
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(innerWidth * innerHeight / 9000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: Math.random() * 1.3 + 0.3, phase: Math.random() * Math.PI * 2, speed: 0.4 + Math.random() * 1.2,
      gold: Math.random() < 0.12,
    }));
  }
  function draw(t) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const s of stars) {
      const a = calm ? 0.6 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase + t / 1000 * s.speed));
      ctx.globalAlpha = a;
      ctx.fillStyle = s.gold ? "#FFD84D" : "#E9DEFF";
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!calm) requestAnimationFrame(draw);
  }
  resize(); addEventListener("resize", resize); requestAnimationFrame(draw);

  // ---------- Cartes qui s'inclinent sous la souris ----------
  if (!calm && matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".tilt").forEach(el => {
      const base = getComputedStyle(el).transform === "none" ? "" : getComputedStyle(el).transform;
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `${base} perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  // ---------- Galerie ----------
  const shot = document.getElementById("shot"), caption = document.getElementById("shot-caption");
  const tabs = document.querySelectorAll(".tabs button");
  tabs.forEach(tab => tab.addEventListener("click", () => {
    tabs.forEach(t => t.setAttribute("aria-selected", String(t === tab)));
    shot.style.opacity = 0;
    const img = new Image();
    img.onload = () => { shot.src = img.src; shot.alt = tab.dataset.caption; caption.textContent = tab.dataset.caption; shot.style.opacity = 1; };
    img.src = `images/${tab.dataset.shot}.webp`;
  }));
  // Flèches gauche / droite pour passer d'une capture à l'autre.
  document.querySelector(".tabs").addEventListener("keydown", e => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const list = [...tabs], i = list.findIndex(t => t.getAttribute("aria-selected") === "true");
    const next = list[(i + (e.key === "ArrowRight" ? 1 : list.length - 1)) % list.length];
    next.focus(); next.click();
  });

  // ---------- Capture en grand ----------
  const box = document.getElementById("lightbox"), boxImg = document.getElementById("lightbox-img");
  function open(src, alt) { boxImg.src = src; boxImg.alt = alt; box.showModal(); }
  document.querySelector(".zoom").addEventListener("click", () => open(shot.src, shot.alt));
  document.querySelectorAll(".hand-card img, .split .frame img").forEach(img => {
    img.style.cursor = "zoom-in"; img.addEventListener("click", () => open(img.src, img.alt));
  });
  box.addEventListener("click", () => box.close());

  // ---------- Dernière version publiée (sans traceur : simple lecture de la page publique des versions) ----------
  fetch("https://api.github.com/repos/RoiYanou/SpamDrafter/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
    .then(r => r.ok ? r.json() : null)
    .then(rel => {
      if (!rel) return;
      const version = (rel.tag_name || "").replace(/^v/, "");
      if (version) document.querySelectorAll(".js-version").forEach(el => el.textContent = version);
      const setup = (rel.assets || []).find(a => /Setup\.exe$/i.test(a.name));
      if (setup) document.querySelectorAll(".js-size").forEach(el => el.textContent = `${Math.round(setup.size / 1048576)} Mo`);
    })
    .catch(() => { /* hors ligne ou limite atteinte : on garde les valeurs écrites dans la page */ });
})();
