import "./style.css";

import {initThemeToggle} from "./themeButton.js";

initThemeToggle();

if (document.querySelector("#leaderboard-table")) {
    import("./leaderboard/leaderboard.js");
}