(() => {
    'use strict';

    const dialog = document.querySelector('.clip-player');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    const video = dialog.querySelector('video');
    const title = dialog.querySelector('h2');
    const download = dialog.querySelector('.clip-download');
    const clips = Array.from(document.querySelectorAll('.clip'));
    const english = document.documentElement.lang === 'en';

    function addTrack(url, lang, label) {
        const track = document.createElement('track');
        track.kind = 'subtitles';
        track.srclang = lang;
        track.label = label;
        track.src = url;
        track.default = english && lang === 'en';
        video.append(track);
    }

    function showClip(clip, play) {
        const spot = clip.closest('.spots');
        const name = clip.querySelector('strong').textContent;
        title.textContent = name;
        download.href = clip.href;
        download.download = 'DEM-' + clip.id + '.mp4';
        download.setAttribute('aria-label', (english ? 'Download ' : 'Descargar ') + name + ' (MP4)');
        dialog.classList.toggle('wide', clip.id === 'tv');

        video.poster = clip.querySelector('img').src;
        video.src = clip.href;
        const base = new URL(spot ? 'dem' : clip.id, clip.href).href;
        if (spot) addTrack(base + '-es.vtt', 'es', 'Español');
        addTrack(base + '-en.vtt', 'en', 'English');
        dialog.showModal();
        // Native controls remain available when the browser blocks playback.
        if (play) video.play().catch(() => {});
    }

    for (const clip of clips) {
        clip.setAttribute('aria-haspopup', 'dialog');
        clip.addEventListener('click', event => {
            if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            showClip(clip, true);
        });
    }

    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
        video.pause();
        video.removeAttribute('src');
        video.removeAttribute('poster');
        video.replaceChildren();
        video.load();
    });

    // A direct link from the README opens the selected clip without autoplay.
    const selected = clips.find(clip => '#' + clip.id === location.hash);
    if (selected) showClip(selected, false);
})();
