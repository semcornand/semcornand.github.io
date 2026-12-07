const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const narrowScreen = window.matchMedia("(max-width: 600px)");
const motionButton = document.querySelector(".motion-button");
const hero = document.querySelector(".hero");
const emblem = document.querySelector(".emblem");
const embers = document.querySelector(".embers");
const sectionLinks = [...document.querySelectorAll('.topbar nav a[href^="#"]')];
const sectionTargets = sectionLinks.map(link => document.querySelector(link.hash));
const animated = new Set();
const sparkColors = ["#ffd19b", "#ffae6f", "#ff854b", "#93dec3"];
let enabled = false;
let savedPreference = null;
let frame = 0;
let burstTime = 0;

try { savedPreference = localStorage.getItem("curry-smp-motion"); } catch { /* local files can disable storage */ }

function setMotion(value) {
    enabled = value;
    document.documentElement.classList.toggle("motion-on", enabled);
    motionButton.setAttribute("aria-pressed", String(enabled));
    if (enabled) {
        makeEmbers();
    } else {
        for (const animation of animated) animation.cancel();
        animated.clear();
        embers.replaceChildren();
        document.querySelectorAll(".tap-spark").forEach(spark => spark.remove());
        emblem.style.removeProperty("--look-x");
        emblem.style.removeProperty("--look-y");
    }
}
motionButton.hidden = false;
setMotion(!reducedMotion.matches && savedPreference !== "off");
motionButton.addEventListener("click", () => {
    setMotion(!enabled);
    savedPreference = enabled ? "on" : "off";
    try { localStorage.setItem("curry-smp-motion", savedPreference); } catch { /* use for this page only */ }
});
reducedMotion.addEventListener("change", event => setMotion(!event.matches && savedPreference !== "off"));
narrowScreen.addEventListener("change", () => { if (enabled) makeEmbers(); });

function makeEmbers() {
    const count = narrowScreen.matches ? 24 : 48;
    const field = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
        const ember = document.createElement("i");
        const angle = i * 2.39996;
        const radius = 15 + i / count * 30;
        ember.style.setProperty("--top", (50 + Math.sin(angle) * radius) + "%");
        ember.style.setProperty("--left", (50 + Math.cos(angle) * radius) + "%");
        ember.style.setProperty("--size", (2 + i % 5) + "px");
        ember.style.setProperty("--ink", sparkColors[i % sparkColors.length]);
        ember.style.setProperty("--period", (4 + (i % 7) * .63) + "s");
        ember.style.setProperty("--delay", (-i * .27) + "s");
        ember.style.setProperty("--drift", Math.cos(angle) * 28 + "px");
        field.append(ember);
    }
    embers.replaceChildren(field);
}

function animateEntry(target, frames, options) {
    if (!enabled || typeof target.animate !== "function") return;
    const animation = target.animate(frames, options);
    animated.add(animation);
    animation.finished.then(() => animated.delete(animation), () => animated.delete(animation));
}

if ("IntersectionObserver" in window) {
    const show = new IntersectionObserver(entries => {
        let index = 0;
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            show.unobserve(entry.target);
            animateEntry(entry.target, [
                { opacity: .18, transform: "translateY(17px) scale(.986)" },
                { opacity: 1, transform: "none" }
            ], { duration: 540, delay: Math.min(7, index++) * 49, easing: "cubic-bezier(.19,.62,.22,1)", fill: "backwards" });
        }
    }, { threshold: .12 });
    document.querySelectorAll(".start-strip > div, .section-head, .path-card, .command-list li, .guide-grid article, .recipes")
        .forEach(element => show.observe(element));
    new IntersectionObserver(([entry]) => hero.classList.toggle("hero-paused", !entry.isIntersecting)).observe(hero);
}

function refreshNavigation() {
    frame = 0;
    const distance = document.documentElement.scrollHeight - window.innerHeight;
    document.documentElement.style.setProperty("--read", distance > 0 ? Math.min(1, window.scrollY / distance) : 0);
    let active = -1;
    sectionTargets.forEach((section, index) => {
        if (section.getBoundingClientRect().top <= window.innerHeight * .42) active = index;
    });
    sectionLinks.forEach((link, index) => {
        if (index === active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
    });
}
function requestNavigationRefresh() {
    if (!frame) frame = requestAnimationFrame(refreshNavigation);
}
window.addEventListener("scroll", requestNavigationRefresh, {passive: true});
window.addEventListener("resize", requestNavigationRefresh, {passive: true});
window.addEventListener("load", requestNavigationRefresh, {once: true});
document.addEventListener("toggle", requestNavigationRefresh, true);
requestNavigationRefresh();

hero.addEventListener("pointermove", event => {
    if (!enabled || event.pointerType !== "mouse") return;
    const box = hero.getBoundingClientRect();
    emblem.style.setProperty("--look-x", ((event.clientX - box.left) / box.width - .5) * 22 + "deg");
    emblem.style.setProperty("--look-y", (.5 - (event.clientY - box.top) / box.height) * 19 + "deg");
}, {passive: true});
hero.addEventListener("pointerleave", () => {
    emblem.style.removeProperty("--look-x");
    emblem.style.removeProperty("--look-y");
});
document.addEventListener("pointermove", event => {
    if (!enabled || event.pointerType !== "mouse") return;
    const card = event.target.closest(".path-card, .guide-grid article");
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty("--shine-x", 100 * (event.clientX - box.left) / box.width + "%");
    card.style.setProperty("--shine-y", 100 * (event.clientY - box.top) / box.height + "%");
}, {passive: true});

document.addEventListener("click", event => {
    const control = event.target.closest("summary, .button, .topbar nav a[href^='#']");
    if (!enabled || !control || performance.now() - burstTime < 190) return;
    burstTime = performance.now();
    const box = control.getBoundingClientRect();
    const x = event.detail ? event.clientX : box.left + box.width / 2;
    const y = event.detail ? event.clientY : box.top + box.height / 2;
    const count = narrowScreen.matches ? 6 : 12;
    for (let i = 0; i < count; i++) {
        const angle = i * 2 * Math.PI / count;
        const reach = 20 + i % 4 * 13;
        const spark = document.createElement("i");
        spark.className = "tap-spark";
        spark.setAttribute("aria-hidden", "true");
        spark.style.setProperty("--left", x + "px");
        spark.style.setProperty("--top", y + "px");
        spark.style.setProperty("--tx", Math.cos(angle) * reach + "px");
        spark.style.setProperty("--ty", Math.sin(angle) * reach + "px");
        spark.style.setProperty("--ink", sparkColors[i % sparkColors.length]);
        spark.addEventListener("animationend", () => spark.remove(), {once: true});
        document.body.append(spark);
    }
});

document.addEventListener("input", event => {
    const target = event.target.closest("input[data-target]");
    if (!target) return;
    requestNavigationRefresh();
    const id = target.dataset.target;
    const rows = document.querySelectorAll("#" + id + " [data-search], [data-extra='" + id + "'] [data-search]");
    const visible = [...rows].filter(row => !row.hidden);
    if (!target.value.trim()) return;
    visible.slice(0, 8).forEach((row, i) => animateEntry(row,
        [{opacity: .44, transform: "translateY(6px)"}, {opacity: 1, transform: "none"}],
        {duration: 260, delay: i * 25, easing: "ease-out", fill: "backwards"}));
});
