(function () {
    'use strict';

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* ==================== NAVBAR SCROLL SHRINK ==================== */
    function initNavbarScroll() {
        var navbar = document.getElementById('navbar');
        if (!navbar) return;

        var ticking = false;

        function update() {
            navbar.classList.toggle('scrolled', window.scrollY > 40);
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

    /* ==================== MOBILE DRAWER MENU ==================== */
    function initMobileMenu() {
        var toggle = document.getElementById('mobile-toggle');
        var menu = document.getElementById('mobile-menu');
        var icon = document.getElementById('menu-icon');
        if (!toggle || !menu || !icon) return;

        function setOpen(open) {
            menu.classList.toggle('show', open);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            icon.classList.toggle('fa-bars', !open);
            icon.classList.toggle('fa-xmark', open);
        }

        toggle.addEventListener('click', function () {
            setOpen(!menu.classList.contains('show'));
        });

        menu.addEventListener('click', function (event) {
            if (event.target.closest('a')) setOpen(false);
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && menu.classList.contains('show')) {
                setOpen(false);
                toggle.focus();
            }
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 992) setOpen(false);
        });
    }

    /* ==================== SMOOTH SCROLL ==================== */
    function initSmoothScroll() {
        var navbar = document.getElementById('navbar');

        document.addEventListener('click', function (event) {
            var link = event.target.closest('a[href^="#"]');
            if (!link) return;

            var hash = link.getAttribute('href');
            if (hash.length < 2) return;

            var target = document.querySelector(hash);
            if (!target) return;

            event.preventDefault();

            var offset = navbar ? navbar.offsetHeight : 72;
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

    /* ==================== CONTACT FORM ==================== */
    function initFormSubmit() {
        var form = document.querySelector('.contact-form');
        if (!form) return;

        var submitBtn = form.querySelector('.submit-btn');
        var originalHtml = submitBtn ? submitBtn.innerHTML : '';

        // FormSubmit redirects after submission. Resolve the relative thank-you page
        // against the current URL so it works at /<repo>/ on GitHub Pages and locally.
        var next = form.querySelector('input[name="_next"]');
        if (next) {
            try {
                next.value = new URL('thankyou.html', window.location.href).href;
            } catch (err) {
                /* keep the static ./thankyou.html value */
            }
        }

        form.addEventListener('submit', function () {
            if (!submitBtn) return;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending';
            submitBtn.disabled = true;
        });

        // Restore the button if the visitor returns with the back button.
        window.addEventListener('pageshow', function (event) {
            if (event.persisted && submitBtn) {
                submitBtn.innerHTML = originalHtml;
                submitBtn.disabled = false;
            }
        });
    }

    /* ==================== PROJECT FILTER ==================== */
    function initProjectFilter() {
        var pills = document.querySelectorAll('.filter-pill');
        var cards = document.querySelectorAll('.project-card');
        var status = document.getElementById('filter-status');
        if (!pills.length || !cards.length) return;

        // Keep the pill counters in sync with the markup.
        pills.forEach(function (pill) {
            var filter = pill.getAttribute('data-filter');
            var counter = pill.querySelector('.count');
            if (!counter) return;
            var total = filter === 'all'
                ? cards.length
                : document.querySelectorAll('.project-card[data-category="' + filter + '"]').length;
            counter.textContent = String(total);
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

    /* ==================== SPEC DRAWER ==================== */
    function initSpecDrawer() {
        var dialog = document.getElementById('spec-dialog');
        var grid = document.getElementById('projects-grid');
        if (!dialog || !grid) return;

        var title = document.getElementById('spec-title');
        var badge = document.getElementById('spec-status');
        var body = document.getElementById('spec-body');
        var closeBtn = document.getElementById('spec-close');
        var root = document.documentElement;

        function open(card) {
            var source = card.querySelector('.spec-source');
            var cardTitle = card.querySelector('h3');
            var cardBadge = card.querySelector('.status-badge');
            if (!source || !cardTitle || !cardBadge) return;

            title.textContent = cardTitle.textContent;
            badge.className = cardBadge.className;
            badge.textContent = cardBadge.textContent;
            body.innerHTML = source.innerHTML;
            body.scrollTop = 0;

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

        // Click on the backdrop (the dialog element itself) closes the drawer.
        dialog.addEventListener('click', function (event) {
            if (event.target === dialog) close();
        });

        dialog.addEventListener('close', function () {
            root.classList.remove('no-scroll');
        });
    }

    /* ==================== HERO PARTICLES ==================== */
    // Runs only while the hero is on screen, the tab is visible, and the visitor
    // has not asked for reduced motion.
    function initParticles() {
        var canvas = document.getElementById('particle-canvas');
        var hero = document.getElementById('home');
        if (!canvas || !hero || !canvas.getContext) return;

        var ctx = canvas.getContext('2d');
        var LINK_DISTANCE = 120;
        var particles = [];
        var rafId = null;
        var inView = true;
        var width = 0;
        var height = 0;
        var resizeTimer = null;

        function resize() {
            var rect = canvas.getBoundingClientRect();
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = rect.width;
            height = rect.height;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function seed() {
            var count = Math.min(60, Math.floor(width / 24));
            particles = [];
            for (var i = 0; i < count; i += 1) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.25,
                    vy: (Math.random() - 0.5) * 0.25,
                    r: Math.random() * 1 + 0.8
                });
            }
        }

        function frame() {
            var i, j, a, b, dx, dy, dist;

            ctx.clearRect(0, 0, width, height);

            for (i = 0; i < particles.length; i += 1) {
                a = particles[i];
                a.x += a.vx;
                a.y += a.vy;
                if (a.x < 0 || a.x > width) a.vx *= -1;
                if (a.y < 0 || a.y > height) a.vy *= -1;
            }

            ctx.lineWidth = 1;
            for (i = 0; i < particles.length; i += 1) {
                a = particles[i];
                for (j = i + 1; j < particles.length; j += 1) {
                    b = particles[j];
                    dx = a.x - b.x;
                    dy = a.y - b.y;
                    dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < LINK_DISTANCE) {
                        ctx.strokeStyle = 'rgba(251, 191, 36, ' + (0.14 * (1 - dist / LINK_DISTANCE)).toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }

            ctx.fillStyle = 'rgba(251, 191, 36, 0.45)';
            for (i = 0; i < particles.length; i += 1) {
                a = particles[i];
                ctx.beginPath();
                ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
                ctx.fill();
            }

            rafId = window.requestAnimationFrame(frame);
        }

        function canRun() {
            return inView && !document.hidden && !reducedMotion.matches;
        }

        function sync() {
            if (canRun()) {
                if (rafId === null) rafId = window.requestAnimationFrame(frame);
            } else {
                if (rafId !== null) {
                    window.cancelAnimationFrame(rafId);
                    rafId = null;
                }
                if (reducedMotion.matches) ctx.clearRect(0, 0, width, height);
            }
        }

        resize();
        seed();

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                inView = entries[0].isIntersecting;
                sync();
            }, { threshold: 0 }).observe(hero);
        }

        document.addEventListener('visibilitychange', sync);

        if (reducedMotion.addEventListener) {
            reducedMotion.addEventListener('change', sync);
        } else if (reducedMotion.addListener) {
            reducedMotion.addListener(sync);
        }

        window.addEventListener('resize', function () {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(function () {
                resize();
                seed();
            }, 150);
        });

        sync();
    }

    /* ==================== INIT ==================== */
    document.addEventListener('DOMContentLoaded', function () {
        initNavbarScroll();
        initMobileMenu();
        initSmoothScroll();
        initFormSubmit();
        initProjectFilter();
        initSpecDrawer();
        initParticles();
    });
})();
