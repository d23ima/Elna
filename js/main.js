// Main JavaScript for COTM Website
function initializeGallery() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;

    const buttons = [...document.querySelectorAll('.filter-btn[data-filter]')];
    const items = [...grid.querySelectorAll('.gallery-item')];
    const imageItems = items.filter((item) => item.querySelector('img'));
    const filterValues = new Set(buttons.map((button) => button.dataset.filter));
    const hideTimers = new Map();
    let activeFilter = 'all';
    let emptyState = grid.querySelector('.gallery-empty');
    if (!emptyState) {
        emptyState = document.createElement('div');
        emptyState.className = 'gallery-empty';
        emptyState.hidden = true;
        emptyState.innerHTML = '<div><p>No photos in this category yet.</p><p>Request the current catalog to check available stock and recent deliveries.</p><a class="btn btn-accent" href="/contact.html">Request the catalog — reply in 24 h</a></div>';
        grid.append(emptyState);
    }
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Gallery image viewer');
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.innerHTML = '<button type="button" class="lightbox-close" aria-label="Close image viewer">×</button><button type="button" class="lightbox-prev" aria-label="Previous image">‹</button><img class="lightbox-image" alt=""><button type="button" class="lightbox-next" aria-label="Next image">›</button><p class="lightbox-caption"></p>';
    document.body.append(lightbox);

    const closeButton = lightbox.querySelector('.lightbox-close');
    const previousButton = lightbox.querySelector('.lightbox-prev');
    const nextButton = lightbox.querySelector('.lightbox-next');
    const image = lightbox.querySelector('.lightbox-image');
    const caption = lightbox.querySelector('.lightbox-caption');
    let currentIndex = 0;
    let triggerImage = null;
    let previousOverflow = '';
    let touchX = null;

    function showImage(index) {
        currentIndex = (index + imageItems.length) % imageItems.length;
        const item = imageItems[currentIndex];
        const source = item.querySelector('img');
        const title = item.querySelector('.gallery-overlay h5')?.textContent.trim() || source.alt;
        const description = item.querySelector('.gallery-overlay p')?.textContent.trim();
        image.width = source.naturalWidth || Number(source.getAttribute('width'));
        image.height = source.naturalHeight || Number(source.getAttribute('height'));
        image.loading = 'eager';
        image.decoding = 'async';
        image.src = source.currentSrc || source.src;
        image.alt = source.alt;
        caption.textContent = description ? `${title} — ${description}` : title;
        [-1, 1].forEach((offset) => {
            const adjacent = imageItems[(currentIndex + offset + imageItems.length) % imageItems.length]?.querySelector('img');
            if (adjacent) new Image().src = adjacent.currentSrc || adjacent.src;
        });
    }

    function openLightbox(index, trigger) {
        triggerImage = trigger;
        showImage(index);
        previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        closeButton.focus();
    }

    function closeLightbox() {
        if (!lightbox.classList.contains('open')) return;
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = previousOverflow;
        if (triggerImage) triggerImage.focus({ preventScroll: true });
        triggerImage = null;
    }

    function applyFilter(value, options = {}) {
        const filter = filterValues.has(value) ? value : 'all';
        const changed = filter !== activeFilter;
        activeFilter = filter;
        buttons.forEach((button) => {
            const selected = button.dataset.filter === filter;
            button.classList.toggle('active', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
        items.forEach((item) => {
            const visible = filter === 'all' || item.dataset.category === filter;
            window.clearTimeout(hideTimers.get(item));
            hideTimers.delete(item);
            if (visible) {
                item.hidden = false;
                item.classList.remove('is-filtering-out');
                if (!options.immediate) {
                    item.classList.add('is-filtering-in');
                    window.requestAnimationFrame(() => item.classList.remove('is-filtering-in'));
                } else item.classList.remove('is-filtering-in');
            } else if (options.immediate) {
                item.hidden = true;
                item.classList.remove('is-filtering-out', 'is-filtering-in');
            } else {
                item.classList.remove('is-filtering-in');
                item.classList.add('is-filtering-out');
                hideTimers.set(item, window.setTimeout(() => {
                    if (filter !== 'all' && item.dataset.category !== activeFilter) item.hidden = true;
                    item.classList.remove('is-filtering-out');
                    hideTimers.delete(item);
                }, 150));
            }
        });
        const visibleItems = items.filter((item) => !item.hidden);
        emptyState.hidden = visibleItems.length > 0;
        if (options.updateHash && window.location.hash !== `#${filter}`) {
            window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${filter}`);
        }
        if (options.track && changed && typeof window.gtag === 'function') {
            window.gtag('event', 'page_view', {
                page_path: `${window.location.pathname}${window.location.search}#${filter}`,
                page_location: window.location.href,
                page_title: document.title
            });
        }
    }

    buttons.forEach((button) => button.addEventListener('click', () =>
        applyFilter(button.dataset.filter, { updateHash: true, track: true })));
    window.addEventListener('hashchange', () => applyFilter(window.location.hash.slice(1), { track: true }));
    applyFilter(window.location.hash.slice(1) || 'all', { immediate: true });

    imageItems.forEach((item, index) => {
        const galleryImage = item.querySelector('img');
        galleryImage.addEventListener('click', () => openLightbox(index, galleryImage));
        galleryImage.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openLightbox(index, galleryImage);
            }
        });
    });
    closeButton.addEventListener('click', closeLightbox);
    previousButton.addEventListener('click', () => showImage(currentIndex - 1));
    nextButton.addEventListener('click', () => showImage(currentIndex + 1));
    lightbox.addEventListener('click', (event) => {
        if (event.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener('touchstart', (event) => { touchX = event.changedTouches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', (event) => {
        if (touchX === null) return;
        const distance = event.changedTouches[0].clientX - touchX;
        touchX = null;
        if (Math.abs(distance) >= 50) showImage(currentIndex + (distance < 0 ? 1 : -1));
    }, { passive: true });
    document.addEventListener('keydown', (event) => {
        if (!lightbox.classList.contains('open')) return;
        if (event.key === 'Escape') {
            closeLightbox();
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            showImage(currentIndex - 1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            showImage(currentIndex + 1);
        } else if (event.key === 'Tab') {
            const focusable = [closeButton, previousButton, nextButton];
            const boundary = event.shiftKey ? focusable[0] : focusable[focusable.length - 1];
            if (document.activeElement === boundary || !lightbox.contains(document.activeElement)) {
                event.preventDefault();
                focusable[event.shiftKey ? focusable.length - 1 : 0].focus();
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', function() {
    
    // Navbar scroll effect
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 50);
    });

    initializeScrollReveal();
    initializeStatCounters();
    initializeMobileNavigation();
    initializeBuyingGuides();
    initializeFooterSupplyLinks();
    
    // Initialize carousel
    const productSlider = document.getElementById('productSlider');
    if (productSlider) {
        const carousel = new bootstrap.Carousel(productSlider, {
            interval: 5000,
            wrap: true
        });
    }

    initializeGallery();
    
    // Form validation for custom orders (500 words limit)
    const textareas = document.querySelectorAll('textarea[maxlength]');
    textareas.forEach(textarea => {
        textarea.addEventListener('input', function() {
            const maxLength = parseInt(this.getAttribute('maxlength')) || 500;
            const currentLength = this.value.length;
            
            // Create or update counter
            let counter = this.nextElementSibling;
            if (!counter || !counter.classList.contains('char-counter')) {
                counter = document.createElement('div');
                counter.className = 'char-counter small text-muted mt-1';
                this.parentNode.appendChild(counter);
            }
            
            counter.textContent = `${currentLength}/${maxLength} characters`;
            
            if (currentLength > maxLength) {
                this.value = this.value.substring(0, maxLength);
                counter.textContent = `${maxLength}/${maxLength} characters (limit reached)`;
                counter.classList.add('text-danger');
            } else {
                counter.classList.remove('text-danger');
            }
        });
    });
    
    // Form submission handling
    const forms = document.querySelectorAll(
        'form[action*="formspree"]:not(#contactForm):not(#steelQuoteForm):not(#distributorForm)'
    );
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Basic validation
            const requiredFields = this.querySelectorAll('[required]');
            let isValid = true;
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    field.classList.add('is-invalid');
                    isValid = false;
                } else {
                    field.classList.remove('is-invalid');
                }
            });
            
            if (!isValid) {
                showToast('Please fill all required fields', 'error');
                return;
            }
            
            // Get form data
            const formData = new FormData(this);
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            // Show loading state
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            submitBtn.disabled = true;
            
            // Submit to Formspree
            fetch(this.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(response => {
                if (response.ok) {
                    showToast('Thank you! We will contact you within 24 hours.', 'success');
                    this.reset();
                    
                    // Reset character counters
                    const counters = this.querySelectorAll('.char-counter');
                    counters.forEach(counter => counter.remove());
                } else {
                    throw new Error('Form submission failed');
                }
            })
            .catch(error => {
                showToast('Error submitting form. Please try again.', 'error');
            })
            .finally(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            });
        });
    });
    
    // Toast notification function
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast-message toast-${type}`;
        toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
        toast.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="toast-close" aria-label="Close notification">&times;</button>
        `;
        
        document.body.appendChild(toast);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 5000);
        
        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.remove();
        });
    }
    
    // Telegram integration
    window.openTelegram = function() {
        // TODO(COTM): supply real value and replace placeholder
        window.open('https://t.me/[COTM_TELEGRAM]', '_blank');
    };
    
    // WhatsApp integration
    window.openWhatsApp = function(message = 'Hello, I would like to inquire about construction materials from COTM.') {
        const phone = '251911232673';
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
    };
});

