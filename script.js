// When the page is opened straight from the file (double-clicked, not Live Server),
// browsers block CSS masks, so the Download shapes use a simpler fallback (style.css)
if (location.protocol === "file:") {
  document.documentElement.classList.add("is-file");
}

// Mobile menu: open/close the full-screen nav when the hamburger is clicked
const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");

function setMenu(isOpen) {
  navMenu.classList.toggle("open", isOpen);
  menuToggle.classList.toggle("open", isOpen);    // turns ☰ into ✕
  document.body.classList.toggle("menu-open", isOpen); // stops the page behind from scrolling
  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

menuToggle.addEventListener("click", function () {
  setMenu(!navMenu.classList.contains("open"));
});

// Close the menu when a link inside it is tapped
navMenu.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    setMenu(false);
  });
});

// Give the navbar a white background once the page has been scrolled
const navbar = document.getElementById("navbar");

window.addEventListener("scroll", function () {
  navbar.classList.toggle("scrolled", window.scrollY > 10);
});

// If the screen is made wide again (desktop), close the mobile menu
window.addEventListener("resize", function () {
  if (window.innerWidth > 1024) {
    setMenu(false);
  }
});

// ---------------------------------------------------------------
// Saver of the Month video: starts playing by itself about 2 seconds
// after the video scrolls into view (or when you hover over it).
// While it plays, the card comes forward and the flowers fade back.
// ---------------------------------------------------------------
const saverVideo = document.getElementById("saver-video");
const saverIframe = document.getElementById("saver-iframe");
let saverTimer = null;
let saverStarted = false;
let saverLoaded = false;

// Remember when the YouTube player has finished loading
saverIframe.addEventListener("load", function () {
  saverLoaded = true;
  if (saverStarted) sendPlay();   // the 2 seconds ran out before it loaded
});

// Send a command to the YouTube player inside the iframe
// (this works because the video URL has enablejsapi=1)
function youtubeCommand(name) {
  saverIframe.contentWindow.postMessage(
    JSON.stringify({ event: "command", func: name, args: [] }),
    "*"
  );
}

function sendPlay() {
  youtubeCommand("mute");      // browsers only allow muted videos to start on their own
  youtubeCommand("playVideo");
  // send again shortly after, in case the player was still getting ready
  setTimeout(function () { youtubeCommand("playVideo"); }, 800);
}

function startSaverVideo() {
  if (saverStarted) return;
  saverStarted = true;
  if (saverLoaded) sendPlay();          // otherwise the "load" listener above sends it
  saverVideo.classList.add("playing");  // CSS: card forward, flowers fade back
}

// Wait 2 seconds, then play (cancelled if you scroll away first)
function queueSaverVideo() {
  if (saverStarted || saverTimer) return;
  saverTimer = setTimeout(startSaverVideo, 2000);
}

function cancelSaverVideo() {
  clearTimeout(saverTimer);
  saverTimer = null;
}

// Watch for the video coming into view (at least half of it visible)
const saverObserver = new IntersectionObserver(function (entries) {
  if (entries[0].isIntersecting) {
    queueSaverVideo();
  } else {
    cancelSaverVideo();
  }
}, { threshold: 0.5 });

saverObserver.observe(saverVideo);
saverVideo.addEventListener("mouseenter", queueSaverVideo);

// ---------------------------------------------------------------
// Scroll reveal: each part of the page fades and slides up into place
// the first time it scrolls onto the screen (animation in style.css).
// ---------------------------------------------------------------

// Each group is one row of things; items in the same group come in one
// after another, 0.12s apart, instead of all at once.
const revealGroups = [
  ".header h1",
  ".header-div",
  ".headerBG",
  ".security",
  ".why-p1, .why-piggyvest h2, .why-p2",
  ".plan",
  ".rates-btn",
  ".investify",
  ".invest-card",
  ".saver-video",
  ".saver-text",
  ".openhouse-frame",
  ".testimonials h2",
  ".testimonial",
  ".featured-bar",
  ".download-icon, .download h2, .download-btns",
  ".footer-col"
];

// People who turn animations off in their device settings see everything straight away
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduceMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);   // only animate once
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

  revealGroups.forEach(function (selector) {
    document.querySelectorAll(selector).forEach(function (el, i) {
      el.classList.add("reveal");
      // stagger: 0s, 0.12s, 0.24s ... (restarts every 3 items, one row of cards)
      el.style.setProperty("--delay", (i % 3) * 0.12 + "s");
      revealObserver.observe(el);
    });
  });

  // "As featured in": the label and logos pop in one by one, left to right,
  // just after the white bar appears (all are watched together via the bar)
  const featuredBar = document.querySelector(".featured-bar");
  const featuredItems = featuredBar.querySelectorAll("p, img");

  featuredItems.forEach(function (el, i) {
    el.classList.add("reveal", "reveal-pop");
    el.style.setProperty("--delay", 0.3 + i * 0.2 + "s");   // 0.3s, 0.5s, 0.7s ...
  });

  const featuredObserver = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      featuredItems.forEach(function (el) { el.classList.add("in-view"); });
      featuredObserver.disconnect();
    }
  }, { threshold: 0.5 });

  featuredObserver.observe(featuredBar);
}

// ---------------------------------------------------------------
// OpenHouse card: wobbles into a tilt when the mouse enters,
// and wobbles back to straight when it leaves (animations in style.css)
// ---------------------------------------------------------------
const openhouseFrame = document.querySelector(".openhouse-frame");
const openhouseCard = document.querySelector(".openhouse-card");

// only on devices with a real mouse (no hover on touch screens)
if (window.matchMedia("(hover: hover)").matches) {
  openhouseFrame.addEventListener("mouseenter", function () {
    openhouseCard.classList.remove("tilt-out");
    openhouseCard.classList.add("tilt-in");
  });

  openhouseFrame.addEventListener("mouseleave", function () {
    openhouseCard.classList.remove("tilt-in");
    openhouseCard.classList.add("tilt-out");
  });
}
