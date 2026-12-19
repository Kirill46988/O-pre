const stage = document.querySelector("#drinkStage");
const image = stage.querySelector(".drink-image");

function turnWithPointer(event) {
    const bounds = stage.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    const tiltY = Math.max(-20, Math.min(20, x * 40));
    const tiltX = Math.max(-12, Math.min(12, y * -24));

    image.style.setProperty("--tilt-x", tiltX + "deg");
    image.style.setProperty("--tilt-y", tiltY + "deg");
}

stage.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") turnWithPointer(event);
});

stage.addEventListener("pointerleave", () => {
    image.style.setProperty("--tilt-x", "0deg");
    image.style.setProperty("--tilt-y", "0deg");
});

const coffeeSweetDialog = document.querySelector("#coffeeSweetDialog");
const coffeeSweetTitle = document.querySelector("#coffeeSweetTitle");
const coffeeSweetLead = document.querySelector("#coffeeSweetLead");
const menuPanels = coffeeSweetDialog.querySelectorAll("[data-menu-panel]");
const menuNotes = coffeeSweetDialog.querySelectorAll("[data-menu-note]");

document.querySelectorAll("[data-open-menu]").forEach((button) => {
    button.addEventListener("click", () => {
        const category = button.dataset.openMenu;
        const isCoffee = category === "coffee";

        menuPanels.forEach((panel) => {
            panel.hidden = panel.dataset.menuPanel !== category;
        });
        menuNotes.forEach((note) => {
            note.hidden = note.dataset.menuNote !== category;
        });
        coffeeSweetTitle.textContent = isCoffee ? "Кава" : "Солодке";
        coffeeSweetLead.textContent = isCoffee
            ? "Обери напій до своєї паузи."
            : "Щось солодке до кави або просто так.";
        coffeeSweetDialog.showModal();
    });
});

coffeeSweetDialog.querySelector("[data-close-dialog]").addEventListener("click", () => {
    coffeeSweetDialog.close();
});
coffeeSweetDialog.addEventListener("click", (event) => {
    if (event.target === coffeeSweetDialog) coffeeSweetDialog.close();
});

// Блокуємо прокрутку сторінки, поки відкрите меню
coffeeSweetDialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));
document.querySelectorAll("[data-open-menu]").forEach((button) => {
    button.addEventListener("click", () => document.body.classList.add("dialog-open"));
});