function initializeFooterSupplyLinks() {
    document.querySelectorAll('body > footer, footer.bg-dark').forEach((footer) => {
        if (footer.querySelector('.footer-supply-line')) return;
        const container = footer.querySelector('.container');
        if (!container) return;
        const line = document.createElement('p');
        line.className = 'footer-supply-line mt-4 mb-0';
        line.innerHTML = '<strong>COTM supplies:</strong> <a href="/products/steel.html#rebar-guide">Rebar</a> · <a href="/products/steel.html#rhs-guide">RHS</a> · <a href="/products/steel.html#i-beam-guide">I-Beams</a> · <a href="/products/steel.html#t-beam-guide">T-Beams</a> · <a href="/products/steel.html#sections-guide">Steel sections</a> · <a href="/products/steel.html#sheets-guide">Metal sheets</a>';
        container.append(line);
    });
}

function initializeBuyingGuides() {
    const guides = document.querySelectorAll('details.buying-guide');
    if (!guides.length) return;

    const mobile = window.matchMedia('(max-width: 767.98px)');
    const syncGuides = () => guides.forEach((guide) => { guide.open = !mobile.matches; });
    syncGuides();
    mobile.addEventListener('change', syncGuides);
}

function initializeScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');
    if (!revealElements.length) return;

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        revealElements.forEach((element) => element.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                currentObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealElements.forEach((element) => observer.observe(element));
}

