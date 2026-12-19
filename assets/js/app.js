/* =========================================================
   Mohamed Ashraf — v2 deck
   ========================================================= */
(function () {
  "use strict";

  var deck = document.getElementById("deck");
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var dotsNav = document.getElementById("dots");
  var ticks = document.getElementById("ticks");
  var pillLabel = document.getElementById("pillLabel");
  var posLabel = document.getElementById("posLabel");
  var menu = document.getElementById("menu");
  var menuList = document.getElementById("menuList");
  var menuBtn = document.getElementById("menuBtn");
  var menuClose = document.getElementById("menuClose");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isMobile = window.matchMedia("(max-width: 900px)").matches;

  var index = 0;
  var locked = false;

  /* ---------- build index + progress ---------- */
  slides.forEach(function (s, i) {
    var name = s.getAttribute("data-chapter");

    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", name);
    b.innerHTML = '<span class="dot"></span><span class="name">' + name + "</span>";
    b.addEventListener("click", function () { go(i); });
    dotsNav.appendChild(b);

    var t = document.createElement("span");
    ticks.appendChild(t);

    var m = document.createElement("button");
    m.type = "button";
    m.innerHTML =
      '<span class="m-idx">' + (i + 1 < 10 ? "0" + (i + 1) : i + 1) + "</span>" +
      '<span class="m-name">' + name + "</span>" +
      '<span class="m-sub">' + subFor(name) + "</span>";
    m.addEventListener("click", function () { go(i); closeMenu(); });
    menuList.appendChild(m);
  });

  function subFor(name) {
    return {
      COVER: "the poster",
      CAMPAIGNS: "key visuals",
      SOCIAL: "content systems",
      IDENTITY: "brand systems",
      METHOD: "how it is built",
      ABOUT: "cairo, eg",
      CONTACT: "brief me"
    }[name] || "";
  }

  /* ---------- live clock, Cairo ---------- */
  var fmt;
  try {
    fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit", hour12: false
    });
  } catch (e) {
    fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
  }
  function tickClock() {
    var v = fmt.format(new Date());
    var nodes = document.querySelectorAll("[data-clock]");
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = v;
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ---------- terminal line ---------- */
  var typed = document.getElementById("typed");
  var terminalText = "mohamed ashraf / art direction, identity, campaign, social";
  var typeTimer = null;
  function typeLine() {
    if (!typed) return;
    clearInterval(typeTimer);
    typed.textContent = "";
    if (reduce) { typed.textContent = terminalText; return; }
    var i = 0;
    typeTimer = setInterval(function () {
      i++;
      typed.textContent = terminalText.slice(0, i);
      if (i >= terminalText.length) clearInterval(typeTimer);
    }, 26);
  }

  /* ---------- point field (igloo) ---------- */
  var canvas = document.getElementById("field");
  var ctx = canvas.getContext("2d");
  var dots = [];
  var raf = null;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  function sizeCanvas() {
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  sizeCanvas();
  window.addEventListener("resize", sizeCanvas);

  function buildDots() {
    dots = [];
    var gap = 36;
    var w = window.innerWidth, h = window.innerHeight;
    for (var y = gap; y < h; y += gap) {
      for (var x = gap; x < w; x += gap) {
        dots.push({
          x: x, y: y,
          sx: x + (Math.random() - 0.5) * 150,
          sy: y + (Math.random() - 0.5) * 150,
          d: Math.random() * 0.35,
          s: 1 + Math.random() * 1.4
        });
      }
    }
  }

  function runField() {
    if (reduce) return;
    buildDots();
    var t0 = performance.now();
    var dur = 720;
    if (raf) cancelAnimationFrame(raf);

    function frame(now) {
      var p = Math.min((now - t0) / dur, 1);
      var ease = 1 - Math.pow(1 - p, 3);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      var alpha = p < 0.55 ? 1 : Math.max(0, 1 - (p - 0.55) / 0.45);
      ctx.fillStyle = "rgba(18,16,14," + (0.5 * alpha) + ")";
      ctx.strokeStyle = "rgba(18,16,14," + (0.16 * alpha) + ")";
      ctx.lineWidth = 1;

      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        var q = Math.min(Math.max((ease - d.d) / (1 - d.d || 1), 0), 1);
        var x = d.sx + (d.x - d.sx) * q;
        var y = d.sy + (d.y - d.sy) * q;
        ctx.beginPath();
        ctx.arc(x, y, d.s * (0.4 + 0.6 * q), 0, 6.2832);
        ctx.fill();
        if (q > 0.82 && i % 41 === 0) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 36, y);
          ctx.lineTo(x + 36, y + 36);
          ctx.stroke();
        }
      }
      if (p < 1) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
    raf = requestAnimationFrame(frame);
  }

  /* ---------- navigation ---------- */
  function paint() {
    slides.forEach(function (s, i) {
      s.classList.toggle("is-active", i === index);
      s.setAttribute("aria-hidden", i === index ? "false" : "true");
    });
    Array.prototype.forEach.call(dotsNav.children, function (b, i) {
      b.classList.toggle("on", i === index);
      b.setAttribute("aria-current", i === index ? "true" : "false");
    });
    Array.prototype.forEach.call(ticks.children, function (t, i) {
      t.classList.toggle("on", i <= index);
    });
    var name = slides[index].getAttribute("data-chapter");
    pillLabel.textContent = name;
    posLabel.textContent = name;
  }

  function go(i, silent) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === index) return;
    index = i;
    paint();
    if (!silent) runField();
    if (slides[index].classList.contains("s-cover")) typeLine();
    if (isMobile) {
      slides[index].scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }
  function next() { go(index + 1); }
  function prev() { go(index - 1); }

  document.getElementById("nextBtn").addEventListener("click", next);
  document.getElementById("prevBtn").addEventListener("click", prev);

  document.addEventListener("keydown", function (e) {
    if (menu.classList.contains("open")) {
      if (e.key === "Escape") closeMenu();
      return;
    }
    if (["ArrowRight", "ArrowDown", "PageDown", " "].indexOf(e.key) > -1) {
      e.preventDefault(); next();
    } else if (["ArrowLeft", "ArrowUp", "PageUp"].indexOf(e.key) > -1) {
      e.preventDefault(); prev();
    } else if (e.key === "Home") { go(0); }
    else if (e.key === "End") { go(slides.length - 1); }
  });

  /* wheel: one deliberate step per gesture, never a trapped scroll */
  var wheelAcc = 0, wheelTimer = null;
  deck.addEventListener("wheel", function (e) {
    if (isMobile) return;
    e.preventDefault();
    if (locked) return;
    wheelAcc += e.deltaY;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(function () { wheelAcc = 0; }, 180);
    if (Math.abs(wheelAcc) < 30) return;
    var dir = wheelAcc > 0 ? 1 : -1;
    wheelAcc = 0;
    if ((dir > 0 && index === slides.length - 1) || (dir < 0 && index === 0)) return;
    locked = true;
    go(index + dir);
    setTimeout(function () { locked = false; }, 780);
  }, { passive: false });

  /* touch */
  var ty = null;
  deck.addEventListener("touchstart", function (e) {
    ty = e.touches[0].clientY;
  }, { passive: true });
  deck.addEventListener("touchend", function (e) {
    if (isMobile || ty === null) return;
    var dy = ty - e.changedTouches[0].clientY;
    if (Math.abs(dy) > 50) { dy > 0 ? next() : prev(); }
    ty = null;
  }, { passive: true });

  /* ---------- buttons inside slides ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-go]"), function (b) {
    b.addEventListener("click", function () { go(parseInt(b.getAttribute("data-go"), 10)); });
  });

  /* ---------- menu ---------- */
  function openMenu() {
    menu.classList.add("open");
    menu.setAttribute("aria-hidden", "false");
    menuBtn.setAttribute("aria-expanded", "true");
  }
  function closeMenu() {
    menu.classList.remove("open");
    menu.setAttribute("aria-hidden", "true");
    menuBtn.setAttribute("aria-expanded", "false");
  }
  menuBtn.addEventListener("click", function () {
    menu.classList.contains("open") ? closeMenu() : openMenu();
  });
  menuClose.addEventListener("click", closeMenu);

  /* ---------- right rail ---------- */
  Array.prototype.forEach.call(document.querySelectorAll(".railcard"), function (card) {
    var head = card.querySelector(".railcard__head");
    head.addEventListener("click", function () {
      var open = card.getAttribute("data-open") === "true";
      Array.prototype.forEach.call(document.querySelectorAll(".railcard"), function (c) {
        c.setAttribute("data-open", "false");
        c.querySelector(".railcard__head").setAttribute("aria-expanded", "false");
      });
      card.setAttribute("data-open", open ? "false" : "true");
      head.setAttribute("aria-expanded", open ? "false" : "true");
    });
  });

  /* ---------- copy email ---------- */
  var copyBtn = document.getElementById("copyMail");
  var copyNote = document.getElementById("copyNote");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var mail = "Ashraf.Artworks@gmail.com";
      function done() {
        copyNote.textContent = "[ COPIED ]";
        setTimeout(function () { copyNote.textContent = ""; }, 2200);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mail).then(done, done);
      } else {
        done();
      }
    });
  }

  /* ---------- mobile: track the visible slide ---------- */
  if (isMobile && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          index = slides.indexOf(en.target);
          paint();
        }
      });
    }, { root: deck, threshold: 0.55 });
    slides.forEach(function (s) { io.observe(s); });
  }

  /* ---------- start ---------- */
  paint();
  typeLine();
  if (!reduce) setTimeout(runField, 260);
})();
