// Initialize GSAP and ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Initialize all animations and effects
document.addEventListener('DOMContentLoaded', () => {
    initIntroAnimation();
    init3DCardEffects();
    initScrollAnimations();
    initWhatsAppButton();
});

// Intro Animation
function initIntroAnimation() {
    const introOverlay = document.getElementById('intro-overlay');
    const skipButton = document.getElementById('skip-intro');
    const audio = document.getElementById('enemy-audio');
    const canvas = document.getElementById('intro-canvas');
    
    if (!introOverlay || !skipButton || !audio || !canvas) return;
    
    let animationFrame;
    
    // Set up the canvas for animation
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Audio visualization
    let audioContext, analyser, dataArray, bufferLength;
    
    function initAudioVisualizer() {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const source = audioContext.createMediaElementSource(audio);
        analyser = audioContext.createAnalyser();
        source.connect(analyser);
        analyser.connect(audioContext.destination);
        analyser.fftSize = 256;
        bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);
    }
    
    function drawVisualizer() {
        animationFrame = requestAnimationFrame(drawVisualizer);
        
        const WIDTH = canvas.width;
        const HEIGHT = canvas.height;
        
        analyser.getByteFrequencyData(dataArray);
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        
        const barWidth = (WIDTH / bufferLength) * 2.5;
        let barHeight;
        let x = 0;
        
        for (let i = 0; i < bufferLength; i++) {
            barHeight = dataArray[i] / 2;
            const hue = 280 + (i / bufferLength * 120);
            ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
            ctx.fillRect(x, HEIGHT - barHeight, barWidth, barHeight);
            x += barWidth + 1;
        }
    }
    
    // Start the intro
    function startIntro() {
        document.body.style.overflow = 'hidden';
        introOverlay.style.display = 'flex';
        
        // Start audio and animation
        audio.play().then(() => {
            initAudioVisualizer();
            drawVisualizer();
            
            // Auto-remove intro after 15 seconds
            setTimeout(() => {
                endIntro();
            }, 15000);
        }).catch(e => {
            console.error('Audio playback failed:', e);
            endIntro();
        });
    }
    
    // End the intro
    function endIntro() {
        cancelAnimationFrame(animationFrame);
        audio.pause();
        audio.currentTime = 0;
        
        gsap.to(introOverlay, {
            opacity: 0,
            duration: 1,
            onComplete: () => {
                introOverlay.style.display = 'none';
                document.body.style.overflow = '';
            }
        });
    }
    
    // Event listeners
    skipButton.addEventListener('click', endIntro);
    
    // Start the intro when the page loads
    window.addEventListener('load', startIntro);
    
    // Handle window resize
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// Initialize scroll animations
function initScrollAnimations() {
    // Animate elements when they come into view
    gsap.utils.toArray('.fade-in').forEach((element) => {
        gsap.from(element, {
            scrollTrigger: {
                trigger: element,
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            opacity: 0,
            y: 50,
            duration: 1,
            ease: 'power3.out'
        });
    });

    // Animate skill bars
    gsap.utils.toArray('.skill-bar-fill').forEach((bar) => {
        const level = bar.getAttribute('data-level');
        gsap.fromTo(bar,
            { width: 0 },
            {
                width: `${level}%`,
                duration: 1.5,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: bar.parentElement,
                    start: 'top 80%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });

    // Parallax effect for hero section
    const hero = document.querySelector('#home');
    if (hero) {
        gsap.to(hero, {
            scrollTrigger: {
                trigger: hero,
                start: 'top top',
                end: 'bottom top',
                scrub: true
            },
            y: 100,
            ease: 'none'
        });
    }
}

// Initialize WhatsApp button with animation
function initWhatsAppButton() {
    const whatsappBtn = document.querySelector('.whatsapp-float');
    if (!whatsappBtn) return;

    // Pulsing animation
    gsap.to(whatsappBtn, {
        scale: 1.1,
        duration: 1,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut'
    });

    // Tooltip on hover
    whatsappBtn.addEventListener('mouseenter', () => {
        const tooltip = document.createElement('div');
        tooltip.className = 'whatsapp-tooltip';
        tooltip.textContent = 'Chat with me on WhatsApp';
        whatsappBtn.appendChild(tooltip);

        gsap.fromTo(tooltip,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.3 }
        );
    });

    whatsappBtn.addEventListener('mouseleave', () => {
        const tooltip = whatsappBtn.querySelector('.whatsapp-tooltip');
        if (tooltip) {
            gsap.to(tooltip, {
                opacity: 0,
                y: 10,
                duration: 0.2,
                onComplete: () => tooltip.remove()
            });
        }
    });
}

// 3D Card Hover Effects
function init3DCardEffects() {
    const cards = document.querySelectorAll('.certificate-item, .project-card, .contact-card');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const angleX = (y - centerY) / 20;
            const angleY = (centerX - x) / 20;
            
            gsap.to(card, {
                rotateX: angleX,
                rotateY: angleY,
                duration: 0.5,
                ease: 'power2.out',
                transformPerspective: 1000,
                transformOrigin: 'center center'
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotateX: 0,
                rotateY: 0,
                duration: 0.5,
                ease: 'power2.out'
            });
        });
    });
}

