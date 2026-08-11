/**
 * Isabela Balbo - Website JavaScript
 * Handles responsiveness, header states, scroll animations, and form validation.
 */

document.addEventListener('DOMContentLoaded', () => {
    initPhotoSlideshow();
    initScrollHeader();
    initMobileMenu();
    initScrollAnimations();
    initParallax();
    initAccordion();
    initContactForm();
    initBackToTop();
    initCustomSelect();
});

/**
 * 1. Scroll Header State
 * Adjusts the header size and background opacity when the user scrolls down.
 */
function initScrollHeader() {
    const header = document.querySelector('.header');
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Trigger initially in case of reload mid-page
}

/**
 * 2. Mobile Navigation Drawer
 * Handles the opening, closing, and toggle behaviors for the responsive mobile menu.
 */
function initMobileMenu() {
    const toggleBtn = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const overlay = document.getElementById('menu-overlay');
    
    if (!toggleBtn || !navMenu) return;
    
    const toggleMenu = () => {
        navMenu.classList.toggle('open');
        const isOpen = navMenu.classList.contains('open');
        
        // Switch menu icon and classes for transitions
        const icon = toggleBtn.querySelector('i');
        if (isOpen) {
            icon.className = 'fa-solid fa-xmark';
            toggleBtn.classList.add('active');
            if (overlay) overlay.classList.add('active');
            document.body.style.overflow = 'hidden'; // Lock body scroll when menu is open
        } else {
            icon.className = 'fa-solid fa-bars-staggered';
            toggleBtn.classList.remove('active');
            if (overlay) overlay.classList.remove('active');
            document.body.style.overflow = ''; // Restore body scroll
        }
    };
    
    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMenu();
    });
    
    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('open')) {
                toggleMenu();
            }
        });
    });
    
    // Close menu when clicking the overlay backdrop
    if (overlay) {
        overlay.addEventListener('click', () => {
            if (navMenu.classList.contains('open')) {
                toggleMenu();
            }
        });
    }
    
    // Close menu when clicking outside the navbar
    document.addEventListener('click', (e) => {
        const isClickInside = navMenu.contains(e.target) || toggleBtn.contains(e.target);
        if (!isClickInside && navMenu.classList.contains('open')) {
            toggleMenu();
        }
    });
}

/**
 * 3. Fade-In Scroll Animations
 * Uses IntersectionObserver to trigger premium slide/fade animations on scroll.
 */
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.animate-item, .accordion-item, .diff-item-card, .section-header');
    
    animatedElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(40px) scale(0.95)';
        // Spring easing for Framer Motion feel
        el.style.transition = 'opacity 0.9s cubic-bezier(0.175, 0.885, 0.32, 1.275), transform 0.9s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        el.style.transitionDelay = `${(index % 4) * 0.15}s`;
    });
    
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.1
    };
    
    const animationObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0) scale(1)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    animatedElements.forEach(el => {
        animationObserver.observe(el);
    });
}

/**
 * 3.5 Dynamic Parallax Effect
 * Adds fluid movement to background orbs and hero elements on scroll
 */
function initParallax() {
    const wrapper = document.querySelector('.hero-image-wrapper');
    const orbs = document.querySelectorAll('.bg-orb');
    const isMobile = window.innerWidth <= 768;
    
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        
        if (wrapper) {
            // Subtle scale and parallax for the video container
            const speed = isMobile ? 0.05 : 0.1;
            wrapper.style.transform = `translateY(${scrolled * speed}px) scale(${1 - scrolled * 0.0001})`;
        }
        
        orbs.forEach((orb, index) => {
            // Different speed for each orb to create depth
            const orbSpeed = 0.15 + (index * 0.1);
            orb.style.transform = `translateY(${scrolled * orbSpeed}px)`;
        });
    }, { passive: true });
}

/**
 * 4. Accordion Toggle for Practice Areas
 * Expands and collapses accordion rows smoothly and handles accessibility.
 */
function initAccordion() {
    const headers = document.querySelectorAll('.accordion-header');
    
    headers.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const content = item.querySelector('.accordion-content');
            const isActive = item.classList.contains('active');
            
            // Close other items
            document.querySelectorAll('.accordion-item').forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                    otherItem.querySelector('.accordion-content').style.maxHeight = '0';
                    otherItem.querySelector('.accordion-header').setAttribute('aria-expanded', 'false');
                }
            });
            
            // Toggle current item
            if (isActive) {
                item.classList.remove('active');
                content.style.maxHeight = '0';
                header.setAttribute('aria-expanded', 'false');
            } else {
                item.classList.add('active');
                content.style.maxHeight = `${content.scrollHeight}px`;
                header.setAttribute('aria-expanded', 'true');
            }
        });
    });
    
    // Open the first item by default for better visual onboarding
    if (headers.length > 0) {
        headers[0].click();
    }
}

/**
 * 5. Contact Form Validation and Submission Simulation
 * Validates entries, simulates API delivery, and provides a WhatsApp quick-redirect fallback.
 */
