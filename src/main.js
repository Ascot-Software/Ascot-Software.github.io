import "./styles.css";
import { createForest } from "./forest/index.js";

const scrolled = () => Math.min(Math.max(window.scrollY / window.innerHeight, 0), 1);
const track = () => document.documentElement.style.setProperty("--scroll", scrolled());

window.addEventListener("scroll", track, { passive: true });
track();
createForest(document.querySelector("#forest"), scrolled);
