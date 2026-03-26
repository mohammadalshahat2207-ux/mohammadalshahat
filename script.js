// Particles
function createParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    let particles = [];

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 1;
            this.speedX = Math.random() * 0.8 - 0.4;
            this.speedY = Math.random() * 0.8 - 0.4;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }
        draw() {
            ctx.fillStyle = 'rgba(251, 191, 36, 0.65)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function init() {
        particles = [];
        for (let i = 0; i < 130; i++) particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animate);
    }

    init();
    animate();
}

// Typing effect
function typeWriter() {
    const el = document.getElementById('typing-text');
    const texts = [
        "Web Designer & Developer",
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
            setTimeout(() => isDeleting = true, 1600);
        } else if (isDeleting && char === 0) {
            isDeleting = false;
            index = (index + 1) % texts.length;
        }
        setTimeout(type, isDeleting ? 35 : 65);
    }
    type();
}

// Form submit
document.getElementById('contact-form').addEventListener('submit', function(e) {
    e.preventDefault();
    alert("✅ Thank you! Your message has been received (demo). I'll reply soon.");
    this.reset();
});

// Mobile menu
function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    menu.classList.toggle('hidden');
}

// Initialize
window.onload = () => {
    createParticles();
    typeWriter();
    console.log("%c✅ Your professional portfolio is ready!", "color:#fbbf24;font-size:15px");
};
// Improved Mobile Menu
function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const icon = document.getElementById('menu-icon');
    
    if (menu.classList.contains('show')) {
        menu.classList.remove('show');
        icon.classList.replace('fa-xmark', 'fa-bars');
    } else {
        menu.classList.add('show');
        icon.classList.replace('fa-bars', 'fa-xmark');
    }
}

// Navbar scroll effect (more smooth)
function navbarScrollEffect() {
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('nav-scrolled');
        } else {
            navbar.classList.remove('nav-scrolled');
        }
    });
}

// Add this line in your window.onload
// navbarScrollEffect();
// Cool Scroll Effect for Navbar
function initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// Mobile Menu Toggle
function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const icon = document.getElementById('menu-icon');
    
    menu.classList.toggle('show');
    
    if (menu.classList.contains('show')) {
        icon.classList.replace('fa-bars', 'fa-xmark');
    } else {
        icon.classList.replace('fa-xmark', 'fa-bars');
    }
}

// Add this in your window.onload function:
window.onload = () => {
    createParticles();
    typeWriter();
    initNavbarScroll();        // ← Add this line
    // ... other functions
};