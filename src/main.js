// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
  // Select main elements
  const body = document.body;
  body.classList.add('loading'); // Disable scrolling on load

  // Check if prefers-reduced-motion is active
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================
     1. CUSTOM CURSOR
     ========================================== */
  const initCustomCursor = () => {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;

    const dot = cursor.querySelector('.cursor-dot');
    const circle = cursor.querySelector('.cursor-circle');
    const text = cursor.querySelector('.cursor-text');

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      gsap.set(dot, { x: mouseX, y: mouseY });
    });

    gsap.ticker.add(() => {
      // Interpolate position for buttery smooth circle lag
      cursorX += (mouseX - cursorX) * 0.15;
      cursorY += (mouseY - cursorY) * 0.15;
      gsap.set(circle, { x: cursorX, y: cursorY });
      gsap.set(text, { x: cursorX, y: cursorY });
    });

    // Universal Hover States
    const interactiveElements = document.querySelectorAll('a, button, .cta-button, .menu-trigger-text, .sound-toggle-menu');
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hovering');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hovering');
      });
    });

    // Portfolio Play Hovers
    const playCards = document.querySelectorAll('.cursor-play');
    playCards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        cursor.classList.add('play-state');
        text.textContent = 'PLAY';
      });
      card.addEventListener('mouseleave', () => {
        cursor.classList.remove('play-state');
        text.textContent = '';
      });
    });

    // Case Study View Hovers
    const viewContainers = document.querySelectorAll('.cursor-view');
    viewContainers.forEach(container => {
      container.addEventListener('mouseenter', () => {
        cursor.classList.add('view-state');
        text.textContent = 'VIEW';
      });
      container.addEventListener('mouseleave', () => {
        cursor.classList.remove('view-state');
        text.textContent = '';
      });
    });
  };

  initCustomCursor();


  /* ==========================================
     2. PRELOADER & HERO REVEAL
     ========================================== */
  const runPreloader = () => {
    const preloader = document.getElementById('preloader');
    const progressFill = document.getElementById('progress-fill');
    const progressNumber = document.getElementById('progress-number');
    const logoText = preloader.querySelector('.logo-text');

    // Logo fade-in instantly
    gsap.to(logoText, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power3.out',
      delay: 0.2
    });

    let count = 0;
    const interval = setInterval(() => {
      count += Math.floor(Math.random() * 8) + 2; // Random speed increments
      if (count >= 100) {
        count = 100;
        clearInterval(interval);
        
        // Hide preloader animation
        setTimeout(revealHero, 500);
      }
      progressFill.style.width = count + '%';
      progressNumber.textContent = count.toString().padStart(2, '0');
    }, 80);

    const revealHero = () => {
      const tl = gsap.timeline({
        onComplete: () => {
          body.classList.remove('loading');
          // Initialize smooth scrolling and animations after preloader finishes
          initSmoothScroll();
          initScrollAnimations();
        }
      });

      tl.to(preloader.querySelector('.preloader-content'), {
        opacity: 0,
        y: -50,
        duration: 0.8,
        ease: 'power3.inOut'
      })
      .to(preloader.querySelector('.preloader-bg'), {
        yPercent: -100,
        duration: 1,
        ease: 'power4.inOut'
      }, '-=0.4')
      .set(preloader, { display: 'none' })
      // Animate Hero Content
      .to('.title-line', {
        opacity: 1,
        y: 0,
        duration: 1.2,
        stagger: 0.15,
        ease: 'power4.out'
      }, '-=0.5')
      .to('.hero-subtitle', {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out'
      }, '-=0.8')
      .to('.hero-scroll-indicator', {
        opacity: 1,
        duration: 1,
        ease: 'power2.out'
      }, '-=0.6');
    };
  };

  runPreloader();


  /* ==========================================
     3. SMOOTH SCROLLING (LENIS)
     ========================================== */
  let lenis;
  const initSmoothScroll = () => {
    if (prefersReducedMotion) return;

    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
      infinite: false,
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    // Sync scroll link anchors
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        const target = document.querySelector(targetId);
        if (target) {
          lenis.scrollTo(target, {
            offset: 0,
            duration: 1.5,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
          });

          // Close menu if open
          const header = document.getElementById('main-header');
          const menuOverlay = document.getElementById('menu-overlay');
          const menuBtn = document.getElementById('menu-trigger-btn');
          if (header.classList.contains('menu-open')) {
            header.classList.remove('menu-open');
            if (menuOverlay) menuOverlay.classList.remove('active');
            if (menuBtn) menuBtn.textContent = 'MENU';
            if (lenis) lenis.start();
          }
        }
      });
    });
  };


  /* ==========================================
     4. HEADER SCROLL EFFECT & MOBILE MENU
     ========================================== */
  const header = document.getElementById('main-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  const menuTriggerBtn = document.getElementById('menu-trigger-btn');
  const menuOverlay = document.getElementById('menu-overlay');
  if (menuTriggerBtn && menuOverlay) {
    menuTriggerBtn.addEventListener('click', () => {
      header.classList.toggle('menu-open');
      menuOverlay.classList.toggle('active');
      
      const isOpen = header.classList.contains('menu-open');
      menuTriggerBtn.textContent = isOpen ? 'CLOSE' : 'MENU';
      
      if (isOpen) {
        if (lenis) lenis.stop();
      } else {
        if (lenis) lenis.start();
      }
    });
  }


  /* ==========================================
     5. PORTFOLIO LAZY VIDEO PLAY
     ========================================== */
  const initVideoPreviews = () => {
    const cards = document.querySelectorAll('.portfolio-card, .featured-media-container');

    cards.forEach(card => {
      const videoPath = card.getAttribute('data-video');
      const videoEl = card.querySelector('video');
      if (!videoPath || !videoEl) return;

      card.addEventListener('mouseenter', () => {
        // Lazy load source if empty
        if (!videoEl.src) {
          videoEl.innerHTML = `<source src="${videoPath}" type="video/mp4">`;
          videoEl.load();
        }
        
        // Play video
        const playPromise = videoEl.play();
        if (playPromise !== undefined) {
          playPromise.then(() => {
            gsap.to(videoEl, { opacity: 1, duration: 0.5, ease: 'power2.out' });
          }).catch(err => {
            console.log("Video auto-play interrupted:", err);
          });
        }
      });

      card.addEventListener('mouseleave', () => {
        if (videoEl.src) {
          videoEl.pause();
          gsap.to(videoEl, { opacity: 0, duration: 0.5, ease: 'power2.out' });
        }
      });
    });
  };

  initVideoPreviews();


  /* ==========================================
     6. SERVICES FLOATING PREVIEW IMAGE
     ========================================== */
  const initServicesHover = () => {
    const serviceItems = document.querySelectorAll('.service-item');
    const hoverImageContainer = document.getElementById('service-hover-image');
    if (!hoverImageContainer || serviceItems.length === 0) return;

    const img = hoverImageContainer.querySelector('img');
    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;

    // Center image container offsets
    const widthOffset = 140; 
    const heightOffset = 190;

    window.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    });

    gsap.ticker.add(() => {
      currentX += (targetX - currentX) * 0.15;
      currentY += (targetY - currentY) * 0.15;
      gsap.set(hoverImageContainer, {
        left: currentX - widthOffset,
        top: currentY - heightOffset
      });
    });

    serviceItems.forEach(item => {
      const imgPath = item.getAttribute('data-image');
      if (!imgPath) return;

      item.addEventListener('mouseenter', () => {
        img.src = imgPath;
        gsap.to(hoverImageContainer, {
          opacity: 1,
          scale: 1,
          duration: 0.4,
          ease: 'power3.out'
        });
      });

      item.addEventListener('mouseleave', () => {
        gsap.to(hoverImageContainer, {
          opacity: 0,
          scale: 0.6,
          duration: 0.4,
          ease: 'power3.out'
        });
      });
    });
  };

  initServicesHover();


  /* ==========================================
     7. GSAP SCROLL TRIGGER ANIMATIONS
     ========================================== */
  const initScrollAnimations = () => {
    if (prefersReducedMotion) return;

    // Cinematic Hero Scroll Animations & Pinned Reveal
    const heroSec = document.getElementById('hero');
    if (heroSec) {
      gsap.timeline({
        scrollTrigger: {
          trigger: heroSec,
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      })
      .to('.hero-text-content', { opacity: 0, y: -80, ease: 'none' })
      .to('.hero-scroll-indicator', { opacity: 0, y: -30, ease: 'none' }, 0)
      .to('.hero-overlay', { opacity: 0.15, ease: 'none' }, 0)
      .to('.hero-bg-video', { scale: 1.08, ease: 'none' }, 0);

      ScrollTrigger.create({
        trigger: heroSec,
        start: 'top top',
        end: 'bottom top',
        pin: true,
        pinSpacing: false
      });
    }

    // Reveal Header Titles
    gsap.utils.toArray('.text-reveal').forEach(title => {
      gsap.from(title, {
        scrollTrigger: {
          trigger: title,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 40,
        duration: 1,
        ease: 'power3.out'
      });
    });

    // Selected Work Grid Staggered Parallax
    gsap.utils.toArray('.portfolio-card').forEach(card => {
      const placeholder = card.querySelector('.media-placeholder');
      if (placeholder) {
        gsap.fromTo(placeholder, 
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      }
    });

    // Statement Section Zoom & Scale Parallax
    const statementSec = document.querySelector('.statement-section');
    const statementBg = document.querySelector('.statement-bg-image');
    if (statementSec && statementBg) {
      gsap.fromTo(statementBg, 
        { scale: 1.25 },
        {
          scale: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: statementSec,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    }

    // Statement Section Typography Reveal Letter-by-Letter style
    const statementHeading = document.querySelector('.statement-text-large');
    if (statementHeading) {
      gsap.from(statementHeading.children, {
        opacity: 0,
        y: 50,
        duration: 1.2,
        stagger: 0.3,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: statementHeading,
          start: 'top 80%'
        }
      });
    }

    // Featured Case Study Slide In
    const featuredMedia = document.querySelector('.featured-media-container');
    const featuredPlaceholder = document.querySelector('.featured-media-placeholder');
    if (featuredMedia && featuredPlaceholder) {
      // Zoom effect on scroll
      gsap.fromTo(featuredPlaceholder,
        { scale: 1.15 },
        {
          scale: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: featuredMedia,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    }

    // Count Up Statistics Animation
    const statsSec = document.querySelector('.stats-section');
    const counters = document.querySelectorAll('.counter');
    if (statsSec && counters.length > 0) {
      counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'), 10);
        gsap.fromTo(counter, 
          { textContent: 0 },
          {
            textContent: target,
            duration: 2.5,
            snap: { textContent: 1 },
            ease: 'power3.out',
            scrollTrigger: {
              trigger: statsSec,
              start: 'top 80%',
              toggleActions: 'play none none none'
            }
          }
        );
      });
    }

    // Testimonial Quote Parallax Fade
    const testimonialSec = document.querySelector('.testimonial-section');
    const quote = document.querySelector('.testimonial-quote');
    const author = document.querySelector('.testimonial-author');
    if (testimonialSec && quote) {
      gsap.from(quote, {
        opacity: 0,
        y: 30,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: testimonialSec,
          start: 'top 75%'
        }
      });
      gsap.from(author, {
        opacity: 0,
        y: 15,
        duration: 0.8,
        ease: 'power3.out',
        delay: 0.3,
        scrollTrigger: {
          trigger: testimonialSec,
          start: 'top 75%'
        }
      });
    }

    // Final CTA scale-up back drop
    const ctaSection = document.querySelector('.final-cta-section');
    const ctaVideo = document.querySelector('.cta-bg-video');
    if (ctaSection && ctaVideo) {
      gsap.fromTo(ctaVideo,
        { scale: 1.2 },
        {
          scale: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: ctaSection,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    }
  };


  /* ==========================================
     8. AMBIENT MUSIC CONTROLLER
     ========================================== */
  const soundToggle = document.getElementById('sound-toggle');
  const ambientSound = document.getElementById('ambient-sound');

  if (soundToggle && ambientSound) {
    soundToggle.addEventListener('click', () => {
      soundToggle.classList.toggle('muted');
      
      if (soundToggle.classList.contains('muted')) {
        ambientSound.pause();
        soundToggle.querySelector('.sound-text').textContent = 'MUTE';
      } else {
        // Browser requires gesture before play
        ambientSound.volume = 0.25; // Keep sound subtle & professional
        const playPromise = ambientSound.play();
        if (playPromise !== undefined) {
          playPromise.then(() => {
            soundToggle.querySelector('.sound-text').textContent = 'PLAYING';
          }).catch(error => {
            console.log("Audio play blocked by browser policy:", error);
            soundToggle.classList.add('muted');
            soundToggle.querySelector('.sound-text').textContent = 'MUTE';
          });
        }
      }
    });

    // Default set as muted to align with standard user browser behaviors
    soundToggle.classList.add('muted');
  }
});
