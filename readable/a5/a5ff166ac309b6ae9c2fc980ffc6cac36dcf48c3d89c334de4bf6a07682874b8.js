export class TitleScreen {
  constructor() {
    this.el = document.getElementById("titleScreen");
  }

  show(title, subtitle) {
    if (!this.el) return;
    this.el.innerHTML = `<h1>${title}</h1><p>${subtitle}</p>`;
    this.el.style.display = "flex";
  }

  hide() {
    if (!this.el) return;
    this.el.style.display = "none";
  }
}
