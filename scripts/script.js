const body = document.body;
const hamburger = document.getElementById('hamburger');
const closeMenuButton = document.getElementById('close-menu');
// Close mobile menu when any link containing a hash (#) is clicked
const anchorLinks = document.querySelectorAll('nav a[href*="#"]');
const dateInputs = document.querySelectorAll('.room-search input[type="date"]');

const clearDateInput = (dateInput) => {
    dateInput.value = '';
    dateInput.dispatchEvent(new Event('input', { bubbles: true }));
    dateInput.dispatchEvent(new Event('change', { bubbles: true }));
};

dateInputs.forEach((dateInput) => {
    const label = dateInput.closest('label');

    if (label) {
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

const formatDate = (date) => [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
].join('-');
const today = formatDate(new Date());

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

if (hamburger) {
    hamburger.addEventListener('click', toggleMenu);
    hamburger.addEventListener('mousedown', function(e){
        e.preventDefault();
    });
}

if (closeMenuButton) {
    closeMenuButton.addEventListener('click', closeMenu);
}

function toggleMenu(){
    const isOpen = body.classList.toggle('show');
    if (hamburger) {
        hamburger.setAttribute('aria-expanded', String(isOpen));
        hamburger.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    }
}

function closeMenu(){
    body.classList.remove('show');
    if (hamburger) {
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-label', 'Open navigation');
    }
}

//Close mobile menu when any link containing a hash (#) is clicked
anchorLinks.forEach((link) => {
    link.addEventListener('click', () => {
        if (body.classList.contains('show')) {
            closeMenu();
        }
    });
});

// Escape closes the mobile menu and returns focus to the hamburger
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && body.classList.contains('show')) {
        closeMenu();
        if (hamburger) {
            hamburger.focus();
        }
    }
});