// Smooth scroll behavior for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            const headerOffset = 80;
            const elementPosition = targetElement.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Initialize AOS (Animate On Scroll) if available
if (typeof AOS !== 'undefined') {
    AOS.init({
        duration: 800,
        easing: 'ease-in-out',
        once: true
    });
}

let resumeData = null;

async function fetchResumeData() {
    try {
        const response = await fetch('/api/resume_data');
        resumeData = await response.json();
        renderContent();
        initAnimations();
    } catch (error) {
        console.error('Error fetching resume data:', error);
    }
}

function renderContent() {
    if (!resumeData) return;
    
    renderSkills();
    renderExperience();
    renderProjects();
    renderEducation();
    renderCertifications();
}

function renderSkills() {
    const container = document.getElementById('skills-container');
    container.innerHTML = resumeData.skills.map(skill => `
        <div class="skill-card bg-gradient-to-br from-slate-800/50 to-purple-900/30 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
            <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-3">
                    <span class="text-3xl">${skill.icon}</span>
                    <h3 class="text-xl font-bold">${skill.name}</h3>
                </div>
                <span class="text-2xl font-bold text-purple-400">${skill.level}%</span>
            </div>
            <div class="skill-bar">
                <div class="skill-bar-fill" data-level="${skill.level}"></div>
            </div>
        </div>
    `).join('');
}

function renderExperience() {
    const container = document.getElementById('experience-container');
    container.innerHTML = resumeData.experience.map(exp => `
        <div class="experience-card bg-gradient-to-br from-slate-800/50 to-purple-900/30 backdrop-blur-sm rounded-3xl p-8 border border-purple-500/20">
            <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <div>
                    <h3 class="text-2xl font-bold text-purple-400 mb-2">${exp.title}</h3>
                    <div class="text-lg text-gray-300">${exp.company}</div>
                </div>
                <div class="mt-2 md:mt-0">
                    <span class="inline-block px-4 py-2 bg-purple-500/20 rounded-full text-sm">${exp.duration}</span>
                </div>
            </div>
            <p class="text-gray-300 leading-relaxed">${exp.description}</p>
        </div>
    `).join('');
}

function renderProjects() {
    const container = document.getElementById('projects-container');
    container.innerHTML = resumeData.projects.map(project => `
        <div class="project-card bg-gradient-to-br from-slate-800/50 to-purple-900/30 backdrop-blur-sm rounded-3xl p-8 border border-purple-500/20" data-project-id="${project.id}">
            <div class="mb-4">
                <h3 class="text-2xl font-bold text-purple-400 mb-2">${project.title}</h3>
                <span class="inline-block px-3 py-1 bg-pink-500/20 rounded-full text-sm text-pink-400">${project.duration}</span>
            </div>
            <p class="text-gray-300 mb-6 leading-relaxed">${project.description}</p>
            <div class="flex flex-wrap gap-2 mb-6">
                ${project.tags.map(tag => `
                    <span class="px-3 py-1 bg-purple-500/20 rounded-full text-sm text-purple-300">${tag}</span>
                `).join('')}
            </div>
            <button class="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full font-semibold hover:scale-105 transition-transform generate-insight-btn">
                🤖 Generate AI Insight
            </button>
        </div>
    `).join('');
    
    document.querySelectorAll('.generate-insight-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const projectCard = e.target.closest('.project-card');
            const projectId = projectCard.dataset.projectId;
            await generateProjectInsight(projectId);
        });
    });
}

