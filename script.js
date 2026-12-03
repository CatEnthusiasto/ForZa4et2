const player = document.querySelector(".player");
const video = player.querySelector("video");
let filmOpener;

if (typeof player.showModal === "function") {
  for (const link of document.querySelectorAll("[data-open-film]")) {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      filmOpener = link;
      player.showModal();
      document.body.classList.add("film-open");
      video.play().catch(() => {
        // The native controls remain available if the browser blocks playback.
      });
    });
  }

  player.querySelector(".player-close").addEventListener("click", () => player.close());

  player.addEventListener("click", event => {
    if (event.target !== player) return;
    const rect = player.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) {
      player.close();
    }
  });

  player.addEventListener("close", () => {
    video.pause();
    document.body.classList.remove("film-open");
    filmOpener?.focus({ preventScroll: true });
  });
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

for (const motion of document.querySelectorAll(".site-motion")) {
  const clip = motion.querySelector("video");
  const toggle = motion.querySelector(".motion-toggle");
  const label = toggle.dataset.motionLabel;
  let inView = false;
  let requestedPlayback;

  function updatePlayback() {
    const mayPlay = inView && !player.open && (requestedPlayback ?? !reducedMotion.matches);
    if (!mayPlay) {
      clip.pause();
      return;
    }
    if (!clip.hasAttribute("src")) clip.src = clip.dataset.motionSrc;
    clip.play().catch(() => {
      // Leave the static image or the current frame visible when playback is blocked.
    });
  }

  clip.addEventListener("playing", () => {
    motion.classList.add("has-played", "is-playing");
    toggle.setAttribute("aria-label", `Приостановить ${label}`);
  });

  clip.addEventListener("pause", () => {
    motion.classList.remove("is-playing");
    toggle.setAttribute("aria-label", `Запустить ${label}`);
  });

  toggle.addEventListener("click", () => {
    requestedPlayback = clip.paused;
    updatePlayback();
  });

  reducedMotion.addEventListener("change", updatePlayback);
  player.addEventListener("toggle", updatePlayback);

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= 0.25;
    updatePlayback();
  }, { threshold: 0.25 });
  observer.observe(motion);
  toggle.hidden = false;
}

const tabs = document.querySelector(".menu-tabs");
const menuBoard = document.querySelector(".menu-board");
const buttons = [...tabs.querySelectorAll("[data-menu-tab]")];
const panes = buttons.map(button => document.querySelector(`#menu-${button.dataset.menuTab}`));

tabs.setAttribute("role", "tablist");
tabs.hidden = false;
menuBoard.setAttribute("data-enhanced", "");

buttons.forEach((button, index) => {
  const panel = panes[index];
  button.setAttribute("role", "tab");
  button.setAttribute("aria-controls", panel.id);
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", button.id);
  panel.tabIndex = 0;

  button.addEventListener("click", () => selectMenu(index));
  button.addEventListener("keydown", event => {
    const next = {
      ArrowRight: (index + 1) % buttons.length,
      ArrowLeft: (index + buttons.length - 1) % buttons.length,
      Home: 0,
      End: buttons.length - 1
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectMenu(next);
    buttons[next].focus();
  });
});

function selectMenu(index) {
  buttons.forEach((button, itemIndex) => {
    const active = itemIndex === index;
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
    panes[itemIndex].hidden = !active;
  });
}

selectMenu(0);
