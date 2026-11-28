import "./style.css";
if (document.querySelector("#leaderboard-table")) {
    import("./leaderboardAPICalls.js");
    import("./leaderboardTableRender.js");
}
import { initThemeToggle } from "./themeButton.js";

initThemeToggle();