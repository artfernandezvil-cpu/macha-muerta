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
document.querySelectorAll(".collection-cover, .record-cover").forEach(link => {
    link.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const group = link.closest(".collection");
        const title = group ? group.querySelector("strong").textContent : link.querySelector("img").alt;
        slides = group ? Array.from(group.querySelector("template").content.querySelectorAll("a"), a => ({
            href: a.getAttribute("href"), caption: a.dataset.caption
        })) : [{href: link.href, caption: link.closest("article").querySelector(".record-info span").textContent.trim()}];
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
    if (event.key === "ArrowRight") showSlide(1);
    if (event.key === "ArrowLeft") showSlide(-1);
});
