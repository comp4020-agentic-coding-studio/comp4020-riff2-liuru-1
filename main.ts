const toggle = document.querySelector<HTMLButtonElement>(".nav-toggle");
const nav = document.querySelector<HTMLElement>("nav.primary");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

const here = new URL(document.baseURI).pathname.split("/").pop() || "index.html";
for (const link of document.querySelectorAll<HTMLAnchorElement>("nav.primary a")) {
  const target = new URL(link.href).pathname.split("/").pop() || "index.html";
  if (target === here) {
    link.setAttribute("aria-current", "page");
  }
}

type SiteLang = "en" | "zh";
const LANG_KEY = "site-lang";
const langToggle = document.querySelector<HTMLButtonElement>(".lang-toggle");
const titleEl = document.querySelector("title");
const titleEn = titleEl?.dataset.titleEn ?? document.title;
const titleZh = titleEl?.dataset.titleZh ?? document.title;

function applyLang(lang: SiteLang) {
  document.documentElement.lang = lang;
  document.documentElement.dataset.lang = lang;
  document.title = lang === "en" ? titleEn : titleZh;
  if (langToggle) {
    langToggle.textContent = lang === "en" ? "中文" : "English";
    langToggle.setAttribute(
      "aria-label",
      lang === "en" ? "Switch to Chinese" : "切換為英文 (switch to English)",
    );
  }
}

const savedLang = localStorage.getItem(LANG_KEY);
applyLang(savedLang === "zh" ? "zh" : "en");

langToggle?.addEventListener("click", () => {
  const next: SiteLang = document.documentElement.dataset.lang === "zh" ? "en" : "zh";
  localStorage.setItem(LANG_KEY, next);
  applyLang(next);
});
