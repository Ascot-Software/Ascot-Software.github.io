import { createForest } from "./forest/index.js";

const loader = document.querySelector(".loader");
const scrolled = () => Math.min(Math.max(window.scrollY / window.innerHeight, 0), 1);
const track = () => document.documentElement.style.setProperty("--scroll", scrolled());
const reveal = () => {
  loader.dataset.done = "";
};

window.addEventListener("scroll", track, { passive: true });
track();
loader.addEventListener("transitionend", (event) => event.target === loader && loader.remove());
createForest(document.querySelector("#forest"), scrolled).then(reveal, reveal);
