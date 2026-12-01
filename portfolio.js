const selectors = [...document.querySelectorAll(".project-card[data-case], .case-nav a")];
const articles = [...document.querySelectorAll(".case[id]")];
const caseNav = document.querySelector(".case-switcher");

function measureCaseNav() {
  caseNav.parentElement.style.setProperty("--case-nav-height", caseNav.offsetHeight + "px");
}

measureCaseNav();
if ("ResizeObserver" in window) {
  new ResizeObserver(measureCaseNav).observe(caseNav);
}

function selectProject(id) {
  for (const article of articles) {
    article.hidden = article.id !== id;
  }
  for (const link of selectors) {
    if (link.hash === "#" + id) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function projectInAddress() {
  return articles.find(article => `#${article.id}` === window.location.hash);
}

selectProject((projectInAddress() || articles[0]).id);

for (const link of [...selectors, ...document.querySelectorAll(".next-case")]) {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    // Make the destination visible before the browser follows the fragment.
    selectProject(link.hash.slice(1));
  });
}

window.addEventListener("hashchange", () => {
  const target = projectInAddress();
  if (target) {
    selectProject(target.id);
    target.scrollIntoView({ block: "start" });
    target.focus({ preventScroll: true });
  } else if (!window.location.hash) {
    selectProject(articles[0].id);
  }
});