function renderEducation() {
    const container = document.getElementById('education-container');
    container.innerHTML = resumeData.education.map(edu => `
        <div class="bg-gradient-to-br from-slate-800/50 to-purple-900/30 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
            <div class="flex items-start justify-between">
                <div>
                    <h4 class="text-2xl font-bold text-purple-400 mb-2">${edu.degree}</h4>
                    <div class="text-lg text-gray-300">${edu.institution}</div>
                    <div class="text-sm text-gray-400 mt-1">${edu.location}</div>
                </div>
                <span class="text-xl font-bold text-pink-400">${edu.year}</span>
            </div>
        </div>
    `).join('');
}

function renderCertifications() {
    const container = document.getElementById('certifications-container');
    container.innerHTML = resumeData.certifications.map(cert => `
        <div class="bg-gradient-to-br from-slate-800/50 to-pink-900/30 backdrop-blur-sm rounded-2xl p-4 border border-pink-500/20 flex items-center gap-4">
            <span class="text-2xl">🏆</span>
            <div class="text-gray-300">${cert}</div>
        </div>
    `).join('');
}

// Animate elements on scroll
function animateOnScroll() {
    const elements = document.querySelectorAll('.skill-level, .project-card, .about-image, .contact-form, .stat-card, .experience-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                if (entry.target.classList.contains('skill-level')) {
                    const width = entry.target.getAttribute('data-width') || '100%';
                    entry.target.style.width = width;
                } else if (entry.target.classList.contains('project-card')) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                } else if (entry.target.classList.contains('about-image')) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                } else if (entry.target.classList.contains('contact-form')) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                } else if (entry.target.classList.contains('stat-card')) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateX(0)';
                } else if (entry.target.classList.contains('experience-card')) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'scale(1)';
                }
            }
        });
    }, { threshold: 0.1 });

    elements.forEach(element => {
        observer.observe(element);
        
        // Set initial styles for animations
        if (element.classList.contains('skill-level')) {
            element.style.width = '0';
            element.style.transition = 'width 1.5s ease-in-out';
        } else if (element.classList.contains('project-card')) {
            element.style.opacity = '0';
            element.style.transform = 'translateY(30px)';
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        } else if (element.classList.contains('about-image')) {
            element.style.opacity = '0';
            element.style.transform = 'translateY(30px)';
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        } else if (element.classList.contains('contact-form')) {
            element.style.opacity = '0';
            element.style.transform = 'translateY(30px)';
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        } else if (element.classList.contains('stat-card')) {
            element.style.opacity = '0';
            element.style.transform = 'translateX(-50px)';
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        } else if (element.classList.contains('experience-card')) {
            element.style.opacity = '0';
            element.style.transform = 'scale(0.9)';
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        }
    });
}

// Initialize Three.js scene
function initThreeJS() {
    const canvas = document.getElementById('canvas3d');
    if (!canvas) return;

    // Check if WebGL is supported
    try {
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (!gl) {
            console.warn('WebGL not supported, falling back to 2D canvas');
            return;
        }
    } catch (e) {
        console.warn('WebGL not supported, falling back to 2D canvas');
        return;
    }

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);
    
    // Create geometry and material
    const geometry = new THREE.TorusKnotGeometry(1, 0.3, 100, 16);
    const material = new THREE.MeshPhongMaterial({
        color: 0x6366f1,
        shininess: 100,
        transparent: true,
        opacity: 0.8,
        wireframe: true
    });
    
    const torusKnot = new THREE.Mesh(geometry, material);
    scene.add(torusKnot);
    
    // Position camera
    camera.position.z = 5;
    
    // Handle window resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
    
    // Animation loop
    function animate() {
        requestAnimationFrame(animate);
        
        torusKnot.rotation.x += 0.005;
        torusKnot.rotation.y += 0.01;
        
        renderer.render(scene, camera);
    }
    
    animate();
}

