const caseLinks = [...document.querySelectorAll(".case-link")];
const casePanels = new Map(
  caseLinks.map((link) => [link.hash, document.getElementById(link.hash.slice(1))])
);

let activeCase;

function showCase(hash) {
  if (hash === activeCase) return;

  for (const [panelHash, panel] of casePanels) {
    const isActive = panelHash === hash;
    if (panelHash === activeCase) panel.querySelector("video").pause();
    panel.hidden = !isActive;
  }

  for (const link of caseLinks) {
    if (link.hash === hash) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  }

  activeCase = hash;
}

function showCaseFromHash() {
  const hash = window.location.hash;
  if (casePanels.has(hash)) {
    showCase(hash);
  } else if (!activeCase || !hash || hash === "#demos") {
    showCase(caseLinks[0].hash);
  }
}

for (const link of caseLinks) {
  link.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;

    event.preventDefault();
    if (link.hash !== window.location.hash) {
      history.pushState(null, "", link.hash);
    }
    showCase(link.hash);

    const panel = casePanels.get(link.hash);
    if (panel.getBoundingClientRect().top > window.innerHeight * 0.65) {
      panel.scrollIntoView({ block: "start" });
    }
  });
}

window.addEventListener("hashchange", showCaseFromHash);
showCaseFromHash();

const copyButton = document.getElementById("copy-bibtex");
const bibtex = document.querySelector("#bibtex-code code");
const copyStatus = document.getElementById("copy-status");

copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(bibtex.textContent);
    copyStatus.textContent = "BibTeX copied.";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(bibtex);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = "BibTeX selected. Use your browser’s copy command.";
  }
});

const experimentCarousel = document.querySelector(".experiment-carousel");
const experimentPanels = [...experimentCarousel.querySelectorAll(".experiment-panel")];
const experimentDots = experimentCarousel.querySelector(".experiment-dots");
const experimentStatus = document.getElementById("experiment-status");
const previousExperiment = document.getElementById("previous-experiment");
const nextExperiment = document.getElementById("next-experiment");
let experimentIndex = 0;

const experimentTitles = experimentPanels.map((panel) => panel.querySelector("h4").textContent);
const experimentButtons = experimentTitles.map((title, index) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.className = "experiment-dot";
  dot.title = title;
  dot.setAttribute("aria-label", `Show experiment ${index + 1}: ${title}`);
  dot.setAttribute("aria-controls", "experiment-panels");
  dot.addEventListener("click", () => showExperiment(index));
  experimentDots.append(dot);
  return dot;
});

function showExperiment(index, announce = true) {
  experimentIndex = (index + experimentPanels.length) % experimentPanels.length;
  experimentPanels.forEach((panel, panelIndex) => {
    const isActive = panelIndex === experimentIndex;
    panel.hidden = !isActive;
    if (isActive) {
      experimentButtons[panelIndex].setAttribute("aria-current", "true");
    } else {
      experimentButtons[panelIndex].removeAttribute("aria-current");
    }
  });
  if (announce) {
    experimentStatus.textContent = `Experiment ${experimentIndex + 1} of ${experimentPanels.length}. ${experimentTitles[experimentIndex]}.`;
  }
}

previousExperiment.addEventListener("click", () => showExperiment(experimentIndex - 1));
nextExperiment.addEventListener("click", () => showExperiment(experimentIndex + 1));
showExperiment(0, false);
experimentCarousel.classList.add("is-interactive");
previousExperiment.hidden = false;
nextExperiment.hidden = false;
experimentDots.hidden = false;
