(() => {
    'use strict';

    const dialog = document.querySelector('.clip-player');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    const video = dialog.querySelector('video');
    const title = dialog.querySelector('h2');
    const download = dialog.querySelector('.clip-download');
    const subtitles = dialog.querySelector('select');
    const spanishOption = subtitles.querySelector('[value="es"]');
    const clips = Array.from(document.querySelectorAll('.clip'));
    const english = document.documentElement.lang === 'en';

    let preferredLanguage = english ? 'en' : '';

    function applySubtitles() {
        for (const track of video.textTracks) {
            track.mode = track.language === subtitles.value ? 'showing' : 'disabled';
        }
    }

    subtitles.addEventListener('change', () => {
        preferredLanguage = subtitles.value;
        applySubtitles();
    });

    // Let the browser initialize the tracks before selecting one.
    function selectLanguage() {
        subtitles.value = spanishOption.disabled && preferredLanguage === 'es' ? '' : preferredLanguage;
    }
    video.addEventListener('loadedmetadata', () => {
        selectLanguage();
        applySubtitles();
    });

    // Keep the selector in sync with the player's native captions menu.
    video.textTracks.addEventListener('change', () => {
        if (!dialog.open || video.readyState < 1) return;
        const active = Array.from(video.textTracks).filter(track => track.mode === 'showing');
        if (active.length > 1) {
            applySubtitles();
        } else {
            subtitles.value = active.length ? active[0].language : '';
        }
    });

    function addTrack(url, lang, label) {
        const track = document.createElement('track');
        track.kind = 'subtitles';
        track.srclang = lang;
        track.label = label;
        track.src = url;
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

        // The five demos without narration already have Spanish text on screen.
        spanishOption.hidden = spanishOption.disabled = !spot;
        selectLanguage();
        video.poster = clip.querySelector('img').src;
        video.src = clip.href;
        const base = new URL(spot ? 'dem' : clip.id, clip.href).href;
        const version = new URL(clip.href).search;
        if (spot) addTrack(base + '-es.vtt' + version, 'es', 'Español');
        addTrack(base + '-en.vtt' + version, 'en', 'English');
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