// Custom cursor effect
function initCustomCursor() {
    const cursor = document.querySelector('.cursor');
    const cursorFollower = document.querySelector('.cursor-follower');
    
    if (!cursor || !cursorFollower) return;
    
    let mouseX = 0;
    let mouseY = 0;
    let posX = 0;
    let posY = 0;
    
    document.addEventListener('DOMContentLoaded', function() {
    // Initialize Three.js scene
    initThreeJS();
    
    // Initialize custom cursor
    initCustomCursor();
    
    // Preloader
    const preloader = document.querySelector('.preloader');
    if (preloader) {
        window.addEventListener('load', () => {
            preloader.classList.add('fade-out');
            setTimeout(() => {
                preloader.style.display = 'none';
                animateOnScroll();
            }, 500);
        });
    }
    
    // Mobile menu toggle
    const menuBtn = document.querySelector('.menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuBtn && navLinks) {
        menuBtn.addEventListener('click', () => {
            menuBtn.classList.toggle('active');
            navLinks.classList.toggle('active');
            document.body.classList.toggle('no-scroll');
        });
    }
    
    // Close mobile menu when clicking on a nav link
    const navItems = document.querySelectorAll('.nav-links a');
    navItems.forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks.classList.contains('active')) {
                menuBtn.classList.remove('active');
                navLinks.classList.remove('active');
                document.body.classList.remove('no-scroll');
            }
        });
    });
    
    // Back to top button
    const backToTopBtn = document.querySelector('.back-to-top');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                backToTopBtn.classList.add('active');
            } else {
                backToTopBtn.classList.remove('active');
            }
        });

        backToTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
    
    // Typing animation
    const typedText = document.querySelector('.typing-text');
    if (typedText) {
        const words = ['AI Engineer', 'Machine Learning Specialist', 'Problem Solver', 'Tech Enthusiast'];
        let wordIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typeSpeed = 100; // ms

        function type() {
            const currentWord = words[wordIndex];
            
            if (isDeleting) {
                // Delete character
                typedText.textContent = currentWord.substring(0, charIndex - 1);
                charIndex--;
                typeSpeed = 50; // Faster when deleting
            } else {
                // Type character
                typedText.textContent = currentWord.substring(0, charIndex + 1);
                charIndex++;
                typeSpeed = 100; // Normal speed when typing
            }

            if (!isDeleting && charIndex === currentWord.length) {
                // Pause at end of word
                typeSpeed = 1500;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                // Move to next word
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
            }

            setTimeout(type, typeSpeed);
        }

        // Start the typing effect
        setTimeout(type, 1000);
    }
    
    // Set current year in footer
    const currentYear = new Date().getFullYear();
    const yearElement = document.getElementById('current-year');
    if (yearElement) {
        yearElement.textContent = currentYear;
    }
    
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    });
    
    function updateCursor() {
        // Easing for the follower
        posX += (mouseX - posX) / 5;
        posY += (mouseY - posY) / 5;
        
        cursorFollower.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
        
        requestAnimationFrame(updateCursor);
    }
    
    updateCursor();
    
    // Add hover effects for interactive elements
    const interactiveElements = document.querySelectorAll('a, button, .btn, .project-card, .nav-link');
    
    interactiveElements.forEach(element => {
        element.addEventListener('mouseenter', () => {
            cursor.classList.add('cursor-hover');
            cursorFollower.classList.add('cursor-follower-hover');
        });
        
        element.addEventListener('mouseleave', () => {
            cursor.classList.remove('cursor-hover');
            cursorFollower.classList.remove('cursor-follower-hover');
        });
    });
}

function initAnimations() {
    gsap.from('.hero-content > *', {
        y: 50,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: 'power3.out'
    });
    
    gsap.from('.hero-visual', {
        scale: 0.8,
        opacity: 0,
        duration: 1.2,
        delay: 0.3,
        ease: 'power3.out'
    });
    
    gsap.utils.toArray('.section-title').forEach(title => {
        gsap.from(title, {
            y: 30,
            opacity: 0,
            duration: 0.8,
            scrollTrigger: {
                trigger: title,
                start: 'top 80%',
                toggleActions: 'play none none none'
            }
        });
    });
    
    gsap.utils.toArray('.skill-card').forEach((card, index) => {
        gsap.from(card, {
            y: 50,
            opacity: 0,
            duration: 0.6,
            delay: index * 0.1,
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none none'
            }
        });
    });
    
    gsap.utils.toArray('.skill-bar-fill').forEach(bar => {
        const level = bar.dataset.level;
        ScrollTrigger.create({
            trigger: bar,
            start: 'top 85%',
            once: true,
            onEnter: () => {
                bar.style.width = level + '%';
            }
        });
    });
    
    gsap.utils.toArray('.experience-card').forEach((card, index) => {
        gsap.from(card, {
            x: -50,
            opacity: 0,
            duration: 0.8,
            delay: index * 0.2,
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none none'
            }
        });
    });
    
    gsap.utils.toArray('.project-card').forEach((card, index) => {
        gsap.from(card, {
            y: 50,
            opacity: 0,
            duration: 0.8,
            delay: index * 0.2,
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none none'
            }
        });
    });
    
    gsap.from('.about-card', {
        scale: 0.9,
        opacity: 0,
        duration: 1,
        scrollTrigger: {
            trigger: '.about-card',
            start: 'top 80%',
            toggleActions: 'play none none none'
        }
    });
    
    gsap.utils.toArray('.stat-card').forEach((card, index) => {
        gsap.from(card, {
            scale: 0.8,
            opacity: 0,
            duration: 0.6,
            delay: index * 0.15,
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none none'
            }
        });
    });
    
    gsap.from('.ai-scorer', {
        y: 50,
        opacity: 0,
        duration: 1,
        scrollTrigger: {
            trigger: '.ai-scorer',
            start: 'top 85%',
            toggleActions: 'play none none none'
        }
    });
    
    gsap.utils.toArray('.contact-card').forEach((card, index) => {
        gsap.from(card, {
            scale: 0.9,
            opacity: 0,
            duration: 0.6,
            delay: index * 0.15,
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none none'
            }
        });
    });
}

