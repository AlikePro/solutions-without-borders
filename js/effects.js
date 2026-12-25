{
  const $$ = (s) => document.querySelectorAll(s),
    $ = (s) => document.querySelector(s);
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const wide = matchMedia("(min-width:1101px)");

  // Petals fly out of a pressed button
  if (!calm)
    document.addEventListener("click", (e) => {
      const b = e.target.closest(".btn:not(.soon)");
      if (!b) return;
      const q = b.getBoundingClientRect(),
        x = e.clientX || q.x + q.width / 2,
        y = e.clientY || q.y + q.height / 2;
      for (let i = 0; i < 14; i++) {
        const p = document.createElement("span"),
          a = (i / 14) * 6.283,
          r = 60 + Math.random() * 70;
        p.className = "petal";
        p.style.cssText = `left:${x}px;top:${y}px;background:${["#E3A72F", "#14A3A8", "#8ED8DB", "#fff"][i % 4]}`;
        document.body.append(p);
        p.animate(
          [
            { transform: "scale(.3)" },
            {
              transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(${a + 2}rad)`,
              opacity: 1,
              offset: 0.6,
            },
            {
              transform: `translate(${Math.cos(a) * r * 1.2}px,${Math.sin(a) * r * 1.2 + 50}px) rotate(${a + 5}rad) scale(.4)`,
              opacity: 0,
            },
          ],
          { duration: 900, easing: "cubic-bezier(.1,.8,.4,1)" },
        ).onfinish = () => p.remove();
      }
    });

  // Blocks slide in, numbers count up
  const count = (el) => {
    const end = +el.textContent.replace(/\D/g, ""),
      t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1500);
      el.textContent = Math.round(end * (1 - (1 - k) ** 4)).toLocaleString("en-US");
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!calm && "IntersectionObserver" in window) {
    const sel = "h2,.aims li,.parts li,.dates li,.days>li,.spk li,.tog details,.pod li";
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          e.target._up?.forEach((x) => x.classList.add("in"));
          e.target.querySelectorAll(":scope [data-n]").forEach((n) => {
            if (!n._c) {
              n._c = 1;
              count(n);
            }
          });
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    $$(sel).forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add("up");
      const host = el.matches(".pod li,h2")
        ? el.parentElement
        : wide.matches && !el.matches(".days>li,.tog details")
          ? el.parentElement
          : el;
      (host._up ??= []).push(el);
      if (host !== el) el.style.setProperty("--d", (host._up.length - 1) * 0.09 + "s");
      io.observe(host);
    });
    io.observe($(".aw .txt"));
  }

  // Effects tied to scrolling
  const root = document.documentElement,
    line = $("#line"),
    stops = [...$$(".dates li")],
    pars = [...$$(".par")],
    dock = $("#dock"),
    hero = $(".hero"),
    apply = $("#apply"),
    links = [...$$("#nav a:not(.btn)")],
    secs = links.map((a) => $(a.getAttribute("href")));
  let queued = false;
  const draw = () => {
    queued = false;
    const vh = innerHeight,
      y = scrollY;
    root.style.setProperty("--read", Math.min(1, y / Math.max(1, root.scrollHeight - vh)));
    const l = line.getBoundingClientRect(),
      tall = !wide.matches;
    const p = calm
      ? 1
      : Math.max(0, Math.min(1, tall ? (vh * 0.62 - l.top) / l.height : (vh * 0.82 - l.top) / (vh * 0.45)));
    line.style.setProperty("--p", p);
    stops.forEach((li) =>
      li.classList.toggle(
        "on",
        p >= 0.995 || p * (tall ? l.height : l.width) > (tall ? li.offsetTop + 24 : li.offsetLeft + 30),
      ),
    );
    if (!calm && y < vh * 1.2)
      pars.forEach((g) =>
        g.setAttribute("transform", `translate(0 ${y * g.dataset.k * (g.dataset.u || 1)})`),
      );
    const a = apply.getBoundingClientRect();
    dock.classList.toggle(
      "show",
      hero.getBoundingClientRect().bottom < 80 &&
        !(a.top < vh * 0.8 && a.bottom > 0) &&
        y + vh < root.scrollHeight - 260,
    );
    let now = -1;
    secs.forEach((s, i) => {
      if (s.getBoundingClientRect().top < vh * 0.4) now = i;
    });
    if (secs[now] && secs[now].getBoundingClientRect().bottom < vh * 0.3) now = -1;
    links.forEach((n, i) => n.classList.toggle("here", i === now));
  };
  const ask = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(draw);
    }
  };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  draw();
}
