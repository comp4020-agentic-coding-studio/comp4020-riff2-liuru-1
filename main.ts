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

// Count-up animation for the "CBETA in numbers" stats strip.
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const statNumbers = document.querySelectorAll<HTMLElement>(".stat-number");

function animateStat(el: HTMLElement) {
  const finalText = el.textContent?.trim() ?? "";
  const match = finalText.match(/^([\d,.]+)(.*)$/);
  if (!match) return;
  const [, numeral, suffix] = match;
  const target = Number.parseFloat(numeral.replace(/,/g, ""));
  if (Number.isNaN(target)) return;
  const decimals = numeral.includes(".") ? numeral.split(".")[1].length : 0;
  const useThousands = numeral.includes(",");
  const duration = 1400;
  const start = performance.now();

  function tick(now: number) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    const value = target * eased;
    const formatted = useThousands
      ? value.toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : value.toFixed(decimals);
    el.textContent = formatted + suffix;
    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = finalText;
    }
  }

  requestAnimationFrame(tick);
}

if (statNumbers.length && !reduceMotion) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          animateStat(entry.target as HTMLElement);
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.4 },
  );
  for (const el of statNumbers) observer.observe(el);
}
