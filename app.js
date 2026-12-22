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

function sceneEligible() {
  if (!sceneCard || !sceneCanvas) return false;
  if (!window.matchMedia("(min-width: 900px)").matches) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch (error) {
    return false;
  }
}

async function mountScene() {
  if (sceneRequested || !sceneEligible()) return;
  sceneRequested = true;
  try {
    const { Application } = await import(
      "https://cdn.jsdelivr.net/npm/@splinetool/runtime@2.0.258/build/runtime.js"
    );
    const app = new Application(sceneCanvas);
    await app.load("https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode");
    sceneCard.classList.add("is-live");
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
    if (!sceneRequested) scheduleScene();
  }, 400);
});
