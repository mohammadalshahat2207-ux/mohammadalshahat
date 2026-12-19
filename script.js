(function () {
    'use strict';

    var root = document.documentElement;
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var heroInView = true;
    var heroListeners = [];

    function onHeroVisibilityChange(fn) {
        heroListeners.push(fn);
    }

    function notifyHero() {
        heroListeners.forEach(function (fn) { fn(); });
    }

    function listenReducedMotion(fn) {
        if (reducedMotion.addEventListener) {
            reducedMotion.addEventListener('change', fn);
        } else if (reducedMotion.addListener) {
            reducedMotion.addListener(fn);
        }
    }

    /* ---------- Theme toggle (dark by default, choice is remembered) ---------- */
    function initTheme() {
        var button = document.getElementById('theme-toggle');
        var icon = document.getElementById('theme-icon');
        var meta = document.getElementById('meta-theme-color');
        if (!button || !icon) return;

        function render() {
            var dark = root.getAttribute('data-theme') !== 'light';
            icon.classList.toggle('fa-sun', dark);
            icon.classList.toggle('fa-moon', !dark);
            button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
            if (meta) meta.setAttribute('content', dark ? '#0b0f14' : '#f5f7fa');
        }

        button.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
            root.setAttribute('data-theme', next);
            try {
                localStorage.setItem('theme', next);
            } catch (err) { /* storage unavailable, theme still applies for this visit */ }
            render();
        });

        render();
    }

    /* ---------- Header: scroll progress bar ---------- */
    function initScrollProgress() {
        var bar = document.getElementById('scroll-progress');
        if (!bar) return;

        var ticking = false;

        function update() {
            var max = document.documentElement.scrollHeight - window.innerHeight;
            var ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
            bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
            ticking = false;
        }

        window.addEventListener('scroll', function () {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(update);
            }
        }, { passive: true });

        window.addEventListener('resize', update);
        update();
    }

    /* ---------- Mobile menu ---------- */
    function initMobileMenu() {
        var toggle = document.getElementById('menu-toggle');
        var menu = document.getElementById('mobile-nav');
        var icon = document.getElementById('menu-icon');
        if (!toggle || !menu || !icon) return;

        function setOpen(open) {
            menu.classList.toggle('is-open', open);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            icon.classList.toggle('fa-bars', !open);
            icon.classList.toggle('fa-xmark', open);
        }

        toggle.addEventListener('click', function () {
            setOpen(!menu.classList.contains('is-open'));
        });

        menu.addEventListener('click', function (event) {
            if (event.target.closest('a')) setOpen(false);
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && menu.classList.contains('is-open')) {
                setOpen(false);
                toggle.focus();
            }
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 960) setOpen(false);
        });
    }

    /* ---------- Smooth scroll ---------- */
    function initSmoothScroll() {
        var header = document.getElementById('site-header');

        document.addEventListener('click', function (event) {
            var link = event.target.closest('a[href^="#"]');
            if (!link) return;

            var hash = link.getAttribute('href');
            if (hash.length < 2) return;

            var target = document.querySelector(hash);
            if (!target) return;

            event.preventDefault();

            var offset = header ? header.offsetHeight : 64;
            var top = target.getBoundingClientRect().top + window.scrollY - offset;

            window.scrollTo({
                top: Math.max(top, 0),
                behavior: reducedMotion.matches ? 'auto' : 'smooth'
            });

            if (window.history && window.history.pushState) {
                window.history.pushState(null, '', hash);
            }
        });
    }

    /* ---------- Scroll spy for the top bar ---------- */
    function initScrollSpy() {
        if (!('IntersectionObserver' in window)) return;

        var links = document.querySelectorAll('.header-links .nav-link');
        var map = {};

        links.forEach(function (link) {
            map[link.getAttribute('href').slice(1)] = link;
        });

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                links.forEach(function (link) { link.removeAttribute('aria-current'); });
                var active = map[entry.target.id];
                if (active) active.setAttribute('aria-current', 'true');
            });
        }, { rootMargin: '-40% 0px -55% 0px' });

        Object.keys(map).forEach(function (id) {
            var section = document.getElementById(id);
            if (section) observer.observe(section);
        });
    }

    /* ---------- Reveal on scroll ---------- */
    function initReveal() {
        var items = document.querySelectorAll('.reveal');
        if (!items.length) return;

        function show(el) {
            el.classList.add('is-visible');
            // Clear the stagger delay afterwards so hover transitions stay instant.
            window.setTimeout(function () { el.style.transitionDelay = ''; }, 900);
        }

        if (reducedMotion.matches || !('IntersectionObserver' in window)) {
            items.forEach(show);
            return;
        }

        document.querySelectorAll('.projects-grid .reveal, .capabilities-grid .reveal').forEach(function (el, i) {
            el.style.transitionDelay = ((i % 3) * 80) + 'ms';
        });

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                show(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        items.forEach(function (el) { observer.observe(el); });
    }

    /* ---------- Hero visibility (drives rotator, status chip) ---------- */
    function initHeroObserver() {
        var hero = document.getElementById('home');
        if (!hero || !('IntersectionObserver' in window)) return;

        new IntersectionObserver(function (entries) {
            heroInView = entries[0].isIntersecting;
            notifyHero();
        }).observe(hero);

        document.addEventListener('visibilitychange', notifyHero);
    }

    function canAnimate() {
        return heroInView && !document.hidden && !reducedMotion.matches;
    }

    /* Swaps content on a timer with a short fade; only ticks while visible. */
    function cycle(el, count, intervalMs, apply) {
        var index = 0;
        var timer = null;

        function step() {
            index = (index + 1) % count;
            el.classList.add('is-swapping');
            window.setTimeout(function () {
                apply(index);
                el.classList.remove('is-swapping');
            }, 260);
        }

        function sync() {
            if (canAnimate()) {
                if (timer === null) timer = window.setInterval(step, intervalMs);
            } else if (timer !== null) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        onHeroVisibilityChange(sync);
        listenReducedMotion(sync);
        sync();
    }

    /* ---------- Rotating role line ---------- */
    function initRotator() {
        var el = document.getElementById('rotator');
        if (!el) return;

        var phrases = (el.getAttribute('data-phrases') || '').split('|').filter(Boolean);
        if (phrases.length < 2) return;

        // Start on the first phrase so the first swap is visible.
        el.textContent = phrases[0];
        cycle(el, phrases.length, 2800, function (i) {
            el.textContent = phrases[i];
        });
    }

    /* ---------- Project status chip on the hero photo ---------- */
    function initStatusChip() {
        var chip = document.getElementById('status-chip');
        var name = document.getElementById('chip-name');
        var badge = document.getElementById('chip-badge');
        var cards = document.querySelectorAll('.project-card');
        if (!chip || !name || !badge || cards.length < 2) return;

        function apply(i) {
            var card = cards[i];
            var cardBadge = card.querySelector('.status-badge');
            name.textContent = card.getAttribute('data-short') || '';
            badge.className = cardBadge.className;
            badge.id = 'chip-badge';
            badge.textContent = cardBadge.textContent;
        }

        apply(0);
        cycle(chip, cards.length, 3000, apply);
    }

    /* ---------- Count-up stats ---------- */
    function initCountUp() {
        var items = document.querySelectorAll('[data-count]');
        if (!items.length || reducedMotion.matches || !('IntersectionObserver' in window)) return;

        function run(el) {
            var target = parseInt(el.getAttribute('data-count'), 10);
            var start = null;
            var duration = 900;

            function frame(now) {
                if (start === null) start = now;
                var t = Math.min((now - start) / duration, 1);
                var eased = 1 - Math.pow(1 - t, 3);
                el.textContent = String(Math.round(target * eased));
                if (t < 1) window.requestAnimationFrame(frame);
            }

            el.textContent = '0';
            window.requestAnimationFrame(frame);
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                run(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.6 });

        items.forEach(function (el) { observer.observe(el); });
    }

    /* ---------- Marquee: paused while off-screen ---------- */
    function initMarquee() {
        var marquee = document.getElementById('marquee');
        if (!marquee || !('IntersectionObserver' in window)) return;

        new IntersectionObserver(function (entries) {
            marquee.classList.toggle('is-paused', !entries[0].isIntersecting);
        }).observe(marquee);
    }

    /* ---------- Cursor highlight on project cards (mouse only) ---------- */
    function initCardSpotlight() {
        var grid = document.getElementById('projects-grid');
        if (!grid) return;

        grid.addEventListener('pointermove', function (event) {
            if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
            var card = event.target.closest('.project-card');
            if (!card) return;
            var rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', (event.clientX - rect.left) + 'px');
            card.style.setProperty('--my', (event.clientY - rect.top) + 'px');
        });
    }

    /* ---------- Contact form ---------- */
    function initForm() {
        var form = document.querySelector('.contact-form');
        if (!form) return;

        var button = form.querySelector('.submit-btn');
        var originalHtml = button ? button.innerHTML : '';

        // FormSubmit redirects after submission. Resolve ./thankyou.html against the
        // current URL so it works under /<repo>/ on GitHub Pages and on localhost.
        var next = form.querySelector('input[name="_next"]');
        if (next) {
            try {
                next.value = new URL('thankyou.html', window.location.href).href;
            } catch (err) {
                /* keep the static ./thankyou.html value */
            }
        }

        form.addEventListener('submit', function () {
            if (!button) return;
            button.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending';
            button.disabled = true;
        });

        window.addEventListener('pageshow', function (event) {
            if (event.persisted && button) {
                button.innerHTML = originalHtml;
                button.disabled = false;
            }
        });
    }

    /* ---------- Project filter ---------- */
    function initFilter() {
        var pills = document.querySelectorAll('.filter-pill');
        var cards = document.querySelectorAll('.project-card');
        var status = document.getElementById('filter-status');
        if (!pills.length || !cards.length) return;

        pills.forEach(function (pill) {
            var filter = pill.getAttribute('data-filter');
            var counter = pill.querySelector('.count');
            if (!counter) return;
            counter.textContent = String(
                filter === 'all'
                    ? cards.length
                    : document.querySelectorAll('.project-card[data-category="' + filter + '"]').length
            );
        });

        function apply(filter) {
            var shown = 0;

            cards.forEach(function (card) {
                var match = filter === 'all' || card.getAttribute('data-category') === filter;
                card.hidden = !match;
                if (match) {
                    shown += 1;
                    card.classList.add('is-visible');
                }
            });

            pills.forEach(function (pill) {
                var active = pill.getAttribute('data-filter') === filter;
                pill.classList.toggle('is-active', active);
                pill.setAttribute('aria-pressed', String(active));
            });

            if (status) {
                status.textContent = 'Showing ' + shown + ' of ' + cards.length + ' projects';
            }
        }

        pills.forEach(function (pill) {
            pill.addEventListener('click', function () {
                apply(pill.getAttribute('data-filter'));
            });
        });
    }

    /* ---------- Spec drawer ---------- */
    function initSpecDrawer() {
        var dialog = document.getElementById('spec-dialog');
        var grid = document.getElementById('projects-grid');
        if (!dialog || !grid) return;

        var title = document.getElementById('spec-title');
        var badge = document.getElementById('spec-status');
        var media = document.getElementById('spec-media');
        var body = document.getElementById('spec-body');
        var scroller = document.getElementById('spec-scroll');
        var closeBtn = document.getElementById('spec-close');

        function open(card) {
            var source = card.querySelector('.spec-source');
            var cardTitle = card.querySelector('h3');
            var cardBadge = card.querySelector('.status-badge');
            var cardMedia = card.querySelector('.project-media');
            if (!source || !cardTitle || !cardBadge) return;

            title.textContent = cardTitle.textContent;
            badge.className = cardBadge.className;
            badge.textContent = cardBadge.textContent;
            media.innerHTML = cardMedia ? cardMedia.innerHTML : '';
            body.innerHTML = source.innerHTML;
            if (scroller) scroller.scrollTop = 0;

            if (typeof dialog.showModal === 'function') {
                dialog.showModal();
            } else {
                dialog.setAttribute('open', '');
            }
            root.classList.add('no-scroll');
        }

        function close() {
            if (typeof dialog.close === 'function') {
                dialog.close();
            } else {
                dialog.removeAttribute('open');
                root.classList.remove('no-scroll');
            }
        }

        grid.addEventListener('click', function (event) {
            var btn = event.target.closest('.spec-btn');
            if (!btn) return;
            var card = btn.closest('.project-card');
            if (card) open(card);
        });

        closeBtn.addEventListener('click', close);

        dialog.addEventListener('click', function (event) {
            if (event.target === dialog) close();
        });

        dialog.addEventListener('close', function () {
            root.classList.remove('no-scroll');
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initTheme();
        initScrollProgress();
        initMobileMenu();
        initSmoothScroll();
        initScrollSpy();
        initReveal();
        initHeroObserver();
        initRotator();
        initStatusChip();
        initCountUp();
        initMarquee();
        initCardSpotlight();
        initForm();
        initFilter();
        initSpecDrawer();
    });
})();
