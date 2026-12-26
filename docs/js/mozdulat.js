// The films of the movements. No player controls: the mouse over a film only starts it, once; it plays on when the mouse leaves. A click pauses it, goes on, or starts it again when it is over; so do a finger and the keyboard. A lesson that starts to play pauses it.
// A browser lets a page make a sound only after the first click somewhere on it. Until then the film runs silent and says that a click brings the sound.
// The films have no background. WebM shows that everywhere but in Safari, HEVC (mp4) only there, and each plays the other one with a black ground: so the browser's maker decides.
// Slow motion has a sound of its own (name-lassu.mp3): the same movements slower, with strings that ring as always. The film itself is silent then and follows that sound, because a stretched pluck sounds broken.
(() => {
  const T = window.KOTO?.t || {}, LASSU = .4, apple = /apple/i.test(navigator.vendor || ''), calm = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.mozdulat').forEach(box => {
    const film = box.querySelector('video'), cap = box.querySelector('figcaption'), hint = box.querySelector('.nemult'), chips = [...box.querySelectorAll('.filmek a')], slow = document.createElement('button'), hang = new Audio(); let lassu = false, silent = false, stopped = false, lassuCim = film.dataset.lassu, timer = 0;
    if (apple) film.src = film.dataset.mp4; film.controls = false; film.disablePictureInPicture = true; film.tabIndex = 0; film.setAttribute('role', 'button'); hang.preload = 'auto';
    const refused = e => e.name === 'NotAllowedError', hush = () => { silent = true; hint.hidden = false; };
    // the picture follows the sound: a little faster or slower, and the sound jumps only when they are far apart
    const follow = () => { if (!lassu || film.paused || silent || hang.paused || hang.seeking || film.seeking || hang.readyState < 1) return; const off = hang.currentTime - film.currentTime / LASSU; if (Math.abs(off) > .6) hang.currentTime = film.currentTime / LASSU; else film.playbackRate = LASSU * (1 + Math.max(-.3, Math.min(.3, off))); };
    const play = async () => {
      hint.hidden = true; silent = stopped = false; film.playbackRate = film.defaultPlaybackRate = lassu ? LASSU : 1; film.muted = lassu;
      if (lassu) { if (!hang.src.endsWith(lassuCim.replace(/^[./]+/, ''))) hang.src = lassuCim; hang.currentTime = film.currentTime / LASSU; const a = hang.play(), f = film.play(); a.catch(e => { if (refused(e) && lassu) hush(); }); f.catch(() => hang.pause()); return; }
      hang.pause(); try { await film.play(); } catch (e) { if (!refused(e)) return; film.muted = true; try { await film.play(); hush(); } catch {} }
    }, again = () => { film.currentTime = 0; play(); };
    const name = () => film.setAttribute('aria-label', (T.mozdulatInditas || '') + cap.textContent), draw = () => slow.setAttribute('aria-pressed', lassu); name(); slow.type = 'button'; slow.className = 'lassu'; slow.textContent = T.lassitva || '½'; draw();
    slow.addEventListener('click', () => { lassu = !lassu; draw(); if (film.ended) again(); else play(); }); box.querySelector('.filmgombok').append(slow);
    film.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && film.paused && !film.ended && !stopped && !calm.matches && !window.KOTO_LEJATSZO?.playing) play(); });
    const press = () => { if (film.ended || silent && !film.paused) again(); else if (film.paused) play(); else film.pause(); };
    film.addEventListener('click', press); film.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } });
    for (const a of chips) a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); for (const q of chips) q.toggleAttribute('aria-current', q === a); hang.pause(); film.poster = a.dataset.kep; film.src = apple ? a.dataset.mp4 : a.href; lassuCim = a.dataset.lassu; cap.innerHTML = a.nextElementSibling.innerHTML; name(); play(); });
    film.addEventListener('play', () => { clearInterval(timer); timer = setInterval(follow, 100); try { window.KOTO_LEJATSZO?.yt?.pauseVideo?.(); } catch {} });
    film.addEventListener('waiting', () => hang.pause()); film.addEventListener('playing', () => { if (lassu && !silent && hang.paused) { hang.currentTime = film.currentTime / LASSU; hang.play().catch(() => {}); } });
    film.addEventListener('pause', () => { clearInterval(timer); if (!film.ended) { stopped = true; hang.pause(); } });      // at the end the last string may ring out
    if (!navigator.connection?.saveData) new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); film.preload = 'auto'; } }, { rootMargin: '200px' }).observe(film);      // so that it starts at once
  });
})();
