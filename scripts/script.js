/* ==========================================================================
   DOM Elements & Constants
   ========================================================================== */

const body = document.body;
const hamburger = document.getElementById('hamburger');
const closeMenuButton = document.getElementById('close-menu');
const primaryNavigation = document.getElementById('primary-navigation');
const mainContent = document.querySelector('main');
const footer = document.querySelector('footer');
const skipLink = document.querySelector('.screen-reader-text');
const anchorLinks = document.querySelectorAll('nav a[href*="#"]');
const dateInputs = document.querySelectorAll('.room-search input[type="date"]');
const mobileMenuMedia = window.matchMedia('(max-width: 799px)');

/* ==========================================================================
   Helper Functions
   ========================================================================== */

const clearDateInput = (dateInput) => {
    dateInput.value = '';
    dateInput.dispatchEvent(new Event('input', { bubbles: true }));
    dateInput.dispatchEvent(new Event('change', { bubbles: true }));
};

const formatDate = (date) => [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
].join('-');

const today = formatDate(new Date());

/* ==========================================================================
   Mobile Navigation
   ========================================================================== */

function toggleMenu() {
    const isOpen = body.classList.toggle('show');
    if (hamburger) {
        hamburger.setAttribute('aria-expanded', String(isOpen));
        hamburger.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    }

    if (isOpen) {
        openMenu();
    } else {
        closeMenu(true);
    }
}

function openMenu() {
    if (!mobileMenuMedia.matches) return;

    if (primaryNavigation) {
        primaryNavigation.removeAttribute('aria-hidden');
    }

    [mainContent, footer, skipLink].forEach((element) => {
        if (element) element.inert = true;
    });

    requestAnimationFrame(() => {
        const firstLink = primaryNavigation?.querySelector('a');
        if (firstLink) firstLink.focus();
    });
}

function closeMenu(restoreFocus = false) {
    body.classList.remove('show');

    if (hamburger) {
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-label', 'Open navigation');
    }

    [mainContent, footer, skipLink].forEach((element) => {
        if (element) element.inert = false;
    });

    if (primaryNavigation) {
        primaryNavigation.setAttribute(
            'aria-hidden',
            mobileMenuMedia.matches ? 'true' : 'false'
        );
    }

    if (restoreFocus && hamburger && mobileMenuMedia.matches) {
        hamburger.focus();
    }
}

if (hamburger) {
    hamburger.addEventListener('click', toggleMenu);
}

if (closeMenuButton) {
    closeMenuButton.addEventListener('click', () => closeMenu(true));
}

// Close mobile menu when any link containing a hash (#) is clicked
anchorLinks.forEach((link) => {
    link.addEventListener('click', () => {
        if (body.classList.contains('show')) {
            closeMenu(false);
        }
    });
});

// Escape closes the mobile menu and returns focus to the hamburger
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && body.classList.contains('show')) {
        closeMenu(true);
        return;
    }

    if (event.key !== 'Tab' || !body.classList.contains('show')) return;

    const focusableElements = [
        ...(hamburger ? [hamburger] : []),
        ...(primaryNavigation
            ? [...primaryNavigation.querySelectorAll('a[href], button:not([disabled])')]
                .filter((element) => element.offsetParent !== null)
            : [])
    ];

    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (!focusableElements.includes(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? lastElement : firstElement).focus();
    } else if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
    }
});

mobileMenuMedia.addEventListener('change', (event) => {
    if (!event.matches && body.classList.contains('show')) {
        closeMenu(false);
    }
});

if (primaryNavigation) {
    primaryNavigation.setAttribute(
        'aria-hidden',
        mobileMenuMedia.matches ? 'true' : 'false'
    );
}

/* ==========================================================================
   Room Search & Date Inputs
   ========================================================================== */

