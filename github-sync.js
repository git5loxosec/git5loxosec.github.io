'use strict';

async function refreshGitHubStars() {
    const container = document.getElementById('repos-container');
    if (!container) return;
    const cards = Array.from(container.querySelectorAll('[data-repo]'));
    const owner = 'git5loxosec';

    try {
        const response = await fetch('https://api.github.com/users/' + owner + '/repos?per_page=100', {
            signal: AbortSignal.timeout(5000)
        });
        if (!response.ok) return;
        const repos = await response.json();
        if (!Array.isArray(repos)) return;

        const counts = new Map();
        for (const repo of repos) {
            if (typeof repo?.name === 'string' && repo.owner?.login === owner
                && Number.isSafeInteger(repo.stargazers_count) && repo.stargazers_count >= 0) {
                counts.set(repo.name.toLowerCase(), repo.stargazers_count);
            }
        }
        for (const card of cards) {
            const count = counts.get(card.dataset.repo.toLowerCase());
            if (count !== undefined) card.querySelector('[data-stars]').textContent = count;
        }
        const stars = card => Number(card.querySelector('[data-stars]').textContent);
        cards.sort((a, b) => stars(b) - stars(a) || a.dataset.repo.localeCompare(b.dataset.repo));
        if (cards.some((card, i) => card !== container.children[i])) container.append(...cards);
    } catch {
        // The HTML already contains a sorted snapshot if GitHub is unavailable.
    }
}
refreshGitHubStars();