document.getElementById('analyze-btn').addEventListener('click', async () => {
    const btn = document.getElementById('analyze-btn');
    const resultDiv = document.getElementById('analysis-result');
    
    btn.disabled = true;
    btn.innerHTML = '<div class="loading-spinner mx-auto"></div>';
    
    try {
        const aiInternExp = resumeData.experience.find(exp => exp.title === 'AI Intern');
        
        const response = await fetch('/api/score_experience', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                experience_text: aiInternExp.description
            })
        });
        
        const data = await response.json();
        
        document.getElementById('score-display').textContent = data.score;
        document.getElementById('rating-display').textContent = data.rating;
        document.getElementById('insight-display').innerHTML = data.insight;
        document.getElementById('keyword-count').textContent = data.total_keywords_found;
        
        const keywordsContainer = document.getElementById('keywords-display');
        keywordsContainer.innerHTML = data.matched_keywords.slice(0, 10).map((keyword, index) => `
            <span class="keyword-tag px-3 py-1 bg-purple-500/30 rounded-full text-sm text-purple-300" style="animation-delay: ${index * 0.05}s">
                ${keyword}
            </span>
        `).join('');
        
        const emojis = {
            'Outstanding': '🌟',
            'Excellent': '⭐',
            'Good': '✓',
            'Developing': '↑'
        };
        document.getElementById('rating-emoji').textContent = emojis[data.rating] || '⭐';
        
        resultDiv.classList.remove('hidden');
        
        gsap.from('#analysis-result > *', {
            y: 20,
            opacity: 0,
            duration: 0.6,
            stagger: 0.1
        });
        
    } catch (error) {
        console.error('Error analyzing experience:', error);
        alert('Error analyzing experience. Please try again.');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Analyze Experience';
    }
});

async function generateProjectInsight(projectId) {
    const modal = document.getElementById('insight-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalContent = document.getElementById('modal-content');
    const modalTechnologies = document.getElementById('modal-technologies');
    const modalMetrics = document.getElementById('modal-metrics');
    
    modal.classList.remove('hidden');
    
    modalContent.innerHTML = '<div class="loading-spinner mx-auto"></div>';
    
    try {
        const response = await fetch(`/api/generate_insight?project=${projectId}`);
        const data = await response.json();
        
        modalTitle.textContent = data.title;
        modalContent.innerHTML = data.insight;
        
        modalTechnologies.innerHTML = data.technologies.map(tech => `
            <span class="px-4 py-2 bg-purple-500/20 rounded-full text-purple-300">${tech}</span>
        `).join('');
        
        modalMetrics.innerHTML = Object.entries(data.metrics).map(([key, value]) => `
            <div class="bg-slate-900/50 rounded-xl p-4 text-center">
                <div class="text-2xl font-bold text-purple-400">${value}</div>
                <div class="text-xs text-gray-400 mt-1">${key.replace(/_/g, ' ').toUpperCase()}</div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error generating insight:', error);
        modalContent.innerHTML = '<p class="text-red-400">Error generating insight. Please try again.</p>';
    }
}

document.getElementById('close-modal').addEventListener('click', () => {
    document.getElementById('insight-modal').classList.add('hidden');
});

document.getElementById('insight-modal').addEventListener('click', (e) => {
    if (e.target.id === 'insight-modal') {
        document.getElementById('insight-modal').classList.add('hidden');
    }
});

document.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        const target = document.querySelector(targetId);
        
        lenis.scrollTo(target, {
            offset: -80,
            duration: 1.5
        });
    });
});

fetchResumeData();
