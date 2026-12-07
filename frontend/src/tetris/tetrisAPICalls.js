export async function fetchAttempt(date) {
    const response = await fetch(
        `/api/leaderboard/${encodeURIComponent(date)}/`,
        {
            method: "GET",
            headers: {
                Accept: "application/json",
            },
        },
    );
}