const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Refined, fast hero & brand intro sequence (runs once per session)
const introVeil = document.querySelector('#intro-veil');
const revealHero = () => {
  document.body.classList.add('hero-ready');
};

if (introVeil) {
  const alreadyPlayed = sessionStorage.getItem('foray_intro_seen') === '1';
  if (prefersReducedMotion || alreadyPlayed) {
    introVeil.remove();
    revealHero();
  } else {
    sessionStorage.setItem('foray_intro_seen', '1');
    window.setTimeout(() => {
      introVeil.classList.add('is-done');
      revealHero();
      window.setTimeout(() => introVeil.remove(), 900);
    }, 520);
  }
} else {
  revealHero();
}

// 2. Smooth page transitions for internal HTML navigation
// Safari and other browsers can restore the previous document from the
// back-forward cache with its leaving state still applied. Always reset it.
window.addEventListener('pageshow', () => {
  document.body.classList.remove('is-leaving');
  document.body.style.opacity = '';
});

if (!prefersReducedMotion) {
  document.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('http') ||
      link.target === '_blank'
    ) {
      return;
    }
    link.addEventListener('click', (event) => {
      event.preventDefault();
      document.body.classList.add('is-leaving');
      window.setTimeout(() => {
        window.location.href = href;
      }, 280);
    });
  });
}

// 3. Header scroll transition
const siteHeader = document.querySelector('#site-header');
if (siteHeader && !siteHeader.classList.contains('solid')) {
  const syncHeader = () => {
    siteHeader.classList.toggle('scrolled', window.scrollY > 44);
  };
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });
}

// 4. Mobile menu drawer
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

const closeMenu = () => {
  nav?.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Open navigation');
  document.body.style.overflow = '';
};

menuButton?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

nav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav?.classList.contains('open')) {
    closeMenu();
  }
});

// 5. Scroll reveal observer
const revealNodes = document.querySelectorAll('.reveal, .reveal-clip');
if (!prefersReducedMotion && 'IntersectionObserver' in window && revealNodes.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -36px 0px' }
  );
  revealNodes.forEach((node) => observer.observe(node));
} else {
  revealNodes.forEach((node) => node.classList.add('is-visible'));
}

// 6. Gentle parallax for selected editorial images (desktop only)
const parallaxTargets = [...document.querySelectorAll('[data-parallax]')];
if (!prefersReducedMotion && parallaxTargets.length && window.innerWidth > 900) {
  let ticking = false;
  const updateParallax = () => {
    const viewH = window.innerHeight;
    parallaxTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > viewH) return;
      const progress = (rect.top + rect.height / 2 - viewH / 2) / viewH;
      const speed = Number(el.dataset.parallax) || 24;
      el.style.transform = `translate3d(0, ${(progress * speed).toFixed(1)}px, 0)`;
    });
    ticking = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateParallax);
      }
    },
    { passive: true }
  );
}

// 7. Honest asset fallbacks (logo, photography & genuine screenshots)
document.querySelectorAll('.brand-mark > img').forEach((img) => {
  const mark = img.parentElement;
  const onMissing = () => mark?.classList.add('is-missing');
  img.addEventListener('error', onMissing);
  if (img.complete && img.naturalWidth === 0) onMissing();
});

const veilImg = document.querySelector('.intro-veil-mark > img');
if (veilImg) {
  const hideVeilImg = () => {
    veilImg.style.display = 'none';
  };
  veilImg.addEventListener('error', hideVeilImg);
  if (veilImg.complete && veilImg.naturalWidth === 0) hideVeilImg();
}

const photoFallbacks = {
  'assets/photos/hero.jpg': 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1800&q=85',
  'assets/photos/outdoors.jpg': 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1800&q=85',
  'assets/photos/sports.jpg': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1400&q=85',
  'assets/photos/friends.jpg': 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1400&q=85',
  'assets/photos/community.jpg': 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1600&q=85'
};

const fallbackPool = Object.values(photoFallbacks);

