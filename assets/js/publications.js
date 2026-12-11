/* Switch publication views and handle inline BibTeX panels. */
(function () {
  "use strict";

  const view = document.getElementById("pub-view");
  if (view) {
    const list = document.getElementById("pub-list");
    const chronologicalSections = Array.from(list.children);
    const entries = Array.from(list.querySelectorAll(".pub-item"), (item) => ({
      item,
      chronologicalList: item.parentElement,
      date: item.querySelector(".pub-item__year").dateTime
    }));
    const groups = new Map([
      ["journal", { title: "Journals", items: [] }],
      ["conference", { title: "Conferences", items: [] }],
      ["working", { title: "Working Papers", items: [] }],
      ["other", { title: "Others", items: [] }]
    ]);

    const newestFirst = entries.slice().sort((a, b) => b.date.localeCompare(a.date));
    for (const { item } of newestFirst) {
      const group = groups.get(item.dataset.pubType) || groups.get("other");
      group.items.push(item);
    }

    view.addEventListener("change", function () {
      const byType = view.value === "type";
      if (byType) {
        const sections = document.createDocumentFragment();
        for (const { title, items } of groups.values()) {
          if (!items.length) continue;
          const heading = document.createElement("h2");
          heading.className = "pub-heading";
          heading.textContent = title;
          const groupList = document.createElement("ul");
          groupList.className = "pub";
          groupList.append(...items);
          sections.append(heading, groupList);
        }
        list.replaceChildren(sections);
      } else {
        for (const { item, chronologicalList } of entries) {
          chronologicalList.appendChild(item);
        }
        list.replaceChildren(...chronologicalSections);
      }
      list.classList.toggle("pub-list--by-type", byType);
    });

    view.value = "chronological";
    view.parentElement.hidden = false;
  }

  document.addEventListener("click", function (event) {
    var toggle = event.target.closest("[data-bibtex-toggle]");
    if (toggle) {
      var panel = document.getElementById(toggle.getAttribute("aria-controls"));
      if (!panel) return;
      var open = panel.hasAttribute("hidden");
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      return;
    }

    var copy = event.target.closest("[data-bibtex-copy]");
    if (!copy) return;

    var code = copy.parentNode.querySelector("code");
    if (!code) return;

    var done = function () {
      var original = copy.textContent;
      copy.textContent = "Copied";
      setTimeout(function () { copy.textContent = original; }, 1500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code.textContent).then(done, function () {});
      return;
    }

    // Fallback for browsers without the async clipboard API.
    var selection = window.getSelection();
    var range = document.createRange();
    range.selectNodeContents(code);
    selection.removeAllRanges();
    selection.addRange(range);
    try { document.execCommand("copy"); done(); } catch (e) { /* no-op */ }
    selection.removeAllRanges();
  });
})();
