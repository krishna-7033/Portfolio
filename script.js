/**
 * Portfolio JavaScript - Interactive Functionality
 * Handles navigation, scroll animations, form submission, and UI interactions
 */

(function () {
    'use strict';

    // ==========================================================================
    // DOM Elements
    // ==========================================================================
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    const navLinksItems = document.querySelectorAll('.nav-links a');
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('cf-submit');
    const formStatus = document.getElementById('cf-status');
    const hero = document.querySelector('.hero');

    // ==========================================================================
    // Mobile Navigation Toggle
    // ==========================================================================
    function initMobileNav() {
        if (!navToggle || !navLinks) return;

        navToggle.addEventListener('click', function () {
            const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
            navToggle.setAttribute('aria-expanded', !isExpanded);
            navLinks.classList.toggle('active');
            document.body.style.overflow = isExpanded ? '' : 'hidden';
        });

        // Close menu when clicking a link
        navLinksItems.forEach(link => {
            link.addEventListener('click', function () {
                navToggle.setAttribute('aria-expanded', 'false');
                navLinks.classList.remove('active');
                document.body.style.overflow = '';
            });
        });

        // Close menu on escape key
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                navToggle.setAttribute('aria-expanded', 'false');
                navLinks.classList.remove('active');
                document.body.style.overflow = '';
                navToggle.focus();
            }
        });
    }

    // ==========================================================================
    // Scroll Reveal Animation
    // ==========================================================================
    function initScrollReveal() {
        if (!('IntersectionObserver' in window)) {
            // Fallback for browsers without IntersectionObserver
            document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
            return;
        }

        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    // Unobserve after revealing to improve performance
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -10% 0px'
        });

        // Observe all current and future .reveal elements
        document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
    }

    // ==========================================================================
    // Active Navigation on Scroll
    // ==========================================================================
    function initActiveNav() {
        const sections = document.querySelectorAll('section[id]');
        const navLinksArray = Array.from(navLinksItems);

        if (!sections.length || !navLinksArray.length) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    navLinksArray.forEach(link => {
                        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                    });
                }
            });
        }, {
            threshold: 0.3,
            rootMargin: '-100px 0px -60% 0px'
        });

        sections.forEach(section => observer.observe(section));
    }

    // ==========================================================================
    // Smooth Scroll for Anchor Links
    // ==========================================================================
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;

                const target = document.querySelector(targetId);
                if (target) {
                    e.preventDefault();
                    const topbar = document.querySelector('.topbar');
                    const topbarHeight = topbar ? topbar.offsetHeight : 0;
                    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - topbarHeight - 20;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });

                    // Update URL without scrolling
                    history.pushState(null, '', targetId);
                }
            });
        });
    }

    // ==========================================================================
    // Contact Form Handling
    // ==========================================================================
    function initContactForm() {
        if (!contactForm) return;

        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const name = document.getElementById('cf-name').value.trim();
            const email = document.getElementById('cf-email').value.trim();
            const subject = document.getElementById('cf-subject').value.trim() || 'Message from Portfolio';
            const message = document.getElementById('cf-message').value.trim();

            // Validation
            if (!name || !email || !message) {
                showFormStatus('Please fill in all required fields.', 'error');
                return;
            }

            if (!isValidEmail(email)) {
                showFormStatus('Please enter a valid email address.', 'error');
                return;
            }

            // Prepare UI feedback
            showFormStatus('Opening your email client...', 'info');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Opening...';
            }

            // Create mailto link
            const bodyFull = `Name: ${name}\nEmail: ${email}\n\n${message}`;
            const mailto = `mailto:krishnajha7033@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyFull)}`;

            // Open mail client
            window.location.href = mailto;

            // Show success message after attempted open
            setTimeout(() => {
                showFormStatus('Email draft opened in your mail client — please press Send to complete.', 'success');
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Send Message';
                }
                contactForm.reset();
            }, 800);
        });
    }

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function showFormStatus(message, type) {
        if (!formStatus) return;
        formStatus.textContent = message;
        formStatus.className = 'form-status ' + type;
    }

    // ==========================================================================
    // Parallax Effect for Hero Background
    // ==========================================================================
    function initParallax() {
        if (!hero) return;

        const orbs = hero.querySelectorAll('.gradient-orb');
        if (!orbs.length) return;

        let ticking = false;

        function updateParallax() {
            const scrollY = window.pageYOffset;
            const heroRect = hero.getBoundingClientRect();
            const heroCenter = heroRect.top + heroRect.height / 2;
            const viewportCenter = window.innerHeight / 2;
            const distance = (viewportCenter - heroCenter) / viewportCenter;

            orbs.forEach((orb, index) => {
                const speed = 0.15 + (index * 0.05);
                const y = distance * 100 * speed;
                orb.style.transform = `translateY(${y}px)`;
            });

            ticking = false;
        }

        function onScroll() {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        }

        // Only enable parallax on larger screens and if not reduced motion
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const isMobile = window.innerWidth < 768;

        if (!prefersReducedMotion && !isMobile) {
            window.addEventListener('scroll', onScroll, { passive: true });
        }
    }

    // ==========================================================================
    // Typing Animation for Hero Role (Optional Enhancement)
    // ==========================================================================
    function initTypingAnimation() {
        const heroRole = document.querySelector('.hero-role');
        if (!heroRole) return;

        const roles = [
            'Full Stack Developer',
            'React Developer',
            'Node.js Developer',
            'Problem Solver'
        ];

        let roleIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        const typingSpeed = 100;
        const deletingSpeed = 50;
        const pauseTime = 2000;

        function type() {
            const currentRole = roles[roleIndex];

            if (isDeleting) {
                heroRole.textContent = currentRole.substring(0, charIndex - 1);
                charIndex--;
            } else {
                heroRole.textContent = currentRole.substring(0, charIndex + 1);
                charIndex++;
            }

            let delay = isDeleting ? deletingSpeed : typingSpeed;

            if (!isDeleting && charIndex === currentRole.length) {
                delay = pauseTime;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                delay = 500;
            }

            setTimeout(type, delay);
        }

        // Start typing animation after a delay
        setTimeout(type, 1000);
    }

    // ==========================================================================
    // Project Card Hover Enhancement
    // ==========================================================================
    function initProjectCards() {
        const projectCards = document.querySelectorAll('.project-card');

        projectCards.forEach(card => {
            card.addEventListener('mouseenter', function () {
                this.style.transform = 'translateY(-8px)';
            });

            card.addEventListener('mouseleave', function () {
                this.style.transform = '';
            });
        });
    }

    // ==========================================================================
    // Initialize All
    // ==========================================================================
    function init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', init);
            return;
        }

        // Add reveal class to sections for scroll animation
        document.querySelectorAll('section').forEach((section, index) => {
            section.classList.add('reveal');
            // Stagger the animation
            section.style.transitionDelay = `${index * 100}ms`;
        });

        // Add reveal to project cards, skill cards, cert cards, education cards
        document.querySelectorAll('.project-card, .skill-card, .cert-card, .education-card').forEach((card, index) => {
            card.classList.add('reveal');
            card.style.transitionDelay = `${(index % 6) * 100}ms`;
        });

        initMobileNav();
        initScrollReveal();
        initActiveNav();
        initSmoothScroll();
        initContactForm();
        initParallax();
        initProjectCards();
    }

    // Start initialization
    init();

    // ==========================================================================
    // Expose for debugging (optional)
    // ==========================================================================
    window.Portfolio = {
        initMobileNav,
        initScrollReveal,
        initContactForm
    };
})();