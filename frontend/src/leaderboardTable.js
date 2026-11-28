// most of this was worked with GPT-6 Luna via duck.ai
// i don't really feel like distinguishing what is and what isn't generated anymore, it has just become workflow
const leaderboardElement = document.querySelector("#leaderboard-table");
const leaderboardDate = leaderboardElement?.dataset.date;
const data = await fetchLeaderboard(leaderboardDate);
const attempts = parseData(data);

if (!leaderboardDate) {
    // Not a valid leaderboard page, or no date was provided.
    // Don't run leaderboard JavaScript.
} else {
    console.log("Leaderboard date:", leaderboardDate);
}

async function fetchLeaderboard(date, filters = {}) {
    const params = new URLSearchParams({
        first_attempt: (filters.firstAttempt ?? true) ? "1" : "0",
        day_of: (filters.dayOf ?? true) ? "1" : "0",
        mode: filters.mode ?? "all",
    });

    const response = await fetch(
        `/api/leaderboard/${encodeURIComponent(date)}/?${params}`,
        {
            method: "GET",
            headers: {
                Accept: "application/json",
            },
        },
    );

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(data?.error ?? `Request failed (${response.status})`);
    }

    if (data === null) {
        throw new Error("The server did not return valid JSON.");
    }

    return data.attempts.map((attempt) => ({
        username: attempt.username,
        score: attempt.score,
        linesCleared: attempt.lines_cleared,
        firstAttempt: attempt.first_attempt,
        dayOf: attempt.day_of,
    }));
}