document.querySelectorAll('img[src^="assets/photos/"]').forEach((img, idx) => {
  const fallback = photoFallbacks[img.getAttribute('src')] || fallbackPool[idx % fallbackPool.length];
  if (!fallback) return;
  const applyFallback = () => {
    if (img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = '1';
    img.src = fallback;
  };
  img.addEventListener('error', applyFallback);
  if (img.complete && img.naturalWidth === 0) applyFallback();
});

document.querySelectorAll('[data-screenshot] > img').forEach((img) => {
  const frame = img.parentElement;
  const onMissing = () => frame?.classList.add('is-missing');
  img.addEventListener('error', onMissing);
  if (img.complete && img.naturalWidth === 0) onMissing();
});

const screenStrip = document.querySelector('#screenshots-strip');
if (screenStrip) {
  screenStrip.querySelectorAll('img[data-real-screen]').forEach((img) => {
    const onLoad = () => screenStrip.classList.add('has-real-screens');
    const onError = () => img.closest('figure')?.remove();
    img.addEventListener('load', onLoad);
    img.addEventListener('error', onError);
    if (img.complete) {
      if (img.naturalWidth > 0) onLoad();
      else onError();
    }
  });
}

// 8. Android download page hydration (reads verified release URL from site-config.js)
const apkButton = document.querySelector('#android-download-btn');
const apkStatus = document.querySelector('#android-download-status');
const versionEl = document.querySelector('#android-version');
const sizeEl = document.querySelector('#android-size');

if (apkButton && apkStatus) {
  const cfg = window.FORAY_CONFIG;
  if (versionEl && cfg?.androidVersion) versionEl.textContent = cfg.androidVersion;
  if (sizeEl && cfg?.androidFileSize) sizeEl.textContent = cfg.androidFileSize;

  if (cfg?.androidReleaseUrl) {
    apkButton.href = cfg.androidReleaseUrl;
    apkButton.innerHTML = 'Download for Android <span>→</span>';
    apkStatus.textContent = 'The latest signed Android production release is ready to download.';
  } else {
    apkButton.setAttribute('aria-disabled', 'true');
    apkButton.style.pointerEvents = 'none';
    apkButton.style.opacity = '0.52';
    apkButton.textContent = 'Download being prepared';
    apkStatus.textContent = 'The verified signed Android download is currently being prepared. Add your verified release URL in site-config.js to enable downloads.';
  }
}

// 9. iOS coming-soon form (real Supabase REST API — never fakes success)
const iosForm = document.querySelector('#ios-signup');
const iosEmail = document.querySelector('#ios-email');
const iosNote = document.querySelector('#ios-form-note');

iosForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = iosEmail?.value.trim().toLowerCase();
  const submit = iosForm.querySelector('button[type="submit"]');
  if (!email || !submit || !iosNote) return;

  submit.disabled = true;
  iosNote.classList.remove('error');
  iosNote.textContent = 'Saving your email…';

  try {
    const cfg = window.FORAY_CONFIG;
    if (!cfg?.supabaseUrl || !cfg?.supabaseAnonKey) {
      throw new Error('The iOS notification service is temporarily unavailable. Please try again soon.');
    }

    const response = await fetch(`${cfg.supabaseUrl}/rest/v1/ios_launch_signups`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.supabaseAnonKey,
        Authorization: `Bearer ${cfg.supabaseAnonKey}`,
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({ email })
    });

    if (response.status === 409) {
      iosNote.textContent = 'You are already on the list. We will send a single note when FORAY launches on iPhone.';
      iosForm.reset();
      return;
    }

    if (!response.ok) {
      throw new Error(
        response.status === 404 || response.status === 401 || response.status === 403
          ? 'The iOS update list is currently being configured. Please try again soon.'
          : 'Could not save your email right now. Please try again.'
      );
    }

    iosNote.textContent = 'You are on the list. We will send a single note when FORAY launches on iPhone.';
    iosForm.reset();
  } catch (error) {
    iosNote.textContent = error.message || 'Could not save your email right now. Please try again.';
    iosNote.classList.add('error');
  } finally {
    submit.disabled = false;
  }
});

