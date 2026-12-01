const cards = [...document.querySelectorAll(".project-card[data-case]")];
const articles = [...document.querySelectorAll(".case[id]")];

function selectProject(id) {
  for (const article of articles) {
    article.hidden = article.id !== id;
  }
  for (const card of cards) {
    if (card.dataset.case === id) {
      card.setAttribute("aria-current", "true");
    } else {
      card.removeAttribute("aria-current");
    }
  }
}

function projectInAddress() {
  return articles.find(article => `#${article.id}` === window.location.hash);
}

selectProject((projectInAddress() || articles[0]).id);

for (const card of cards) {
  card.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    // Make the destination visible before the browser follows the fragment.
    selectProject(card.dataset.case);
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
