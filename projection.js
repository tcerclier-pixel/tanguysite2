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
    const homeSlides = [byId('home-film-slide-a'), byId('home-film-slide-b')];
    if (!homeSlides.every(Boolean) || !films.length) return;
    const introStartAt = Number(homeSlides[0].dataset.startAt);
    if (introStartAt > 0) {
      const seekIntro = () => {
        const intro = homeSlides[0];
        if (intro.currentTime >= introStartAt) {
          intro.classList.remove('is-seeking');
          return;
        }
        intro.addEventListener('seeked', () => intro.classList.remove('is-seeking'), { once: true });
        intro.currentTime = introStartAt;
      };
      if (homeSlides[0].readyState >= 1) seekIntro();
      else homeSlides[0].addEventListener('loadedmetadata', seekIntro, { once: true });
    }
    const homeFilmOrderTitles = [
      'Making of Saison 1 - Corusque',
      'Quest for Speed - Marathon de Paris 2025',
      'Unboxing - Atelier de céramique Sasha Mackiewicz',
      'Souvenirs de famille - Fontainebleau',
      "Sous l'arbre - Atelier de céramique Sasha Mackiewicz",
      'Soirée Baldoria - AVNIER x Cupra',
      'Bannière Saison 1 - Corusque',
      'Bannière mi Saison - Corusque'
    ];
    const homeFilmOrder = homeFilmOrderTitles.map(title => films.findIndex(film => film.title === title));
    const ecrinsFilmIndex = films.findIndex(film => film.title === 'Souvenirs de famille - Les Écrins');
    if (ecrinsFilmIndex < 0 ||
        homeFilmOrder.length !== films.length - 1 ||
        homeFilmOrder.some(index => index < 0 || index === ecrinsFilmIndex) ||
        new Set(homeFilmOrder).size !== homeFilmOrder.length) {
      console.error('The homepage carousel order must contain every film except the Ecrins film exactly once.');
      return;
    }
    const montageOpen = byId('montage-open');
    const dialog = byId('screening');
    const media = byId('screening-media');
    const screeningPrev = byId('screening-prev');
    const screeningNext = byId('screening-next');
    const screeningCount = byId('screening-index');
    const screeningNote = byId('screening-note');
    const workFrame = byId('work-preview-frame');
    const workPoster = byId('work-preview-poster');
    const workVideo = byId('work-preview-video');
    const workOpen = byId('work-preview-open');
    const workPrev = byId('work-preview-prev');
    const workNext = byId('work-preview-next');
    const screeningStage = dialog.querySelector('.screening-stage');
    const header = document.querySelector('.site-header');
    const main = byId('contenu');
    const homeLink = header.querySelector('.signature a');
    const navigation = [...header.querySelectorAll('a')];
    const homeTitle = document.title;
    const contactAddress = document.querySelector('.email').href;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const padded = value => String(value).padStart(2, '0');
    const medium = film => film.video || film.player ? 'Film' : film.preview ? 'Extrait' : 'Photographie';
    const actions = { Film: 'Voir le film', Extrait: 'Voir l’extrait', Photographie: 'Ouvrir l’image' };
    const action = film => actions[medium(film)];
    const workPreviewSource = film => film.video || film.backdrop;
    const isFourThree = ratio => Math.abs(ratio - 4 / 3) < 0.02;
    const setFilmAspect = (element, film, sourceRatio) => {
      const aspectRatio = film.displayAspectRatio || sourceRatio;
      const fourThree = isFourThree(aspectRatio);
      element.classList.toggle('is-four-three', fourThree);
      element.classList.toggle('is-four-three-cropped', fourThree && film.displayObjectFit === 'cover');
      return { aspectRatio, fourThree };
    };
    const setHomeSlideAspect = (video, film) =>
      setFilmAspect(video, film, video.videoWidth / video.videoHeight);
    const galleryTitle = film => film.galleryTitle || film.title;
    const wrapped = value => (value + films.length) % films.length;
    let activeLink;
    let screeningIndex = 0;
    let screeningOpener;
    let activeHomeSlide = 0;
    let homeOrderPosition = 0;
    let homeFilmIndex = homeFilmOrder[homeOrderPosition];
    let homeSlideTimer;
    let workIndex = -1;
    let workInView = false;
    const homeFilmDuration = index => Math.round((films[index].previewDuration || 5) * 1000);
    const initialHomeSlide = homeSlides[activeHomeSlide];
    const setInitialHomeAspect = () => setHomeSlideAspect(initialHomeSlide, films[homeFilmIndex]);
    if (initialHomeSlide.readyState >= 1) setInitialHomeAspect();
    else initialHomeSlide.addEventListener('loadedmetadata', setInitialHomeAspect, { once: true });

    function focusView() {
      const target = activeLink === homeLink ? homeLink : byId(activeLink.hash.slice(1)).querySelector('h2');
      target.focus({ preventScroll: true });
    }

    function updateView(focus) {
      activeLink = navigation.find(link => link.hash === location.hash) || homeLink;
      header.classList.toggle('is-home-view', activeLink === homeLink);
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
      document.title = activeLink === homeLink
        ? homeTitle
        : activeLink.textContent.trim() + ' — ' + byId('page-title').textContent;
      if (focus) focusView();
      syncPlayback();
    }

    function labelHomeFilm() {
      const film = films[homeFilmIndex];
      byId('home-film-title').textContent = film.title;
      const label = 'Voir le film · ' + film.title;
      if (montageOpen.getAttribute('aria-label') !== label) montageOpen.setAttribute('aria-label', label);
    }

    function canPlayHome() {
      return activeLink === homeLink && !document.hidden && !dialog.open && !motion.matches;
    }

    function preloadHomeFilm(position) {
      const incoming = homeSlides[1 - activeHomeSlide];
      const index = homeFilmOrder[position];
      if (incoming.dataset.homeFilmIndex === String(index)) return;
      incoming.pause();
      incoming.removeAttribute('src');
      incoming.load();
      incoming.poster = films[index].backdropPoster;
      incoming.classList.remove('is-four-three', 'is-four-three-cropped');
      incoming.dataset.homeFilmIndex = String(index);
      incoming.preload = 'auto';
      incoming.addEventListener('loadedmetadata', () => {
        if (incoming.dataset.homeFilmIndex === String(index)) setHomeSlideAspect(incoming, films[index]);
      }, { once: true });
      incoming.src = films[index].backdrop;
      incoming.load();
    }

    function scheduleHomeFilm(delay = homeFilmDuration(homeFilmIndex), position = (homeOrderPosition + 1) % homeFilmOrder.length) {
      clearTimeout(homeSlideTimer);
      if (!canPlayHome()) return;
      preloadHomeFilm(position);
      homeSlideTimer = setTimeout(() => showHomeFilm(position), delay);
    }

    function showHomeFilm(position) {
      if (!canPlayHome()) return;
      const nextSlide = 1 - activeHomeSlide;
      const incoming = homeSlides[nextSlide];
      const outgoing = homeSlides[activeHomeSlide];
      const index = homeFilmOrder[position];
      const nextPosition = (position + 1) % homeFilmOrder.length;
      const film = films[index];
      const failed = () => {
        console.error('Impossible de lire la vidéo du film : ' + film.backdrop, incoming.error);
        scheduleHomeFilm(1200, nextPosition);
      };
      const activate = async () => {
        if (!canPlayHome()) return;
        setHomeSlideAspect(incoming, film);
        try {
          await incoming.play();
        } catch (error) {
          if (error.name !== 'AbortError') {
            console.error('Impossible de démarrer la vidéo du film : ' + film.backdrop, error);
            scheduleHomeFilm(1200, nextPosition);
          }
          return;
        }
        if (!canPlayHome()) {
          incoming.pause();
          return;
        }
        outgoing.pause();
        homeOrderPosition = position;
        homeFilmIndex = index;
        activeHomeSlide = nextSlide;
        incoming.classList.add('is-active');
        outgoing.classList.remove('is-active');
        labelHomeFilm();
        scheduleHomeFilm();
      };

      if (incoming.dataset.homeFilmIndex !== String(index)) preloadHomeFilm(position);
      if (incoming.error) {
        failed();
      } else if (incoming.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
        activate();
      } else {
        incoming.addEventListener('canplay', activate, { once: true });
        incoming.addEventListener('error', failed, { once: true });
      }
    }

    function syncPlayback() {
      syncWorkPreview();
      clearTimeout(homeSlideTimer);
      if (!canPlayHome()) {
        homeSlides.forEach(video => video.pause());
        return;
      }
      const currentVideo = homeSlides[activeHomeSlide];
      if (currentVideo.paused) {
        currentVideo.play().catch(error => {
          if (error.name !== 'AbortError' && canPlayHome()) {
            console.error('Impossible de démarrer la vidéo d’accueil.', error);
          }
        });
      }
      scheduleHomeFilm();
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
      screeningStage.classList.remove('is-four-three');
    }

    function showScreening(index) {
      const film = films[index];
      screeningIndex = index;
      clearScreening();
      byId('screening-title').textContent = film.title;
      byId('screening-type').textContent = medium(film) + ' · ' + film.category;
      screeningNote.textContent = film.note || '';
      screeningNote.hidden = !film.note;
      byId('screening-contact').href = contactAddress + '?subject=' + encodeURIComponent('À propos de ' + film.title);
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
            const { aspectRatio, fourThree } = setFilmAspect(
              viewer,
              film,
              viewer.videoWidth / viewer.videoHeight
            );
            media.style.setProperty('--screening-ratio', String(aspectRatio));
            screeningStage.classList.toggle('is-four-three', fourThree);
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
      syncPlayback();
      showScreening(index);
      byId('screening-close').focus({ preventScroll: true });
    }

    function changeScreening(step) {
      showScreening(wrapped(screeningIndex + step));
    }

    function mayPlayWork() {
      return activeLink?.hash === '#realisations' && workInView && !document.hidden && !dialog.open && !motion.matches;
    }

    function syncWorkPreview() {
      const clip = workPreviewSource(films[workIndex]);
      if (!clip || !mayPlayWork()) {
        workVideo.pause();
        if (workVideo.currentTime > 0) workVideo.currentTime = 0;
        workVideo.hidden = true;
        return;
      }
      if (workVideo.getAttribute('src') !== clip) workVideo.src = clip;
      if (!workVideo.paused && workVideo.readyState >= 2) {
        workVideo.hidden = false;
        return;
      }
      workVideo.play().catch(() => { /* L’affiche est visible jusqu’à la lecture effective. */ });
    }

    function selectWork(index) {
      if (dialog.open || index === workIndex) return;
      workIndex = index;
      const film = films[index];
      const previewSource = workPreviewSource(film);
      setFilmAspect(workFrame, film, 0);
      setFilmAspect(workVideo, film, 0);
      workVideo.hidden = true;
      if (workVideo.hasAttribute('src') && workVideo.getAttribute('src') !== previewSource) {
        workVideo.pause();
        workVideo.removeAttribute('src');
        workVideo.load();
      }
      workPoster.src = film.backdropPoster;
      workPoster.alt = film.alt;
      byId('work-preview-action').textContent = action(film);
      workOpen.setAttribute('aria-label', action(film) + ' · ' + galleryTitle(film));
      workPrev.setAttribute('aria-label', 'Aperçu précédent · ' + galleryTitle(films[wrapped(index - 1)]));
      workNext.setAttribute('aria-label', 'Aperçu suivant · ' + galleryTitle(films[wrapped(index + 1)]));
      cards.forEach((card, i) => {
        card.classList.toggle('is-current', i === index);
        card.setAttribute('aria-current', String(i === index));
      });
      syncWorkPreview();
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
    workOpen.setAttribute('aria-haspopup', 'dialog');
    workOpen.addEventListener('click', () => openFilm(workIndex, workOpen));
    workPrev.hidden = workNext.hidden = films.length < 2;
    workPrev.addEventListener('click', () => changeWork(-1));
    workNext.addEventListener('click', () => changeWork(1));
    workVideo.addEventListener('playing', () => {
      const film = films[workIndex];
      const clip = workPreviewSource(film);
      const aspectRatio = workVideo.videoWidth / workVideo.videoHeight;
      setFilmAspect(workVideo, film, aspectRatio);
      setFilmAspect(workFrame, film, aspectRatio);
      workVideo.hidden = !mayPlayWork() || !clip || workVideo.currentSrc !== new URL(clip, document.baseURI).href;
    });
    workVideo.addEventListener('error', () => { workVideo.hidden = true; });
    selectWork(0);
    byId('works-browser').hidden = false;

    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      if (header.parentElement === dialog) main.before(header);
      clearScreening();
      screeningOpener?.focus({ preventScroll: true });
      screeningOpener = null;
      syncPlayback();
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

    montageOpen.hidden = false;
    labelHomeFilm();
    montageOpen.addEventListener('click', () => {
      openFilm(homeFilmIndex, montageOpen);
    });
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
      if (activeLink === homeLink && !montageOpen.hidden) montageOpen.focus();
      else focusView();
    });

    montageOpen.addEventListener('focus', labelHomeFilm);
    document.addEventListener('visibilitychange', syncPlayback);
    motion.addEventListener('change', syncPlayback);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        workInView = entries[entries.length - 1].intersectionRatio >= 0.25;
        syncWorkPreview();
      }, { threshold: [0, 0.25] });
      observer.observe(workFrame);
    } else {
      workInView = true;
    }
    updateView(Boolean(location.hash));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
