/* ============================================
   Wedding Invitation - Wira & Nurul
   Main Application Script
   ============================================ */

// ============================================
// CONFIGURATION
// ============================================

// Supabase Configuration
const SUPABASE_URL = 'https://wjhpttjvcdgalgqsmpug.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndqaHB0dGp2Y2RnYWxncXNtcHVnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk4NzY0OTgsImV4cCI6MjA4NTQ1MjQ5OH0.nTc6PV33iajFxJZTau9zwEt3gMJzFtXOU-C66RD1AHs';

// Wedding Date Configuration
const WEDDING_DATE = new Date('2026-02-04T10:00:00').getTime();

// ============================================
// STATE
// ============================================

let isPlaying = false;
let supabaseClient = null;

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function () {
    // Initialize Supabase client
    try {
        supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log('Supabase connected successfully');
    } catch (err) {
        console.error('Supabase connection error:', err);
    }

    // Disable scroll until cover is opened
    document.body.style.overflow = 'hidden';

    // Initialize scroll animations
    initScrollAnimations();

    // Start countdown
    updateCountdown();
    setInterval(updateCountdown, 1000);

    // Setup Gallery Lightbox
    setupGalleryLightbox();
});

// ============================================
// INVITATION & MUSIC FUNCTIONS
// ============================================

function openInvitation() {
    const cover = document.getElementById('cover');
    const musicControl = document.getElementById('musicControl');

    cover.classList.add('open');
    musicControl.style.display = 'flex';
    playMusic();
    document.body.style.overflow = 'auto';
}

function playMusic() {
    const bgMusic = document.getElementById('bgMusic');
    const musicControl = document.getElementById('musicControl');
    const musicIcon = document.getElementById('musicIcon');

    bgMusic.play();
    isPlaying = true;
    musicControl.classList.add('music-anim');
    musicIcon.classList.remove('fa-play');
    musicIcon.classList.add('fa-music');
}

function toggleMusic() {
    const bgMusic = document.getElementById('bgMusic');
    const musicControl = document.getElementById('musicControl');
    const musicIcon = document.getElementById('musicIcon');

    if (isPlaying) {
        bgMusic.pause();
        musicControl.classList.remove('music-anim');
        musicIcon.classList.remove('fa-music');
        musicIcon.classList.add('fa-play');
    } else {
        bgMusic.play();
        musicControl.classList.add('music-anim');
        musicIcon.classList.remove('fa-play');
        musicIcon.classList.add('fa-music');
    }
    isPlaying = !isPlaying;
}

// ============================================
// COUNTDOWN TIMER
// ============================================

function updateCountdown() {
    const now = new Date().getTime();
    const distance = WEDDING_DATE - now;

    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    if (!daysEl) return; // Elements not ready yet

    if (distance < 0) {
        document.getElementById('countdown').innerHTML = '<h3>Acara Telah Dimulai!</h3>';
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.innerText = days < 10 ? '0' + days : days;
    hoursEl.innerText = hours < 10 ? '0' + hours : hours;
    minutesEl.innerText = minutes < 10 ? '0' + minutes : minutes;
    secondsEl.innerText = seconds < 10 ? '0' + seconds : seconds;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
        .then(() => alert('Nomor rekening berhasil disalin!'))
        .catch(err => console.error('Gagal menyalin:', err));
}

// ============================================
// RSVP SYSTEM (Supabase Database)
// ============================================

async function submitRSVP(e) {
    e.preventDefault();

    const name = document.getElementById('guestName').value.trim();
    const status = document.getElementById('attendance').value;
    const message = document.getElementById('message').value.trim();

    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Mengirim...';

    try {
        if (!supabaseClient) throw new Error('Database not connected');

        const { error } = await supabaseClient
            .from('rsvp_wishes')
            .insert([{ name, status, message }]);

        if (error) throw error;

        document.getElementById('rsvpForm').reset();
        showToast();
    } catch (err) {
        console.error('Error submitting RSVP:', err);
        alert('Gagal mengirim. Silakan coba lagi.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

// Toast notification functions
function showToast() {
    document.getElementById('toastOverlay').classList.add('show');
    document.getElementById('toastNotification').classList.add('show');
}

function closeToast() {
    document.getElementById('toastOverlay').classList.remove('show');
    document.getElementById('toastNotification').classList.remove('show');
}

async function renderWishes() {
    const list = document.getElementById('wishesList');
    if (!list) return;

    list.innerHTML = '<p style="text-align:center; color:#666;">Memuat ucapan...</p>';

    try {
        if (!supabaseClient) throw new Error('Database not connected');

        const { data: wishes, error } = await supabaseClient
            .from('rsvp_wishes')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        if (!wishes || wishes.length === 0) {
            list.innerHTML = '<p style="text-align:center; color:#666;">Jadilah yang pertama memberikan ucapan!</p>';
            return;
        }

        list.innerHTML = wishes.map(w => `
            <div class="wish-item">
                <div style="margin-bottom:5px;">
                    <span class="wish-name">${escapeHtml(w.name)}</span>
                </div>
                <p>${escapeHtml(w.message)}</p>
            </div>
        `).join('');
    } catch (err) {
        console.error('Error loading wishes:', err);
        list.innerHTML = '<p style="text-align:center; color:#cc0000;">Gagal memuat ucapan. Silakan refresh halaman.</p>';
    }
}

// Helper function to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// SCROLL ANIMATIONS
// ============================================

function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });
}

// ============================================
// GALLERY LIGHTBOX
// ============================================

function setupGalleryLightbox() {
    // Create lightbox elements dynamically if not exist
    if (!document.getElementById('lightbox')) {
        const lightbox = document.createElement('div');
        lightbox.id = 'lightbox';
        lightbox.className = 'lightbox';
        lightbox.innerHTML = `
            <span class="lightbox-close">&times;</span>
            <img class="lightbox-content" id="lightbox-img">
            <div class="lightbox-caption"></div>
        `;
        document.body.appendChild(lightbox);

        // Add event listeners for closing
        lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }

    // Add click events to gallery images
    const galleryImages = document.querySelectorAll('.gallery-item img');
    galleryImages.forEach(img => {
        img.addEventListener('click', function () {
            openLightbox(this.src, this.alt);
        });
    });
}

function openLightbox(src, caption) {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = lightbox.querySelector('.lightbox-caption');

    lightbox.style.display = 'flex';
    // Use setTimeout to allow display:flex to apply before adding visible class for transition
    setTimeout(() => {
        lightbox.classList.add('visible');
    }, 10);

    lightboxImg.src = src;
    if (caption) {
        lightboxCaption.textContent = caption;
    } else {
        lightboxCaption.textContent = '';
    }

    // Disable body scroll
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('visible');

    // Wait for transition to finish before hiding
    setTimeout(() => {
        lightbox.style.display = 'none';
        document.getElementById('lightbox-img').src = '';
    }, 300); // Match CSS transition duration

    // Re-enable body scroll
    document.body.style.overflow = 'auto';
}
