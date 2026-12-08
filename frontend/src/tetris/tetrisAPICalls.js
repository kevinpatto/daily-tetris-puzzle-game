export async function fetchAttempt(date) {
    const response = await fetch(
        `/api/attempts/${encodeURIComponent(date)}/`,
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

    if (!data || !("attempt" in data)) {
        throw new Error("The server returned invalid attempt data.");
    }

    return data.attempt;
}

export async function saveAttempt(date, attemptData, { keepalive = false } = {}) {
    const csrfToken = document.querySelector(
        '#csrf-token-form input[name="csrfmiddlewaretoken"]',
    )?.value;

    if (!csrfToken) {
        throw new Error("CSRF token not found in the page.");
    }

    const response = await fetch(
        `/api/attempts/${encodeURIComponent(date)}/`,
        {
            method: "POST",
            credentials: "same-origin",
            keepalive,
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                "X-CSRFToken": csrfToken,
            },
            body: JSON.stringify(attemptData),
        },
    );

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(data?.error ?? `Request failed (${response.status})`);
    }

    return data;
}
