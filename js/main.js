{
  const $$ = (s) => document.querySelectorAll(s),
    $ = (s) => document.querySelector(s);
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

  // Content from config.js
  $$("[data-date]").forEach((e) => {
    e.textContent = SITE.dates[e.dataset.date] || "To be announced";
  });
  if (SITE.email) {
    const a = $("#contact a");
    a.href = "mailto:" + SITE.email;
    a.textContent = SITE.email;
    $("#contact").hidden = false;
  }
  if (SITE.speakers.length) {
    const list = $("#spk"),
      bird = list.querySelector(".pic svg");
    list.className = "spk";
    list.textContent = "";
    for (const p of SITE.speakers) {
      const li = document.createElement("li"),
        pic = document.createElement("div"),
        h = document.createElement("h3"),
        t = document.createElement("p");
      pic.className = "pic";
      h.textContent = p.name;
      t.textContent = p.role || "";
      if (p.photo) {
        const im = new Image();
        im.src = p.photo;
        im.alt = p.name;
        pic.append(im);
      } else pic.append(bird.cloneNode(true));
      li.append(pic, h, t);
      list.append(li);
    }
  }
  const link = (a, url) => {
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
  };
  $$("[data-form]").forEach((a) => {
    const url = SITE.forms[a.dataset.form];
    if (url) {
      a.textContent = a.dataset.label;
      a.append($(".hero .btn svg").cloneNode(true));
      link(a, url);
    } else a.classList.add("soon");
  });
  $$("[data-apply]").forEach((a) => {
    if (SITE.forms.abstract) link(a, SITE.forms.abstract);
    else a.addEventListener("click", () => toggle($("#t-abstract"), true));
  });

  // Toggles
  const toggle = (d, open) => {
    if (d.classList.contains("on") === open) return;
    const b = d.querySelector(".body"),
      from = d.open ? b.offsetHeight : 0;
    d.classList.toggle("on", open);
    d.open = true;
    b.getAnimations().forEach((x) => x.cancel());
    if (calm) {
      d.open = open;
      return;
    }
    b.animate(
      { height: [from + "px", (open ? b.scrollHeight : 0) + "px"] },
      { duration: 380, easing: "cubic-bezier(.3,0,.1,1)" },
    ).onfinish = () => {
      d.open = open;
    };
  };
  $$("details").forEach((d) => {
    d.classList.toggle("on", d.open);
    d.querySelector("summary").addEventListener("click", (e) => {
      e.preventDefault();
      toggle(d, !d.classList.contains("on"));
    });
  });

  // Menu
  const nav = $("#nav"),
    menu = $("#menu");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", open);
    menu.querySelector("span").textContent = open ? "Close" : "Menu";
  };
  menu.onclick = () => setMenu(!nav.classList.contains("open"));
  nav.onclick = (e) => {
    if (e.target.closest("a")) setMenu(false);
  };
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });
}
