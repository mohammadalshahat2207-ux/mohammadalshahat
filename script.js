(function () {
    'use strict';

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* ---------- Header: border strengthens after scrolling ---------- */
    function initHeader() {
        var header = document.getElementById('site-header');
        if (!header) return;

        var ticking = false;

        function update() {
            header.classList.toggle('is-scrolled', window.scrollY > 8);
            ticking = false;
        }

        window.addEventListener('scroll', function () {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(update);
            }
        }, { passive: true });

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

        // Restore the button when the visitor comes back with the browser's back button.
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
                if (match) shown += 1;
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
        var closeBtn = document.getElementById('spec-close');
        var root = document.documentElement;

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
            dialog.querySelector('.spec-body').scrollTop = 0;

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

    /* ---------- Hero schematic: signal motion only while visible ---------- */
    function initSchematic() {
        var schematic = document.getElementById('schematic');
        if (!schematic) return;

        var inView = true;

        function sync() {
            var run = inView && !document.hidden && !reducedMotion.matches;
            schematic.classList.toggle('is-paused', !run);
        }

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                inView = entries[0].isIntersecting;
                sync();
            }).observe(schematic);
        }

        document.addEventListener('visibilitychange', sync);

        if (reducedMotion.addEventListener) {
            reducedMotion.addEventListener('change', sync);
        } else if (reducedMotion.addListener) {
            reducedMotion.addListener(sync);
        }

        sync();
    }

    document.addEventListener('DOMContentLoaded', function () {
        initHeader();
        initMobileMenu();
        initSmoothScroll();
        initScrollSpy();
        initForm();
        initFilter();
        initSpecDrawer();
        initSchematic();
    });
})();
