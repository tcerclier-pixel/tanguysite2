(() => {
  function playerUrl(link) {
    if (!link) return '';
    let url;
    try {
      url = new URL(link);
    } catch {
      return '';
    }
    if (url.protocol !== 'https:') return '';

    const host = url.hostname.replace(/^www\./, '');
    const path = url.pathname.split('/').filter(Boolean);
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const idPosition = path[0] === 'video' ? 1 : 0;
      const id = path[idPosition];
      if (!/^\d+$/.test(id || '')) return '';
      const player = new URL('https://player.vimeo.com/video/' + id);
      const hash = url.searchParams.get('h') || path[idPosition + 1];
      if (hash) player.searchParams.set('h', hash);
      return player.href;
    }
    if (['youtu.be', 'youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) {
      const id = host === 'youtu.be' ? path[0] : url.searchParams.get('v') || path[1];
      if (/^[\w-]{11}$/.test(id || '')) return 'https://www.youtube-nocookie.com/embed/' + id;
    }
    return '';
  }

  function start() {
    const films = (window.portfolioFilms || []).map(film => ({
      ...film,
      player: playerUrl(film.embed),
      backdrop: film.backdrop || film.preview,
      backdropPoster: film.backdropPoster || film.poster
    }));
    const byId = id => document.getElementById(id);
    if (!films.length) return;
    const dialog = byId('screening');
    const media = byId('screening-media');
    const screeningPrev = byId('screening-prev');
    const screeningNext = byId('screening-next');
    const screeningCount = byId('screening-index');
    const screeningNote = byId('screening-note');
    const workFrame = byId('work-preview-frame');
    const workPoster = byId('work-preview-poster');
    const workOpen = byId('work-preview-open');
    const workPrev = byId('work-preview-prev');
    const workNext = byId('work-preview-next');
    const mobileWorks = byId('works-mobile');
    const mobileDots = byId('works-mobile-dots');
    const header = document.querySelector('.site-header');
    const main = byId('contenu');
    const worksLink = header.querySelector('.nav-works');
    const navigation = [...header.querySelectorAll('.site-nav a')];
    const contactLink = header.querySelector('a[href="#contact"]');
    const siteTitle = document.title;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const padded = value => String(value).padStart(2, '0');
    const medium = film => film.video || film.player ? 'Film' : film.preview ? 'Extrait' : 'Photographie';
    const actions = { Film: 'Voir le film', Extrait: 'Voir l’extrait', Photographie: 'Ouvrir l’image' };
    const action = film => actions[medium(film)];
    const workPreviewSource = film => film.video || film.backdrop;
    const isFourThree = ratio => Math.abs(ratio - 4 / 3) < 0.02;
    const setFilmAspect = (
      element,
      film,
      sourceRatio,
      displayAspectRatio = film.displayAspectRatio,
      displayObjectFit = film.displayObjectFit
    ) => {
      const aspectRatio = displayAspectRatio || sourceRatio;
      const fourThree = isFourThree(aspectRatio);
      element.classList.toggle('is-four-three', fourThree);
      element.classList.toggle('is-four-three-cropped', fourThree && displayObjectFit === 'cover');
      return { aspectRatio, fourThree };
    };
    const galleryTitle = film => film.galleryTitle || film.title;
    const wrapped = value => (value + films.length) % films.length;
    let activeLink;
    let screeningIndex = 0;
    let screeningOpener;
    let workIndex = -1;
    let workInView = false;
    let selectedVideo = null;
    let visibleVideo = null;

    function focusView() {
      const section = byId(activeLink.hash.slice(1)) || byId('realisations');
      section.querySelector('h2').focus({ preventScroll: true });
    }

    function updateView(focus) {
      activeLink = navigation.find(link => link.hash === location.hash) || worksLink;
      if (dialog.open) {
        screeningOpener = null;
        dialog.close();
        main.before(header);
        clearScreening();
      }
      for (const link of navigation) {
        if (link === activeLink) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
      document.title = activeLink === worksLink
        ? siteTitle
        : activeLink.textContent.trim() + ' — ' + byId('page-title').textContent;
      if (focus) focusView();
      syncWorkPreview();
    }

    function clearScreening() {
      const video = media.querySelector('video');
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      media.replaceChildren();
      media.style.removeProperty('--screening-ratio');
    }

    function showScreening(index) {
      const film = films[index];
      screeningIndex = index;
      clearScreening();
      byId('screening-title').textContent = film.title;
      byId('screening-type').textContent = film.category;
      screeningNote.textContent = film.note || '';
      screeningNote.hidden = !film.note;
      screeningCount.textContent = padded(index + 1) + ' / ' + padded(films.length);
      screeningPrev.setAttribute('aria-label', 'Projet précédent · ' + films[wrapped(index - 1)].title);
      screeningNext.setAttribute('aria-label', 'Projet suivant · ' + films[wrapped(index + 1)].title);
      const source = film.video || (!film.player && film.preview);
      let viewer;
      if (source) {
        viewer = document.createElement('video');
        viewer.controls = true;
        viewer.playsInline = true;
        viewer.preload = 'metadata';
        viewer.poster = film.backdropPoster;
        viewer.addEventListener('loadedmetadata', () => {
          if (viewer.parentElement === media && viewer.videoHeight) {
            const { aspectRatio } = setFilmAspect(
              viewer,
              film,
              viewer.videoWidth / viewer.videoHeight,
              film.screeningAspectRatio,
              film.screeningObjectFit
            );
            media.style.setProperty('--screening-ratio', String(aspectRatio));
          }
        }, { once: true });
        viewer.src = source;
        viewer.setAttribute('aria-label', film.title);
      } else if (film.player) {
        viewer = document.createElement('iframe');
        viewer.title = film.title;
        viewer.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
        viewer.allowFullscreen = true;
        viewer.src = film.player;
      } else {
        viewer = document.createElement('img');
        viewer.src = film.poster;
        viewer.alt = film.alt;
      }
      media.append(viewer);
      if (source) viewer.play().catch(() => { /* Les commandes restent accessibles. */ });
    }

    function openFilm(index, opener) {
      screeningOpener = opener;
      dialog.prepend(header);
      dialog.showModal();
      syncWorkPreview();
      showScreening(index);
      byId('screening-close').focus({ preventScroll: true });
    }

    function changeScreening(step) {
      showScreening(wrapped(screeningIndex + step));
    }

    function discardVideo(video) {
      if (!video) return;
      video.pause();
      video.parentElement.remove();
      video.removeAttribute('src');
      video.load();
    }

    function cancelPendingVideo() {
      if (selectedVideo !== visibleVideo) discardVideo(selectedVideo);
      selectedVideo = null;
    }

    function stopWorkVideos() {
      cancelPendingVideo();
      discardVideo(visibleVideo);
      visibleVideo = null;
    }

    function showWorkPoster(film) {
      setFilmAspect(workPoster, film, 0);
      workPoster.src = film.backdropPoster;
      workPoster.alt = film.alt;
      workPoster.hidden = false;
    }

    function startWorkVideo(film, clip) {
      const layer = document.createElement('div');
      layer.className = 'work-video-layer';
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.loop = true;
      video.setAttribute('aria-hidden', 'true');
      selectedVideo = video;
      setFilmAspect(video, film, 0);
      video.addEventListener('loadedmetadata', () => {
        if (video.videoHeight) setFilmAspect(video, film, video.videoWidth / video.videoHeight);
      }, { once: true });

      // L’ancien film continue devant le nouveau jusqu’à sa première image décodée.
      function reveal() {
        if (selectedVideo !== video) return;
        discardVideo(visibleVideo);
        visibleVideo = video;
        video.id = 'work-preview-video';
      }
      function fallback() {
        if (selectedVideo !== video) return;
        stopWorkVideos();
        showWorkPoster(film);
      }
      video.addEventListener('error', fallback, { once: true });
      layer.append(video);
      workFrame.prepend(layer);
      workPoster.hidden = true;
      video.src = clip;
      const firstFrame = video.requestVideoFrameCallback
        ? new Promise(resolve => video.requestVideoFrameCallback(resolve))
        : Promise.resolve();
      Promise.all([video.play(), firstFrame]).then(reveal, fallback);
    }

    function syncWorkPreview() {
      const film = films[workIndex];
      const clip = workPreviewSource(film);
      if (!clip || motion.matches) {
        stopWorkVideos();
        showWorkPoster(film);
      } else if (activeLink !== worksLink || !workInView || document.hidden || dialog.open) {
        stopWorkVideos();
        workPoster.hidden = true;
      } else if (!selectedVideo) {
        startWorkVideo(film, clip);
      }
    }

    function selectWork(index) {
      if (dialog.open || index === workIndex) return;
      cancelPendingVideo();
      workIndex = index;
      const film = films[index];
      workOpen.setAttribute('aria-label', action(film) + ' · ' + galleryTitle(film));
      workPrev.setAttribute('aria-label', 'Aperçu précédent · ' + galleryTitle(films[wrapped(index - 1)]));
      workNext.setAttribute('aria-label', 'Aperçu suivant · ' + galleryTitle(films[wrapped(index + 1)]));
      cards.forEach((card, i) => {
        card.classList.toggle('is-current', i === index);
        card.setAttribute('aria-current', String(i === index));
      });
      mobileCards.forEach((item, i) => {
        item.open.setAttribute('aria-current', String(i === index));
        item.dot.setAttribute('aria-current', String(i === index));
      });
      positionMobileDots();
      syncWorkPreview();
    }

    function positionMobileDots() {
      if (workIndex < 0 || dialog.open || !mobileWorks.clientHeight) return;
      const { slide, category } = mobileCards[workIndex];
      const contact = contactLink.getBoundingClientRect();
      const label = category.getBoundingClientRect();
      // Mesurer dans la fiche elle-même pour garder les points stables pendant un balayage.
      const labelFromBottom = slide.getBoundingClientRect().bottom - (label.top + label.height / 2);
      const top = contact.bottom - mobileWorks.getBoundingClientRect().top;
      mobileDots.style.setProperty('--dots-top', top + 'px');
      mobileDots.style.setProperty('--dots-bottom', (labelFromBottom + contact.height / 2) + 'px');
    }

    function changeWork(step) {
      selectWork(wrapped(workIndex + step));
    }

    const cards = films.map((film, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'work-card';
      card.dataset.filmIndex = String(index);
      card.setAttribute('aria-label', action(film) + ' · ' + galleryTitle(film));
      card.setAttribute('aria-haspopup', 'dialog');
      const title = document.createElement('span');
      title.className = 'work-title';
      title.textContent = galleryTitle(film);
      const sign = document.createElement('span');
      sign.className = 'work-sign';
      sign.setAttribute('aria-hidden', 'true');
      card.append(title, sign);
      if (film.note) {
        const note = document.createElement('span');
        note.className = 'work-note';
        note.id = 'work-note-' + index;
        note.textContent = film.note;
        card.append(note);
        card.setAttribute('aria-describedby', note.id);
      }
      card.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'touch') selectWork(index);
      });
      card.addEventListener('focus', () => selectWork(index));
      card.addEventListener('click', () => {
        selectWork(index);
        openFilm(index, card);
      });
      return card;
    });
    byId('works-grid').replaceChildren(...cards);
    let dotTarget = null;
    let dotSettleTimer;
    function releaseDotTarget() {
      clearTimeout(dotSettleTimer);
      dotTarget = null;
      mobileWorks.classList.remove('is-jumping');
    }
    function settleDotTarget() {
      if (!dotTarget) return;
      const top = dotTarget.offsetTop;
      if (Math.abs(mobileWorks.scrollTop - top) > 1) mobileWorks.scrollTop = top;
      clearTimeout(dotSettleTimer);
      dotSettleTimer = setTimeout(releaseDotTarget, 180);
    }
    mobileWorks.addEventListener('scroll', settleDotTarget, { passive: true });
    for (const event of ['pointerdown', 'touchstart', 'wheel', 'keydown']) {
      mobileWorks.addEventListener(event, releaseDotTarget, { passive: true });
    }
    const mobileCards = films.map((film, index) => {
      const slide = document.createElement('article');
      slide.className = 'mobile-work-slide';
      slide.setAttribute('role', 'listitem');
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'mobile-work-open';
      open.setAttribute('aria-label', action(film) + ' · ' + film.title);
      open.setAttribute('aria-haspopup', 'dialog');
      const category = document.createElement('span');
      category.className = 'mobile-work-category';
      category.textContent = film.category;
      const title = document.createElement('span');
      title.className = 'mobile-work-title';
      title.textContent = film.title;
      const callToAction = document.createElement('span');
      callToAction.className = 'mobile-work-action';
      callToAction.textContent = action(film);
      const count = document.createElement('span');
      count.className = 'mobile-work-count';
      count.textContent = padded(index + 1) + ' / ' + padded(films.length);
      open.append(category, title, callToAction);
      open.addEventListener('click', () => openFilm(index, open));
      slide.append(open, count);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'mobile-work-dot';
      dot.setAttribute('aria-label', 'Aller au projet ' + padded(index + 1) + ' : ' + galleryTitle(film));
      dot.addEventListener('click', () => {
        // L’inertie d’un balayage peut continuer après l’appui sur un point.
        dotTarget = slide;
        mobileWorks.classList.add('is-jumping');
        settleDotTarget();
        selectWork(index);
      });
      mobileDots.append(dot);
      return { slide, open, dot, category };
    });
    mobileWorks.replaceChildren(...mobileCards.map(item => item.slide));
    mobileDots.style.setProperty('--dot-count', mobileCards.length);
    if ('ResizeObserver' in window) {
      const dotsLayout = new ResizeObserver(positionMobileDots);
      dotsLayout.observe(header);
      dotsLayout.observe(mobileWorks);
      mobileCards.forEach(({ open }) => dotsLayout.observe(open));
    } else {
      window.addEventListener('resize', positionMobileDots);
    }
    workOpen.setAttribute('aria-haspopup', 'dialog');
    workOpen.addEventListener('click', () => openFilm(workIndex, workOpen));
    workPrev.hidden = workNext.hidden = films.length < 2;
    workPrev.addEventListener('click', () => changeWork(-1));
    workNext.addEventListener('click', () => changeWork(1));
    selectWork(0);
    byId('works-browser').hidden = false;

    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      if (header.parentElement === dialog) main.before(header);
      positionMobileDots();
      clearScreening();
      screeningOpener?.focus({ preventScroll: true });
      screeningOpener = null;
      syncWorkPreview();
    });
    byId('screening-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
        dialog.close();
      }
    });

    screeningPrev.addEventListener('click', () => changeScreening(-1));
    screeningNext.addEventListener('click', () => changeScreening(1));
    for (const control of [screeningPrev, screeningNext, screeningCount]) {
      control.hidden = films.length < 2;
    }

    function enableBrowsing(container, change) {
      let touchStart;
      let ignoreClickUntil = 0;
      container.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('video, iframe')) return;
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        change(event.key === 'ArrowLeft' ? -1 : 1);
      });

      container.addEventListener('touchstart', event => {
        touchStart = event.touches.length === 1 && !event.target.closest('video, iframe')
          ? event.touches[0] : null;
      }, { passive: true });
      container.addEventListener('touchcancel', () => { touchStart = null; });
      container.addEventListener('touchend', event => {
        if (!touchStart) return;
        const dx = event.changedTouches[0].clientX - touchStart.clientX;
        const dy = event.changedTouches[0].clientY - touchStart.clientY;
        touchStart = null;
        if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          ignoreClickUntil = performance.now() + 400;
          change(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
      container.addEventListener('click', event => {
        if (event.detail && performance.now() < ignoreClickUntil) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      }, true);
    }
    if (films.length > 1) {
      enableBrowsing(workFrame, changeWork);
      enableBrowsing(dialog, changeScreening);
    }

    header.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (dialog.open && link && link.hash === location.hash &&
          !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        updateView(true);
      }
    });
    window.addEventListener('hashchange', () => updateView(true));
    document.querySelector('.skip-link').addEventListener('click', event => {
      event.preventDefault();
      focusView();
    });

    document.addEventListener('visibilitychange', syncWorkPreview);
    motion.addEventListener('change', syncWorkPreview);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        workInView = entries[entries.length - 1].intersectionRatio >= 0.25;
        syncWorkPreview();
      }, { threshold: [0, 0.25] });
      observer.observe(workFrame);
      const mobileObserver = new IntersectionObserver(() => {
        if (dotTarget) return;
        const bounds = mobileWorks.getBoundingClientRect();
        const middle = bounds.top + bounds.height / 2;
        const index = mobileCards.findIndex(({ slide }) => {
          const { top, bottom } = slide.getBoundingClientRect();
          return top <= middle && bottom > middle;
        });
        if (index >= 0) selectWork(index);
      }, { root: mobileWorks, threshold: [0, 0.5, 1] });
      mobileCards.forEach(({ slide }) => mobileObserver.observe(slide));
    } else {
      workInView = true;
    }
    if (location.hash === '#realisations') {
      history.replaceState(null, '', location.pathname + location.search);
    }
    updateView(Boolean(location.hash));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
