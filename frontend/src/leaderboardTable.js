// most of this was worked with GPT-6 Luna via duck.ai
// i don't really feel like distinguishing what is and what isn't generated anymore, it has just become workflow
const leaderboardElement = document.querySelector("#leaderboard-table");
const leaderboardDate = leaderboardElement?.dataset.date;

if (!leaderboardDate) {
    // Not a valid leaderboard page, or no date was provided.
    // Don't run leaderboard JavaScript.
} else {
    console.log("Leaderboard date:", leaderboardDate);
}