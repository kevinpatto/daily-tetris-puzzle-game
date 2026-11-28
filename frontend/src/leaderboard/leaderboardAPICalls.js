export async function fetchLeaderboard(date, filters = {}) {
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