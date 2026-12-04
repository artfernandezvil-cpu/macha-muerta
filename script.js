const menu = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav-links");
function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    navigation.classList.toggle("is-open", open);
}
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
navigation.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menu.focus();
    }
});

const viewer = document.querySelector("#viewer");
const photo = viewer.querySelector("img");
const previous = viewer.querySelector("[data-prev]");
const next = viewer.querySelector("[data-next]");
let slides = [];
let current = 0;

function showSlide(offset = 0) {
    current = (current + offset + slides.length) % slides.length;
    const slide = slides[current];
    photo.src = slide.href;
    photo.alt = slide.caption;
    document.querySelector("#viewer-caption").textContent = slide.caption;
    document.querySelector("#viewer-index").textContent = slides.length > 1 ? (current + 1) + " / " + slides.length : "";
    previous.hidden = next.hidden = slides.length === 1;
}
document.querySelectorAll(".collection-cover, .record-cover, .gig-poster, .merch-photo").forEach(link => {
    link.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const group = link.closest(".collection");
        const title = group ? group.querySelector("strong").textContent : (link.closest(".merch-item")?.querySelector("h3").textContent || link.querySelector("img").alt);
        slides = group ? Array.from(group.querySelector("template").content.querySelectorAll("a"), a => ({
            href: a.getAttribute("href"), caption: a.dataset.caption
        })) : [{href: link.href, caption: link.closest("article").querySelector(".record-info span")?.textContent.trim() || title}];
        current = 0;
        document.querySelector("#viewer-title").textContent = title;
        showSlide();
        viewer.showModal();
    });
});
previous.onclick = () => showSlide(-1);
next.onclick = () => showSlide(1);
viewer.querySelector("[data-close]").onclick = () => viewer.close();
viewer.addEventListener("click", event => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") { event.preventDefault(); showSlide(1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); showSlide(-1); }
});

/* Reproducción sin salir del sitio; la URL original sigue disponible. */
const videoDialog = document.querySelector("#video-viewer");
const videoFrame = videoDialog.querySelector(".video-frame");
document.querySelectorAll(".clip").forEach(link => {
    link.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const url = new URL(link.href);
        const id = url.hostname === "youtu.be" ? url.pathname.slice(1) : url.searchParams.get("v");
        if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id) || typeof videoDialog.showModal !== "function") return;
        event.preventDefault();
        const title = link.querySelector("strong").textContent;
        videoDialog.querySelector("#video-title").textContent = title;
        videoDialog.querySelector(".video-fallback a").href = link.href;
        const frame = document.createElement("iframe");
        frame.title = title;
        frame.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
        frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        frame.allowFullscreen = true;
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        videoFrame.replaceChildren(frame);
        videoDialog.showModal();
    });
});
videoDialog.querySelector("[data-video-close]").onclick = () => videoDialog.close();
videoDialog.addEventListener("click", e => { if (e.target === videoDialog) videoDialog.close(); });
videoDialog.addEventListener("close", () => videoFrame.replaceChildren());

/* Navegación táctil del archivo fotográfico. */
let touchStart = null;
photo.addEventListener("touchstart", e => { touchStart = e.touches[0].clientX; }, {passive:true});
photo.addEventListener("touchend", e => {
    if (touchStart === null) return;
    const delta = e.changedTouches[0].clientX - touchStart;
    if (Math.abs(delta) > 55 && slides.length > 1) showSlide(delta < 0 ? 1 : -1);
    touchStart = null;
}, {passive:true});
photo.addEventListener("touchcancel", () => { touchStart = null; }, {passive:true});

/* Contacto directo, sin formulario que prometa un envío inexistente. */
const copyMail = document.querySelector(".copy-mail");
const status = document.querySelector(".copy-status");
if (navigator.clipboard && window.isSecureContext) {
    copyMail.hidden = false;
    copyMail.onclick = async () => {
        try {
            await navigator.clipboard.writeText("machamuerta.mm@gmail.com");
            status.textContent = "Correo copiado.";
        } catch {
            status.textContent = "No se pudo copiar. Puedes seleccionar el correo.";
        }
    };
}

/* Ubicación actual en el menú, sin alterar el orden del documento. */
const navItems = Array.from(navigation.querySelectorAll("a[href^='#']"));
const targets = navItems.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
let ticking = false;
function updateNavigation() {
    ticking = false;
    let active = null;
    const threshold = Math.max(100, Math.min(window.innerHeight * .3, 220));
    for (const target of targets) {
        if (target.getBoundingClientRect().top <= threshold) active = target.id;
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) active = "contacto";
    navItems.forEach(a => {
        if (a.hash === "#" + active) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
    });
}
window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateNavigation); }
}, {passive:true});
window.addEventListener("resize", updateNavigation);
updateNavigation();
