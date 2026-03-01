// ========== DOM ELEMENTS ==========
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const navLinks = document.querySelectorAll('.nav-link');
const mobileLinks = document.querySelectorAll('.mobile-link');
const contactForm = document.getElementById('contactForm');
const sections = document.querySelectorAll('.section');

// ========== APP LINKS (Replace with your Vercel URLs) ==========
const appLinks = {
    'flappy-bird': '#',      // https://your-flappy-bird.vercel.app
    'tic-tac-toe': '#',      // https://your-tic-tac-toe.vercel.app
    'snake': '#',            // https://your-snake-game.vercel.app
    'calculator': '#',       // https://your-calculator.vercel.app
    'bmi-calculator': '#',   // https://your-bmi-calculator.vercel.app
    'todo-list': '#'         // https://your-todo-list.vercel.app
};

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    setupNavigation();
    setupAppCards();
    setupContactForm();
    updateActiveNavOnScroll();
});

// ========== PARTICLES ==========
function createParticles() {
    const container = document.getElementById('particles');
    const colors = ['#ff0040', '#00ffff', '#00ff88', '#ffff00', '#ff00ff'];
    
    for (let i = 0; i < 25; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.width = (2 + Math.random() * 4) + 'px';
        particle.style.height = particle.style.width;
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.animationDelay = Math.random() * 20 + 's';
        particle.style.animationDuration = (15 + Math.random() * 15) + 's';
        container.appendChild(particle);
    }
}

// ========== NAVIGATION ==========
function setupNavigation() {
    // Mobile menu toggle
    menuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
        
        // Animate hamburger icon
        const icon = document.getElementById('menuIcon');
        if (mobileMenu.classList.contains('hidden')) {
            icon.setAttribute('d', 'M4 6h16M4 12h16M4 18h16');
        } else {
            icon.setAttribute('d', 'M6 18L18 6M6 6l12 12');
        }
    });
    
    // Close mobile menu on link click
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
            document.getElementById('menuIcon').setAttribute('d', 'M4 6h16M4 12h16M4 18h16');
        });
    });
    
    // Smooth scroll for nav links
    [...navLinks, ...mobileLinks].forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 70;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ========== SCROLL SPY ==========
function updateActiveNavOnScroll() {
    window.addEventListener('scroll', () => {
        let current = '';
        const scrollPos = window.scrollY + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.dataset.section === current) {
                link.classList.add('active');
            }
        });
    });
}

// ========== APP CARDS ==========
function setupAppCards() {
    const appCards = document.querySelectorAll('[data-app]');
    
    appCards.forEach(card => {
        card.addEventListener('click', (e) => {
            e.preventDefault();
            const appName = card.dataset.app;
            const appUrl = appLinks[appName];
            
            if (appUrl && appUrl !== '#') {
                // Open app in new tab
                window.open(appUrl, '_blank');
            } else {
                // Show coming soon message
                showNotification(`${formatAppName(appName)} is coming soon!`);
            }
        });
    });
}

function formatAppName(name) {
    return name.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

// ========== NOTIFICATIONS ==========
function showNotification(message) {
    // Remove existing notification
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <span>🎮 ${message}</span>
    `;
    
    // Style notification
    Object.assign(notification.style, {
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(255, 0, 64, 0.9)',
        color: 'white',
        padding: '1rem 2rem',
        borderRadius: '50px',
        fontWeight: 'bold',
        zIndex: '9999',
        boxShadow: '0 0 20px rgba(255, 0, 64, 0.5)',
        animation: 'slideUp 0.3s ease'
    });
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideDown 0.3s ease forwards';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ========== CONTACT FORM ==========
function setupContactForm() {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const btnText = document.getElementById('btnText');
        const btnLoader = document.getElementById('btnLoader');
        const successMessage = document.getElementById('successMessage');
        
        // Show loading state
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');
        
        // Simulate form submission
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Reset button
        btnText.classList.remove('hidden');
        btnLoader.classList.add('hidden');
        
        // Show success message
        contactForm.classList.add('hidden');
        successMessage.classList.remove('hidden');
        
        // Reset form
        contactForm.reset();
        
        // Hide success message after 5 seconds and show form again
        setTimeout(() => {
            successMessage.classList.add('hidden');
            contactForm.classList.remove('hidden');
        }, 5000);
    });
}

// ========== CSS ANIMATIONS (Injected) ==========
const style = document.createElement('style');
style.textContent = `
    @keyframes slideUp {
        from { opacity: 0; transform: translateX(-50%) translateY(20px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
    }
    
    @keyframes slideDown {
        from { opacity: 1; transform: translateX(-50%) translateY(0); }
        to { opacity: 0; transform: translateX(-50%) translateY(20px); }
    }
`;
document.head.appendChild(style);

// ========== KEYBOARD NAVIGATION ==========
document.addEventListener('keydown', (e) => {
    // ESC to close mobile menu
    if (e.key === 'Escape' && !mobileMenu.classList.contains('hidden')) {
        mobileMenu.classList.add('hidden');
        document.getElementById('menuIcon').setAttribute('d', 'M4 6h16M4 12h16M4 18h16');
    }
});

// ========== INTERSECTION OBSERVER FOR ANIMATIONS ==========
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all cards for animation
document.querySelectorAll('.game-card, .tool-card, .game-card-large, .tool-card-large').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(card);
});

console.log('🎮 Zain Gaming Zone loaded successfully!');
