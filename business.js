// Check user login status on page load
window.addEventListener('load', () => {
    const userData = JSON.parse(localStorage.getItem('user_logged_in'));
    const loginBtn = document.getElementById('loginBtn');
    
    if (userData && loginBtn) {
        // User sudah login, ubah button menjadi dashboard
        loginBtn.href = 'dashboard.html';
        loginBtn.innerHTML = '<i class="fas fa-tachometer-alt"></i> Dashboard';
        loginBtn.style.background = '#28a745';
        loginBtn.style.color = 'white';
    }
});

// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
        
        // Animate hamburger
        hamburger.querySelectorAll('span').forEach((span, index) => {
            if (navMenu.style.display === 'flex') {
                if (index === 0) span.style.transform = 'rotate(45deg) translate(10px, 10px)';
                if (index === 1) span.style.opacity = '0';
                if (index === 2) span.style.transform = 'rotate(-45deg) translate(7px, -7px)';
            } else {
                span.style.transform = 'none';
                span.style.opacity = '1';
            }
        });
    });

    // Close menu when link is clicked
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.style.display = 'none';
            hamburger.querySelectorAll('span').forEach(span => {
                span.style.transform = 'none';
                span.style.opacity = '1';
            });
        });
    });
}

// Function untuk memilih paket dan redirect ke WhatsApp
function selectPackage(packageName) {
    const userData = JSON.parse(localStorage.getItem('user_logged_in'));
    
    // Check apakah user sudah login
    if (!userData) {
        const loginConfirm = confirm('Anda harus login terlebih dahulu untuk membeli paket. Silakan login sekarang?');
        if (loginConfirm) {
            window.location.href = 'login.html';
        }
        return;
    }
    
    // Extract harga dari packageName
    const priceMatch = packageName.match(/Rp(\d+)/);
    const price = priceMatch ? priceMatch[1] : '0';
    
    // Tanyakan konfirmasi pembayaran
    const confirmBuy = confirm(`Paket: ${packageName}\n\nAnda akan dialihkan ke halaman pembayaran GoPay. Lanjutkan?`);
    if (!confirmBuy) return;
    
    // Simpan order sementara
    const orders = JSON.parse(localStorage.getItem('user_orders')) || [];
    const newOrder = {
        id: Date.now(),
        userId: userData.id,
        packageName: packageName,
        price: price,
        status: 'pending_payment',
        createdAt: new Date().toLocaleString('id-ID')
    };
    orders.push(newOrder);
    localStorage.setItem('user_orders', JSON.stringify(orders));
    
    // Redirect ke halaman pembayaran
    window.location.href = `payment.html?orderId=${newOrder.id}`;
}

// Smooth Scroll for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href !== '#' && document.querySelector(href)) {
            e.preventDefault();
            document.querySelector(href).scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Contact Form Handling
const contactForm = document.querySelector('.kontak-form');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const nama = document.querySelector('input[placeholder="Nama Anda"]')?.value;
        const email = document.querySelector('input[placeholder="Email"]')?.value;
        const subject = document.querySelector('input[placeholder="Subjek"]')?.value;
        const message = document.querySelector('textarea[placeholder="Pesan"]')?.value;

        if (!nama || !email || !subject || !message) {
            alert('Mohon isi semua field!');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Format email tidak valid!');
            return;
        }

        // Send via WhatsApp
        const phoneNumber = '082165101545';
        const waMessage = encodeURIComponent(`*Kontak dari Website VPS Ubuntu*\n\nNama: ${nama}\nEmail: ${email}\nSubjek: ${subject}\nPesan: ${message}`);
        const waUrl = `https://wa.me/${phoneNumber}?text=${waMessage}`;
        window.open(waUrl, '_blank');

        // Show success message
        const btn = this.querySelector('.btn-primary');
        const originalText = btn.textContent;
        btn.textContent = '✓ Pesan Terkirim!';
        btn.style.background = '#28a745';

        // Reset form
        this.reset();

        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = 'linear-gradient(135deg, #0066cc, #004999)';
        }, 3000);
    });
}

// Pricing Card Hover Effects
document.querySelectorAll('.pricing-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.boxShadow = '0 20px 40px rgba(0, 102, 204, 0.2)';
    });
    
    card.addEventListener('mouseleave', function() {
        if (!this.classList.contains('featured')) {
            this.style.boxShadow = '';
        }
    });
});

// Scroll Animation for Elements
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Apply animation to cards
document.querySelectorAll('.service-card, .pricing-card, .fitur-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
});

// Package Selection Handler
document.querySelectorAll('.pricing-card .btn-primary').forEach(btn => {
    btn.addEventListener('click', function() {
        const packageName = this.closest('.pricing-card').querySelector('h3').textContent;
        const email = document.querySelector('input[placeholder="Email"]');
        if (email) {
            email.focus();
            email.scrollIntoView({ behavior: 'smooth' });
            const subjectInput = document.querySelector('input[placeholder="Subjek"]');
            if (subjectInput) {
                subjectInput.value = `Pembelian Paket: ${packageName}`;
            }
        }
    });
});

// Stats Counter Animation
function animateCounter(element, target, duration = 2000) {
    let current = 0;
    const increment = target / (duration / 16);
    
    const counter = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target.toLocaleString('id-ID');
            clearInterval(counter);
        } else {
            element.textContent = Math.floor(current).toLocaleString('id-ID');
        }
    }, 16);
}

// Start counter animation when stats are visible
const statElements = document.querySelectorAll('.stat-item h4');
const counterObserver = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.dataset.animated) {
            entry.target.dataset.animated = 'true';
            const text = entry.target.textContent;
            const number = parseInt(text.replace(/\D/g, ''));
            if (!isNaN(number)) {
                animateCounter(entry.target, number);
            }
        }
    });
}, { threshold: 0.5 });

statElements.forEach(el => counterObserver.observe(el));

// Button ripple effect
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        const rect = this.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const ripple = document.createElement('span');
        ripple.style.position = 'absolute';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.style.width = '1px';
        ripple.style.height = '1px';
        ripple.style.background = 'rgba(255, 255, 255, 0.8)';
        ripple.style.borderRadius = '50%';
        ripple.style.transform = 'scale(1)';
        ripple.style.animation = 'ripple 0.6s ease-out';
        ripple.style.pointerEvents = 'none';
        
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    });
});

// Add ripple animation
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Navbar scroll effect
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.style.boxShadow = '0 5px 20px rgba(0,0,0,0.1)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
    }
});

// Tab navigation for responsive menu
document.addEventListener('DOMContentLoaded', function() {
    // Store inquiries count in navbar or sidebar if needed
    const inquiries = JSON.parse(localStorage.getItem('business_inquiries')) || [];
    console.log(`Total inquiries: ${inquiries.length}`);
});

// Active link highlighting
function highlightActiveLink() {
    const links = document.querySelectorAll('.nav-menu a');
    const sections = document.querySelectorAll('section, .hero');
    
    window.addEventListener('scroll', () => {
        let currentPos = window.scrollY + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (currentPos >= sectionTop && currentPos < sectionTop + sectionHeight) {
                links.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href').substring(1) === section.id) {
                        link.classList.add('active');
                        link.style.color = '#0066cc';
                    } else {
                        link.style.color = '#333';
                    }
                });
            }
        });
    });
}

highlightActiveLink();
