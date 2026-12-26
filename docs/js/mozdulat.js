// The films of the movements. No player controls: a film starts under the mouse and pauses when the mouse leaves; when it is over, a click starts it again. A finger or the keyboard starts and stops it.
// A browser lets a page make a sound only after the first click somewhere on it. Until then the film runs silent and says that a click brings the sound.
// The films have no background. WebM shows that everywhere but in Safari, HEVC (mp4) only there, and each plays the other one with a black ground: so the browser's maker decides.
(() => {
  const T = window.KOTO?.t || {}, apple = /apple/i.test(navigator.vendor || ''), calm = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.mozdulat').forEach(box => {
    const film = box.querySelector('video'), cap = box.querySelector('figcaption'), hint = box.querySelector('.nemult'), chips = [...box.querySelectorAll('.filmek a')], slow = document.createElement('button'); let tempo = 1, over = false;
    if (apple) film.src = film.dataset.mp4; film.controls = false; film.disablePictureInPicture = true; film.preservesPitch = true; film.tabIndex = 0; film.setAttribute('role', 'button');
    const name = () => film.setAttribute('aria-label', (T.mozdulatInditas || '') + cap.textContent), play = async () => { film.playbackRate = tempo; film.muted = false; hint.hidden = true; try { await film.play(); } catch (e) { if (e.name !== 'NotAllowedError') return; film.muted = true; try { await film.play(); hint.hidden = false; } catch {} } }, again = () => { film.currentTime = 0; play(); };
    name(); slow.type = 'button'; slow.className = 'lassu'; const draw = () => { slow.textContent = T.lassitva || '½'; slow.setAttribute('aria-pressed', tempo < 1); film.defaultPlaybackRate = film.playbackRate = tempo; }; draw();
    slow.addEventListener('click', () => { tempo = tempo < 1 ? 1 : .4; draw(); if (film.ended) again(); else if (film.paused) play(); }); box.querySelector('.filmgombok').append(slow);
    film.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; over = true; if (!film.ended && !calm.matches) play(); });
    film.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; over = false; film.pause(); });
    const press = () => { if (film.ended || film.muted && !film.paused) again(); else if (film.paused) play(); else film.pause(); };
    film.addEventListener('click', press); film.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } });
    for (const a of chips) a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); for (const q of chips) q.toggleAttribute('aria-current', q === a); film.poster = a.dataset.kep; film.src = apple ? a.dataset.mp4 : a.href; cap.innerHTML = a.nextElementSibling.innerHTML; name(); play(); });
    film.addEventListener('play', () => { film.playbackRate = tempo; try { window.KOTO_LEJATSZO?.yt?.pauseVideo?.(); } catch {} });
    if (!navigator.connection?.saveData) new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); film.preload = 'auto'; } }, { rootMargin: '200px' }).observe(film);      // so that it starts at once
  });
})();