function initializeStatCounters() {
    const counters = document.querySelectorAll('.proof-num[data-target], .stat-num[data-target]');
    if (!counters.length) return;

    function animateCounter(counter) {
        try {
            const target = Number(counter.dataset.target);
            if (!Number.isFinite(target)) return;
            const finalText = counter.textContent.trim();
            const start = performance.now();
            const duration = 1200;

            function update(now) {
                const progress = Math.min((now - start) / duration, 1);
                counter.textContent = Math.floor(target * progress).toLocaleString('en');
                if (progress < 1) {
                    window.requestAnimationFrame(update);
                } else {
                    counter.textContent = finalText || target.toLocaleString('en');
                }
            }

            window.requestAnimationFrame(update);
        } catch (error) {
            counter.textContent = counter.dataset.target;
        }
    }

    if (!('IntersectionObserver' in window)) {
        counters.forEach(animateCounter);
        return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                currentObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    counters.forEach((counter) => observer.observe(counter));
}

function initializeMobileNavigation() {
    const navbarCollapse = document.querySelector('.navbar-collapse');
    const navbarToggler = document.querySelector('.navbar-toggler');
    if (!navbarCollapse || !navbarToggler) return;

    function setOpen(isOpen) {
        navbarCollapse.classList.toggle('show', isOpen);
        document.body.classList.toggle('navbar-open', isOpen);
        navbarToggler.setAttribute('aria-expanded', String(isOpen));
    }

    navbarToggler.addEventListener('click', () => {
        setOpen(!navbarCollapse.classList.contains('show'));
        if (navbarCollapse.classList.contains('show')) {
            navbarCollapse.querySelector('.nav-link, .lang-btn')?.focus({ preventScroll: true });
        }
    });

    document.addEventListener('click', (event) => {
        if (!document.body.classList.contains('navbar-open')) return;
        if (navbarCollapse.contains(event.target) || navbarToggler.contains(event.target)) return;
        setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
        if (!document.body.classList.contains('navbar-open')) return;
        if (event.key === 'Escape') {
            setOpen(false);
            navbarToggler.focus();
            return;
        }
        if (event.key === 'Tab') {
            const focusable = [...navbarCollapse.querySelectorAll('a[href], button:not([disabled])')]
                .filter((element) => element.offsetParent !== null);
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    navbarCollapse.querySelectorAll('.nav-link:not(.dropdown-toggle), .dropdown-item').forEach((link) => {
        link.addEventListener('click', () => {
            if (window.matchMedia('(max-width: 991.98px)').matches) setOpen(false);
        });
    });

    window.addEventListener('resize', () => {
        if (!window.matchMedia('(max-width: 991.98px)').matches) setOpen(false);
    });
}
