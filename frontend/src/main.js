import "./style.css";
if (document.querySelector("#leaderboard-table")) {
    import("./leaderboardTable.js");
}
import { initThemeToggle } from "./themeButton.js";

initThemeToggle();