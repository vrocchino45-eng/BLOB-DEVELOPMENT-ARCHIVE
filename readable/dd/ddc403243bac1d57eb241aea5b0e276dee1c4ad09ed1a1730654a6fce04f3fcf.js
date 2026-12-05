export class FadeOverlay {
  constructor() {
    this.el = document.getElementById("fadeOverlay");
  }

  fadeIn() {
    if (!this.el) return;
    this.el.style.opacity = "1";
  }

  fadeOut() {
    if (!this.el) return;
    this.el.style.opacity = "0";
  }
}