// 10. Interactive 6-Feature Morphing Shape Deck
const featureDeckData = {
  discover: {
    tag: '01 / Discover',
    shape: 'arch',
    title: 'Meet through what you already love doing.',
    copy: 'Browse people, activities, and communities through the hobbies and interests you enjoy — so every introduction starts with real common ground.',
    pills: ['Shared hobbies', 'People discovery', 'Zero awkward intros'],
    photo: 'assets/photos/hero.jpg',
    alt: 'Friends spending time together outdoors'
  },
  activities: {
    tag: '02 / Activities',
    shape: 'chamfer',
    title: 'Join open plans or host your own.',
    copy: 'Explore activities happening around you, step into a session that fits your day, or create a plan of your own and invite others in.',
    pills: ['Open activities', 'Create a plan', 'Show up together'],
    photo: 'assets/photos/hiking.jpg',
    alt: 'Two hikers walking toward dramatic alpine peaks'
  },
  communities: {
    tag: '03 / Communities',
    shape: 'petal',
    title: 'Find a circle that keeps showing up.',
    copy: 'Discover and participate in recurring communities built around sports, crafts, outdoors, and shared curiosity.',
    pills: ['Interest-based circles', 'Recurring meetups', 'Real belonging'],
    photo: 'assets/photos/community.jpg',
    alt: 'Friends gathered around a lively outdoor patio table'
  },
  connect: {
    tag: '04 / Connect',
    shape: 'circle',
    title: 'Keep the conversation moving.',
    copy: 'Message and stay connected with the people you meet so one great afternoon naturally turns into the next plan.',
    pills: ['Direct messaging', 'Easy coordination', 'Stay in touch'],
    photo: 'assets/photos/friends.jpg?v=2',
    alt: 'Friends laughing and chatting over coffee at a cafe'
  },
  track: {
    tag: '05 / Track',
    shape: 'stadium',
    title: 'Track live or log sessions afterwards.',
    copy: 'Start a live activity track while you are out moving, or log a session later to build a personal record of your experiences.',
    pills: ['Live activity tracking', 'Manual session logs', 'Personal history'],
    photo: 'assets/photos/outdoors.jpg?v=2',
    alt: 'Cyclist riding along an open road at sunset'
  },
  profiles: {
    tag: '06 / Profiles',
    shape: 'reverse-petal',
    title: 'A quiet archive of what you actually do.',
    copy: 'Present the interests that define your free time and maintain a personal record of the activities and communities you have been part of.',
    pills: ['Interest showcase', 'Activity record', 'Thoughtful privacy'],
    photo: 'assets/photos/photography.jpg?v=2',
    alt: 'Friends gathered around a campfire by a lake at dusk'
  }
};

const deckTabs = [...document.querySelectorAll('.deck-tab')];
const deckStageImg = document.querySelector('#deck-stage-img');
const deckImg = document.querySelector('#deck-img');
const deckTag = document.querySelector('#deck-tag');
const deckTitle = document.querySelector('#deck-title');
const deckCopy = document.querySelector('#deck-copy');
const deckPills = document.querySelector('#deck-pills');

const applyPhotoWithFallback = (imgEl, localPath) => {
  if (!imgEl) return;
  delete imgEl.dataset.fallbackApplied;
  imgEl.src = localPath;
  const fallback = photoFallbacks[localPath];
  if (fallback) {
    imgEl.onerror = () => {
      if (imgEl.dataset.fallbackApplied) return;
      imgEl.dataset.fallbackApplied = '1';
      imgEl.src = fallback;
    };
  }
};

deckTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const data = featureDeckData[tab.dataset.feature];
    if (!data) return;
    deckTabs.forEach((t) => {
      const isActive = t === tab;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', String(isActive));
    });
    if (deckStageImg && data.shape) {
      deckStageImg.dataset.shape = data.shape;
    }
    if (deckTag) {
      deckTag.textContent = data.tag;
    }
    if (deckTitle) deckTitle.textContent = data.title;
    if (deckCopy) deckCopy.textContent = data.copy;
    if (deckPills) deckPills.innerHTML = data.pills.map((p) => `<span>${p}</span>`).join('');
    if (deckImg) {
      deckImg.alt = data.alt;
      applyPhotoWithFallback(deckImg, data.photo);
    }
  });
});

// 11. Interactive Interest Category Filter
const filterBtns = [...document.querySelectorAll('.filter-btn')];
const interestCards = [...document.querySelectorAll('.interest-card')];

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
    interestCards.forEach((card) => {
      const match = filter === 'all' || card.dataset.cat === filter;
      card.classList.toggle('is-hidden', !match);
    });
  });
});

// 11. Hero 4-Card Glass Highlight Navigation
const heroGlassCards = [...document.querySelectorAll('#hero-glass-grid .glass-card')];
const heroDots = [...document.querySelectorAll('#hero-dots i')];
const pillarPrev = document.querySelector('#pillar-prev');
const pillarNext = document.querySelector('#pillar-next');

if (heroGlassCards.length) {
  let activeCard = 0;
  const syncHighlight = (idx, shouldScroll = false) => {
    activeCard = (idx + heroGlassCards.length) % heroGlassCards.length;
    heroGlassCards.forEach((card, i) => card.classList.toggle('is-highlighted', i === activeCard));
    heroDots.forEach((dot, i) => dot.classList.toggle('active', i === activeCard));
    if (shouldScroll && window.innerWidth <= 768) {
      heroGlassCards[activeCard].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };
  pillarPrev?.addEventListener('click', () => syncHighlight(activeCard - 1, true));
  pillarNext?.addEventListener('click', () => syncHighlight(activeCard + 1, true));
  heroGlassCards.forEach((card, i) => card.addEventListener('mouseenter', () => syncHighlight(i, false)));
}

// 12. Dynamic copyright year
const yearEl = document.querySelector('#year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
