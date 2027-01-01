(function () {
  var downloads = window.PLUUU_DOWNLOADS || {};

  function formatSize(bytes) {
    return (bytes / 1000000).toFixed(1).replace(".", ",") + " MB";
  }

  document.querySelectorAll("[data-download]").forEach(function (link) {
    var key = link.getAttribute("data-download");
    var item = downloads[key];
    if (!item || !item.available || !item.url) {
      return;
    }
    link.setAttribute("href", item.url);
    if (item.filename) {
      link.setAttribute("download", item.filename);
    }
    if (item.version && (item.sizeText || item.bytes)) {
      link.textContent = "Version " + item.version + " · " + (item.sizeText || formatSize(item.bytes));
    }
  });

  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var target = document.getElementById(button.getAttribute("data-copy"));
      if (!target) {
        return;
      }
      var text = target.textContent.trim();
      var done = function () {
        button.textContent = "Kopiert";
        setTimeout(function () {
          button.textContent = "Code kopieren";
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          button.textContent = text;
        });
      } else {
        button.textContent = text;
      }
    });
  });

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (item) {
      item.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var reveals = document.querySelectorAll(".reveal");
  reveals.forEach(function (el, index) {
    el.style.setProperty("--reveal-delay", Math.min(index % 6, 5) * 45 + "ms");
  });

  function finishCount(el) {
    el.textContent = el.getAttribute("data-count");
    el.removeAttribute("data-counting");
  }

  function showAll() {
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
    document.querySelectorAll("[data-count]").forEach(finishCount);
  }

  if (reduce || !("IntersectionObserver" in window)) {
    showAll();
    return;
  }

  function countUp(el) {
    var target = Number(el.getAttribute("data-count"));
    if (!isFinite(target)) {
      return;
    }
    var start = performance.now();
    var duration = 700;
    function frame(now) {
      var progress = Math.min(1, (now - start) / duration);
      el.textContent = String(Math.round(target * progress));
      if (progress < 1) {
        requestAnimationFrame(frame);
      }
    }
    requestAnimationFrame(frame);
  }

  document.querySelectorAll("[data-count]").forEach(function (el) {
    el.textContent = "0";
  });

  function finishPassedCounters() {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      if (el.getBoundingClientRect().bottom < 0) {
        finishCount(el);
      }
    });
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }
        entry.target.classList.add("is-visible");
        var counter = entry.target.querySelector("[data-count]");
        if (counter && counter.textContent === "0") {
          countUp(counter);
        }
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  window.addEventListener("scroll", finishPassedCounters, { passive: true });

  reveals.forEach(function (el) {
    observer.observe(el);
  });

  var layers = document.querySelectorAll("[data-parallax]");
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  if (!finePointer || !layers.length) {
    return;
  }

  var ticking = false;
  function move() {
    var y = window.scrollY || 0;
    layers.forEach(function (layer, index) {
      var shift = Math.max(-18, Math.min(18, y * (index === 0 ? 0.04 : 0.02)));
      layer.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0)";
    });
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(move);
      }
    },
    { passive: true }
  );
})();
