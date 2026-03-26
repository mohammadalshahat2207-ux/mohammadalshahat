// ==================== PARTICLE BACKGROUND ====================
function createParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        init();
    }
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 1;
            this.speedX = Math.random() * 0.6 - 0.3;
            this.speedY = Math.random() * 0.6 - 0.3;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }
        draw() {
            ctx.fillStyle = 'rgba(251, 191, 36, 0.5)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function init() {
        particles = [];
        const particleCount = Math.min(100, Math.floor(window.innerWidth / 15));
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        if (!canvas || !ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        animationId = requestAnimationFrame(animate);
    }

    window.addEventListener('resize', () => {
        resize();
    });
    
    resize();
    animate();
    
    return () => {
        if (animationId) cancelAnimationFrame(animationId);
        window.removeEventListener('resize', resize);
    };
}

// ==================== TYPING EFFECT ====================
function typeWriter() {
    const el = document.getElementById('typing-text');
    if (!el) return;
    
    const texts = [
        "Designer & Web Developer",
        "Logo & Brand Identity Creator",
        "Crafting Modern Digital Experiences"
    ];
    let index = 0, char = 0, current = "", isDeleting = false;

    function type() {
        const text = texts[index];
        if (isDeleting) {
            current = text.substring(0, char - 1);
            char--;
        } else {
            current = text.substring(0, char + 1);
            char++;
        }
        el.textContent = current;

        if (!isDeleting && char === text.length) {
            setTimeout(() => isDeleting = true, 2000);
        } else if (isDeleting && char === 0) {
            isDeleting = false;
            index = (index + 1) % texts.length;
        }
        setTimeout(type, isDeleting ? 40 : 80);
    }
    type();
}

// ==================== NAVBAR SCROLL EFFECT ====================
function initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ==================== MOBILE MENU TOGGLE ====================
function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const icon = document.getElementById('menu-icon');
    
    if (!menu || !icon) return;
    
    menu.classList.toggle('show');
    
    if (menu.classList.contains('show')) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-xmark');
    } else {
        icon.classList.remove('fa-xmark');
        icon.classList.add('fa-bars');
    }
}

// ==================== SMOOTH SCROLLING FOR NAV LINKS ====================
function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const navbarHeight = document.getElementById('navbar')?.offsetHeight || 80;
                const targetPosition = targetElement.offsetTop - navbarHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Close mobile menu if open
                const mobileMenu = document.getElementById('mobile-menu');
                const icon = document.getElementById('menu-icon');
                if (mobileMenu?.classList.contains('show')) {
                    mobileMenu.classList.remove('show');
                    if (icon) {
                        icon.classList.remove('fa-xmark');
                        icon.classList.add('fa-bars');
                    }
                }
            }
        });
    });
}

// ==================== FORM SUBMIT HANDLER ====================
function initFormSubmit() {
    const form = document.querySelector('.contact-form');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        // FormSubmit will handle the actual submission
        // This just shows a loading state
        const submitBtn = form.querySelector('.submit-btn');
        const originalText = submitBtn.innerHTML;
        
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        // Allow the form to submit normally to FormSubmit
        // The alert will be removed since FormSubmit handles redirection
        setTimeout(() => {
            // Re-enable if something goes wrong (will reset after page reload anyway)
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }, 3000);
    });
}

// ==================== SKILLS ANIMATION ON SCROLL ====================
function initSkillsAnimation() {
    const skillBars = document.querySelectorAll('.skill-progress');
    if (skillBars.length === 0) return;
    
    let animated = false;
    
    function animateSkills() {
        if (animated) return;
        
        const skillsSection = document.querySelector('#skills');
        if (!skillsSection) return;
        
        const sectionPosition = skillsSection.getBoundingClientRect().top;
        const screenPosition = window.innerHeight;
        
        if (sectionPosition < screenPosition - 100) {
            skillBars.forEach(bar => {
                const width = bar.style.width;
                bar.style.width = '0';
                setTimeout(() => {
                    bar.style.width = width;
                }, 100);
            });
            animated = true;
        }
    }
    
    window.addEventListener('scroll', animateSkills);
    animateSkills();
}

// ==================== INITIALIZE EVERYTHING ====================
document.addEventListener('DOMContentLoaded', function() {
    // Start all functions when DOM is ready
    createParticles();
    typeWriter();
    initNavbarScroll();
    initSmoothScroll();
    initFormSubmit();
    initSkillsAnimation();
    
    console.log('%c✅ Mohammad Alshahat Portfolio | Ready to impress!', 'color: #fbbf24; font-size: 16px; font-weight: bold;');
});