dateInputs.forEach((dateInput) => {
    const label = dateInput.closest('label');

    if (label) {
        dateInput.addEventListener('keydown', (event) => {
            if (
                event.key === 'Enter' ||
                event.key === ' ' ||
                (event.key === 'ArrowDown' && event.altKey)
            ) {
                event.preventDefault();

                if (typeof dateInput.showPicker === 'function') {
                    dateInput.showPicker();
                } else {
                    dateInput.click();
                }

                return;
            }

            if (event.key !== 'Tab') return;

            const focusableElements = [
                ...document.querySelectorAll(
                    'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
                )
            ].filter((element) =>
                element.tabIndex >= 0 &&
                element.getClientRects().length > 0 &&
                !element.closest('[inert]')
            );

            const currentIndex = focusableElements.indexOf(dateInput);
            const nextElement = focusableElements[
                currentIndex + (event.shiftKey ? -1 : 1)
            ];

            if (nextElement) {
                event.preventDefault();
                nextElement.focus();
            }
        });

        const updateDateState = () => {
            label.classList.toggle('has-date', Boolean(dateInput.value));
        };

        label.addEventListener('click', (event) => {
            if (typeof dateInput.showPicker === 'function') {
                event.preventDefault();
                dateInput.showPicker();
            } else if (event.target !== dateInput) {
                event.preventDefault();
                dateInput.focus();
                dateInput.click();
            }
        });

        updateDateState();
        dateInput.addEventListener('input', updateDateState);
        dateInput.addEventListener('change', updateDateState);
    }
});

document.querySelectorAll('.room-search').forEach((roomSearch) => {
    const checkIn = roomSearch.querySelector('input[name="check-in"]');
    const checkOut = roomSearch.querySelector('input[name="check-out"]');

    if (!checkIn || !checkOut) {
        return;
    }

    checkIn.min = today;

    if (checkIn.value && checkIn.value < today) {
        clearDateInput(checkIn);
    }

    const updateCheckOutMinimum = () => {
        let minimumCheckOut = today;

        if (checkIn.value && checkIn.value >= today) {
            const nextDay = new Date(`${checkIn.value}T00:00:00`);
            nextDay.setDate(nextDay.getDate() + 1);
            minimumCheckOut = formatDate(nextDay);
        }

        checkOut.min = minimumCheckOut;

        if (checkOut.value && checkOut.value < minimumCheckOut) {
            clearDateInput(checkOut);
        }
    };

    updateCheckOutMinimum();
    checkIn.addEventListener('change', updateCheckOutMinimum);
    checkOut.addEventListener('change', () => {
        if (checkOut.value && checkOut.value < checkOut.min) {
            clearDateInput(checkOut);
        }
    });
});

