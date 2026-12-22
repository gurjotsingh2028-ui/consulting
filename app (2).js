const menuToggle = document.querySelector("[data-menu-toggle]");
const menu = document.querySelector("[data-mobile-menu]");

if (menuToggle && menu) {
  const setOpen = (open) => {
    menu.hidden = !open;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.querySelector("span").textContent = open ? "Close" : "Menu";
  };

  menuToggle.addEventListener("click", () => setOpen(menu.hidden));
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      setOpen(false);
      menuToggle.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 960 && !menu.hidden) setOpen(false);
  });
}

const sceneCard = document.querySelector("[data-scene]");
const sceneCanvas = document.getElementById("scene-canvas");
let sceneRequested = false;
let sceneApp = null;

function sceneEligible() {
  if (!sceneCard || !sceneCanvas) return false;
  if (!window.matchMedia("(min-width: 960px)").matches) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch (error) {
    return false;
  }
}

function canvasHasImage(canvas) {
  try {
    const probe = document.createElement("canvas");
    probe.width = 24;
    probe.height = 24;
    const ctx = probe.getContext("2d");
    ctx.drawImage(canvas, 0, 0, 24, 24);
    const data = ctx.getImageData(0, 0, 24, 24).data;
    let min = 255;
    let max = 0;
    for (let i = 0; i < data.length; i += 4) {
      const value = (data[i] + data[i + 1] + data[i + 2]) / 3;
      if (value < min) min = value;
      if (value > max) max = value;
    }
    return max - min > 10;
  } catch (error) {
    return true;
  }
}

async function mountScene() {
  if (sceneRequested || !sceneEligible()) return;
  sceneRequested = true;
  try {
    const { Application } = await import(
      "https://cdn.jsdelivr.net/npm/@splinetool/runtime@2.0.258/build/runtime.js"
    );
    sceneApp = new Application(sceneCanvas);
    await sceneApp.load("https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode");

    for (let attempt = 0; attempt < 4; attempt += 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 600));
      if (canvasHasImage(sceneCanvas)) {
        sceneCard.classList.add("is-live");
        return;
      }
    }
    // The scene never painted on this device. The still stays in place.
  } catch (error) {
    sceneRequested = false;
  }
}

function scheduleScene() {
  if (!sceneEligible()) return;
  const start = () => {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(mountScene, { timeout: 2500 });
    } else {
      window.setTimeout(mountScene, 1200);
    }
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

scheduleScene();

let resizeTimer;
window.addEventListener("resize", () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    if (!sceneRequested) {
      scheduleScene();
      return;
    }
    if (window.innerWidth < 960 && sceneCard && sceneCard.classList.contains("is-live")) {
      sceneCard.classList.remove("is-live");
    }
  }, 400);
});