function initContactForm() {
    const form = document.getElementById('main-contact-form');
    const feedback = document.getElementById('form-message');
    
    if (!form || !feedback) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const submitBtn = form.querySelector('.btn-submit');
        const originalBtnText = submitBtn.innerHTML;
        
        // Show loading state
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Enviando... <i class="fa-solid fa-spinner fa-spin"></i>';
        feedback.className = 'form-feedback';
        feedback.style.display = 'none';
        
        // Get form values
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const subject = document.getElementById('subject');
        const subjectText = subject.options[subject.selectedIndex].text;
        const message = document.getElementById('message').value;
        
        // Simulating email API request latency (1.5 seconds)
        setTimeout(() => {
            // Restore button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
            
            // Format success message
            feedback.innerHTML = '<i class="fa-solid fa-circle-check"></i> Mensagem enviada com sucesso! Redirecionando para o WhatsApp para agilizar seu contato...';
            feedback.className = 'form-feedback success';
            
            // Clear inputs
            form.reset();
            
            // Automatically draft a formatted WhatsApp message with form details
            const formattedMessage = `Olá Dra. Isabela! Me chamo *${name}*.\n` +
                                     `Gostaria de falar sobre: *${subjectText}*.\n\n` +
                                     `*Mensagem:* ${message}\n\n` +
                                     `*E-mail:* ${email}\n` +
                                     `*Telefone:* ${phone}`;
                                     
            const encodedMessage = encodeURIComponent(formattedMessage);
            const whatsappUrl = `https://wa.me/5511975309276?text=${encodedMessage}`;
            
            // Redirect to WhatsApp after 2 seconds to complete delivery
            setTimeout(() => {
                window.open(whatsappUrl, '_blank');
            }, 2000);
            
        }, 1500);
    });
}

/**
 * 6. Photo Slideshow — Sobre Section
 * Auto-advances every 4 seconds, pauses on hover, dots are clickable.
 */
function initPhotoSlideshow() {
    const slideshow = document.querySelector('.photo-slideshow');
    if (!slideshow) return;

    const slides = slideshow.querySelectorAll('.slide');
    const dots = slideshow.querySelectorAll('.dot');
    let current = 0;
    let timer = null;

    const goTo = (index) => {
        slides[current].classList.remove('active');
        dots[current].classList.remove('active');
        current = (index + slides.length) % slides.length;
        slides[current].classList.add('active');
        dots[current].classList.add('active');
    };

    const next = () => goTo(current + 1);

    const startTimer = () => {
        timer = setInterval(next, 4000);
    };

    const stopTimer = () => clearInterval(timer);

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            stopTimer();
            goTo(parseInt(dot.dataset.index));
            startTimer();
        });
    });

    slideshow.addEventListener('mouseenter', stopTimer);
    slideshow.addEventListener('mouseleave', startTimer);

    startTimer();
}

/**
 * 7. Back to Top Button
 * Displays an elegant navigation button when scrolling down, clicking scrolls smoothly to top.
 */
function initBackToTop() {
    const backBtn = document.getElementById('back-to-top');
    if (!backBtn) return;
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            backBtn.classList.add('active');
        } else {
            backBtn.classList.remove('active');
        }
    });
    
    backBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

/**
 * 8. Custom Select Dropdown
 * Handles the behavior of the styled select dropdown and connects it to the hidden native select.
 */
function initCustomSelect() {
    const wrapper = document.getElementById('custom-subject-wrapper');
    if (!wrapper) return;
    
    const trigger = wrapper.querySelector('.custom-select-trigger');
    const triggerText = trigger.querySelector('span');
    const optionsContainer = wrapper.querySelector('.custom-options');
    const options = wrapper.querySelectorAll('.custom-option');
    const nativeSelect = wrapper.querySelector('.hidden-select');
    
    if (!trigger || !nativeSelect) return;
    
    // Toggle dropdown
    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        wrapper.classList.toggle('open');
    });
    
    // Select option
    options.forEach(option => {
        option.addEventListener('click', () => {
            const value = option.dataset.value;
            const text = option.textContent;
            
            // Remove selected from others and add to current
            options.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            
            // Update trigger text and style
            triggerText.textContent = text;
            if (value === "") {
                triggerText.style.color = 'var(--text-muted)';
            } else {
                triggerText.style.color = 'var(--text-primary)';
            }
            
            // Update native select
            nativeSelect.value = value;
            nativeSelect.dispatchEvent(new Event('change'));
            
            // Close dropdown
            wrapper.classList.remove('open');
        });
    });
    
    // Sync style when native validation flags empty selection
    nativeSelect.addEventListener('invalid', () => {
        trigger.style.borderColor = '#e84118';
        trigger.style.boxShadow = '0 0 10px rgba(232, 65, 24, 0.15)';
    });
    
    nativeSelect.addEventListener('change', () => {
        if (nativeSelect.value !== "") {
            trigger.style.borderColor = '';
            trigger.style.boxShadow = '';
        }
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!wrapper.contains(e.target)) {
            wrapper.classList.remove('open');
        }
    });
}
