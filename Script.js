/* ============================================
   ROXON — Wear Your Culture
   script.js — Interactive Brand Experience
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    /* ---- LOADING SCREEN ---- */
    const loader = document.getElementById('loader');
    setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflow = '';
        revealOnScroll(); // trigger initial reveals
    }, 2200);
    document.body.style.overflow = 'hidden';

    /* ---- CURSOR GLOW ---- */
    const cursor = document.getElementById('cursorGlow');
    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    function animateCursor() {
        cursorX += (mouseX - cursorX) * 0.12;
        cursorY += (mouseY - cursorY) * 0.12;
        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';
        requestAnimationFrame(animateCursor);
    }
    animateCursor();
    document.querySelectorAll('a, button, .product-card, .coll-card, .why-card, .gram-card').forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('expanded'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('expanded'));
    });
    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => cursor.style.opacity = '0');
    document.addEventListener('mouseenter', () => cursor.style.opacity = '1');

    /* ---- SCROLL PROGRESS ---- */
    const progressBar = document.getElementById('scrollProgress');
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        progressBar.style.width = (scrollTop / docHeight * 100) + '%';
    }, { passive: true });

    /* ---- NAVBAR ---- */
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    }, { passive: true });

    /* ---- HAMBURGER MENU ---- */
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('open');
        navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('open');
            navLinks.classList.remove('open');
        });
    });

    /* ---- BACK TO TOP ---- */
    const backToTop = document.getElementById('backToTop');
    window.addEventListener('scroll', () => {
        backToTop.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    /* ---- REVEAL ON SCROLL ---- */
    function revealOnScroll() {
        const elements = document.querySelectorAll('.reveal:not(.visible)');
        const windowBottom = window.scrollY + window.innerHeight * 0.88;
        elements.forEach((el, i) => {
            if (el.getBoundingClientRect().top + window.scrollY < windowBottom) {
                setTimeout(() => el.classList.add('visible'), i * 80);
            }
        });
    }
    window.addEventListener('scroll', revealOnScroll, { passive: true });
    // Stagger children within grids
    document.querySelectorAll('.collections-grid, .products-grid, .why-grid').forEach(grid => {
        grid.querySelectorAll('.reveal').forEach((card, i) => {
            card.style.transitionDelay = (i * 0.08) + 's';
        });
    });

    /* ---- ANIMATED COUNTERS ---- */
    function animateCounter(el) {
        const target = parseInt(el.dataset.count);
        const duration = 2000;
        const start = performance.now();
        function update(now) {
            const progress = Math.min((now - start) / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(ease * target).toLocaleString();
            if (progress < 1) requestAnimationFrame(update);
            else el.textContent = target.toLocaleString();
        }
        requestAnimationFrame(update);
    }
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.dataset.counted) {
                entry.target.dataset.counted = '1';
                animateCounter(entry.target);
            }
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('.stat-num').forEach(el => counterObserver.observe(el));

    /* ---- COUNTDOWN TIMER ---- */
    function updateCountdown() {
        const now = new Date();
        const drop = new Date();
        drop.setDate(drop.getDate() + ((5 - drop.getDay() + 7) % 7 || 7)); // next Friday
        drop.setHours(18, 0, 0, 0); // 6 PM
        const diff = drop - now;
        if (diff <= 0) return;
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        const pad = n => String(n).padStart(2, '0');
        document.getElementById('cdDays').textContent = pad(d);
        document.getElementById('cdHours').textContent = pad(h);
        document.getElementById('cdMins').textContent = pad(m);
        document.getElementById('cdSecs').textContent = pad(s);
    }
    updateCountdown();
    setInterval(updateCountdown, 1000);

    /* ---- ADD TO CART & WISHLIST ---- */
    const cartNotif = document.getElementById('cartNotif');
    let cartTimeout;
    document.querySelectorAll('.btn-cart').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.textContent = '✓ Added!';
            btn.style.background = '#1a7a1a';
            setTimeout(() => {
                btn.textContent = 'Add to Cart';
                btn.style.background = '';
            }, 2000);
            clearTimeout(cartTimeout);
            cartNotif.classList.add('show');
            cartTimeout = setTimeout(() => cartNotif.classList.remove('show'), 2500);
        });
    });
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.classList.toggle('active');
            btn.textContent = btn.classList.contains('active') ? '♥' : '♡';
        });
    });

    /* ---- NEWSLETTER ---- */
    const subscribeBtn = document.getElementById('subscribeBtn');
    const emailInput = document.getElementById('emailInput');
    const nlForm = document.getElementById('nlForm');
    const nlSuccess = document.getElementById('nlSuccess');
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
    subscribeBtn.addEventListener('click', () => {
        const email = emailInput.value.trim();
        if (!email) {
            emailInput.placeholder = 'Enter your email first!';
            emailInput.style.color = 'var(--red)';
            setTimeout(() => {
                emailInput.placeholder = 'your@email.com';
                emailInput.style.color = '';
            }, 2000);
            return;
        }
        if (!isValidEmail(email)) {
            emailInput.style.borderColor = 'var(--red)';
            emailInput.placeholder = 'Invalid email address';
            emailInput.value = '';
            emailInput.style.color = 'var(--red)';
            setTimeout(() => {
                emailInput.placeholder = 'your@email.com';
                emailInput.style.color = '';
            }, 2000);
            return;
        }
        nlForm.style.display = 'none';
        nlSuccess.style.display = 'block';
    });
    emailInput.addEventListener('keypress', e => {
        if (e.key === 'Enter') subscribeBtn.click();
    });

    /* ---- PARALLAX HERO ---- */
    const heroContent = document.querySelector('.hero-content');
    const heroOrbs = document.querySelectorAll('.hero-orb');
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        if (heroContent) heroContent.style.transform = `translateY(${scrollY * 0.3}px)`;
        heroOrbs.forEach((orb, i) => {
            orb.style.transform = `translateY(${scrollY * (0.1 + i * 0.05)}px)`;
        });
    }, { passive: true });

    /* ---- SMOOTH SCROLLING FOR ALL ANCHORS ---- */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    /* ---- PRODUCT CARD TILT EFFECT ---- */
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const rotateX = (e.clientY - centerY) / rect.height * -8;
            const rotateY = (e.clientX - centerX) / rect.width * 8;
            card.style.transform = `translateY(-8px) perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    /* ---- NOTIFY ME BUTTON ---- */
    document.querySelector('.btn-fire') && document.querySelector('.btn-fire').addEventListener('click', function () {
        this.textContent = '🔔 We\'ll notify you!';
        this.style.background = 'linear-gradient(135deg, #1a7a1a, #0a5a0a)';
        setTimeout(() => {
            this.textContent = 'Notify Me 🔥';
            this.style.background = '';
        }, 3000);
    });

    /* ---- QUICK VIEW BUTTONS ---- */
    document.querySelectorAll('.quick-view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            // Simple modal simulation via notification
            const card = btn.closest('.product-card');
            const name = card.querySelector('h3').textContent;
            const price = card.querySelector('.prod-price').textContent;
            // Flash the card
            card.style.boxShadow = '0 0 40px rgba(192,24,42,0.5)';
            setTimeout(() => card.style.boxShadow = '', 600);
        });
    });

    console.log('%c ROXON 🔥 ', 'background: #C0182A; color: white; font-size: 20px; font-weight: bold; padding: 8px 16px; border-radius: 4px;');
    console.log('%c Wear Your Culture ', 'color: #C0182A; font-size: 14px; letter-spacing: 4px;');

});