/* ==========================================================================
   Room Showcase Slider
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 4 views of the Superior Twin suite (swap in any existing photos from your images/ folder)
    const roomSlides = [
        {
            mainDesktop: "images/superior-bedroom-wood-wall.webp",
            mainMobile: "images/superior-bedroom-wood-wall.webp",
            mainAlt: "Bedroom with a wooden feature wall, bed, and lounge chair",
            thumb: "images/apartment-kitchen-dining-vase.webp",
            thumbAlt: "Dining area and decorative vase detail"
        },
        {
            mainDesktop: "images/luxury-suite-marble-bathroom-tub.webp",
            mainMobile: "images/luxury-suite-marble-bathroom-tub.webp",
            mainAlt: "Superior Twin bathroom",
            thumb: "images/luxury-suite-modern-kitchen.webp",
            thumbAlt: "Superior Twin bedroom kitchen"
        },
        {
            mainDesktop: "images/poojan-thanekar-XWRW66qiRp8-unsplash.webp",
            mainMobile: "images/poojan-thanekar-XWRW66qiRp8-unsplash.webp",
            mainAlt: "Superior Twin couch",
            thumb: "images/suite-living-room-leather-armchair.webp",
            thumbAlt: "Superior Twin living room area"
        },
        {
            mainDesktop: "images/luxury-suite-modern-kitchen.webp",
            mainMobile: "images/apartment-kitchen-dining-glass-door.webp",
            mainAlt: "Suite kitchen and dining area",
            thumb: "images/superior-bedroom-wood-wall.webp",
            thumbAlt: "Superior Twin bedroom"
        }
    ];

    let currentIndex = 0;
    let isTransitioning = false;

    const showcase = document.querySelector('.room-showcase');
    if (!showcase) return;

    const thumbImg = showcase.querySelector('.room-thumb-desktop img');
    const mainSource = showcase.querySelector('.room-main-col picture source');
    const mainImg = showcase.querySelector('.room-main-img');
    const pagination = showcase.querySelector('.room-pagination');
    const slideStatus = showcase.querySelector('#room-slide-status');
    const nextButtons = showcase.querySelectorAll('.room-next-btn');

    const fadeTargets = [thumbImg, mainImg].filter(Boolean);
    const padZero = (num) => String(num).padStart(2, '0');

    const preloadSlideImages = (slides) => {
        const uniqueUrls = new Set();
        const desktopMedia = mainSource?.getAttribute('media');
        const isDesktop = desktopMedia ? window.matchMedia(desktopMedia).matches : false;

        slides.forEach((slide) => {
            if (isDesktop) {
                if (slide.mainDesktop) uniqueUrls.add(slide.mainDesktop);
                if (slide.thumb) uniqueUrls.add(slide.thumb);
            } else {
                if (slide.mainMobile) uniqueUrls.add(slide.mainMobile);
            }
        });

        uniqueUrls.forEach((url) => {
            const img = new Image();
            img.src = url;
        });
    };

    const swapSlideContent = (index) => {
        const slide = roomSlides[index];

        // Update Column 1 desktop thumbnail
        if (thumbImg) {
            thumbImg.src = slide.thumb;
            thumbImg.alt = slide.thumbAlt;
        }

        // Update Column 3 <picture> source (desktop) and <img> (mobile)
        if (mainSource) mainSource.srcset = slide.mainDesktop;
        if (mainImg) {
            mainImg.src = slide.mainMobile;
            mainImg.alt = slide.mainAlt;
        }

        // Update 01 / 04 counter
        if (pagination) {
            pagination.innerHTML = `<strong>${padZero(index + 1)}</strong> / ${padZero(roomSlides.length)}`;
        }

        if (slideStatus) {
            slideStatus.textContent =
                `Slide ${index + 1} of ${roomSlides.length}: ${slide.mainAlt}`;
        }

        fadeTargets.forEach((el) => el.classList.remove('is-fading'));
        isTransitioning = false;
    };

    const updateSlide = (index) => {
        isTransitioning = true;
        fadeTargets.forEach((el) => el.classList.add('is-fading'));

        // Use mainImg (or fallback to thumbImg) to detect when the CSS fade-out finishes
        const transitionTarget = mainImg || thumbImg;

        // Immediately swap if no target exists or user prefers reduced motion
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!transitionTarget || prefersReducedMotion) {
            swapSlideContent(index);
            return;
        }

        let hasSwapped = false;

        const finishTransition = () => {
            if (hasSwapped) return;
            hasSwapped = true;

            clearTimeout(fallbackTimeout);
            transitionTarget.removeEventListener('transitionend', handleFadeOutEnd);
            swapSlideContent(index);
        };

        const handleFadeOutEnd = (event) => {
            if (event.target !== transitionTarget || event.propertyName !== 'opacity') return;
            finishTransition();
        };

        // Safety fallback: runs if transitionend fails to fire (e.g., CSS transition disabled or tab hidden)
        const fallbackTimeout = setTimeout(finishTransition, 300);

        transitionTarget.addEventListener('transitionend', handleFadeOutEnd);
    };

    preloadSlideImages(roomSlides);

    nextButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            if (isTransitioning) return;

            currentIndex = (currentIndex + 1) % roomSlides.length;
            updateSlide(currentIndex);
        });
    });
});
