document.addEventListener('DOMContentLoaded', () => {

    // --- Lenis 120fps Smooth Scroll Setup ---
    let lenis;
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smooth: true,
            smoothTouch: false,
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        // Stop Lenis initially because scroll is locked
        lenis.stop();
    }

    // --- Sound Effects Logic ---
    const clickSound = document.getElementById('sfx-click');
    const chimeSound = document.getElementById('sfx-chime');

    function playClickSound() {
        if (window.matchMedia("(pointer: fine)").matches && clickSound) {
            clickSound.currentTime = 0;
            clickSound.volume = 0.4;
            let p = clickSound.play();
            if (p !== undefined) p.catch(e => { }); // Ignore autoplay policies until interaction
        }
    }

    function playChimeSound() {
        if (window.matchMedia("(pointer: fine)").matches && chimeSound) {
            chimeSound.currentTime = 0;
            chimeSound.volume = 0.4;
            let p = chimeSound.play();
            if (p !== undefined) p.catch(e => { });
        }
    }

    // Attach click sounds to all buttons
    document.addEventListener('click', (e) => {
        // Find if target or any parent is a button
        const btn = e.target.closest('.btn') || e.target.closest('.btn-icon') || e.target.closest('.poll-btn');
        if (btn && btn.id !== 'random-thought-btn') {
            playClickSound();
        }
    });

    // Theme Toggle Logic
    const themeToggle = document.getElementById('theme-toggle');
    const moonIcon = document.querySelector('.moon-icon');
    const sunIcon = document.querySelector('.sun-icon');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('light-mode');
            if (document.body.classList.contains('light-mode')) {
                if (moonIcon) moonIcon.style.display = 'none';
                if (sunIcon) sunIcon.style.display = 'block';
            } else {
                if (moonIcon) moonIcon.style.display = 'block';
                if (sunIcon) sunIcon.style.display = 'none';
            }
        });
    }

    // Scroll Progress Logic & Ocean Depth Effect
    const scrollProgress = document.getElementById('scroll-progress');
    document.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;

        if (docHeight > 0) {
            const scrolled = (scrollTop / docHeight) * 100;
            if (scrollProgress) {
                scrollProgress.style.width = scrolled + '%';
            }

            // Ocean Depth Effect (Dark Mode only effectively)
            // Top color: rgb(3, 7, 18) -> Bottom color: rgb(0, 1, 2)
            const ratio = scrolled / 100;
            const r = Math.floor(3 - (ratio * 3));
            const g = Math.floor(7 - (ratio * 6));
            const b = Math.floor(18 - (ratio * 16));

            document.documentElement.style.setProperty('--bg-color', `rgb(${r}, ${g}, ${b})`);
        }
    });


    // 0. New Visual Effects (Typing, Cursor Glow, Floating Quotes)
    const cursorGlow = document.getElementById('cursor-glow');
    document.addEventListener('mousemove', (e) => {
        if (cursorGlow) {
            cursorGlow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        }
    });

    const typingSubtitle = document.getElementById('subtitle-type');
    if (typingSubtitle) {
        const textToType = typingSubtitle.getAttribute('data-text');
        let index = 0;
        typingSubtitle.textContent = '';
        function typeText() {
            if (index < textToType.length) {
                typingSubtitle.textContent += textToType.charAt(index);
                index++;
                setTimeout(typeText, 45); // Adjust typing speed here
            }
        }
        setTimeout(typeText, 700); // Wait a bit before starting to type
    }

    const floatingQuoteContainer = document.getElementById('floating-quote');
    const floatingQuotes = [
        "Maybe we were just bad timing.",
        "We almost had something.",
        "Some people become memories before they become anything else.",
        "I still hear your name everywhere.",
        "You were my favorite 'what if'."
    ];

    function showRandomFloatingQuote() {
        if (!floatingQuoteContainer) return;
        if (document.body.style.overflow === 'hidden') return; // Do not show while locked on landing

        const quote = floatingQuotes[Math.floor(Math.random() * floatingQuotes.length)];

        // Calculate random position (stay reasonably away from edges)
        const vW = window.innerWidth;
        const vH = window.innerHeight;
        const xPos = Math.random() * (vW - 350);
        const yPos = Math.random() * (vH - 120);

        floatingQuoteContainer.textContent = `"${quote}"`;
        floatingQuoteContainer.style.left = `${Math.max(30, xPos)}px`;
        floatingQuoteContainer.style.top = `${Math.max(30, yPos)}px`;

        floatingQuoteContainer.classList.add('show');

        // Hide after some time
        setTimeout(() => {
            floatingQuoteContainer.classList.remove('show');
        }, 6000);
    }

    // Trigger random quotes interval
    setInterval(showRandomFloatingQuote, 15000);

    // Random Floating Words
    const floatingWordContainer = document.getElementById('floating-word');
    const floatingWords = ["almost", "timing", "maybe", "unfinished", "what if"];

    function showRandomFloatingWord() {
        if (!floatingWordContainer) return;
        if (document.body.style.overflow === 'hidden') return;

        const word = floatingWords[Math.floor(Math.random() * floatingWords.length)];

        const vW = window.innerWidth;
        const vH = window.innerHeight;
        const xPos = Math.random() * (vW - 150);
        const yPos = Math.random() * (vH - 50);

        floatingWordContainer.textContent = word;
        floatingWordContainer.style.left = `${Math.max(30, xPos)}px`;
        floatingWordContainer.style.top = `${Math.max(30, yPos)}px`;

        floatingWordContainer.classList.add('show');

        setTimeout(() => {
            floatingWordContainer.classList.remove('show');
        }, 5000);
    }

    setInterval(showRandomFloatingWord, 11000);

    // 1. Scroll Reveal Animation for Chapters and Sections
    const revealElements = document.querySelectorAll('.reveal');

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // We keep observing so it only reacts if we want to reverse, 
                // but usually fade in once is better. Let's unobserve for a permanent fade-in.
                observer.unobserve(entry.target);
            }
        });
    };

    const revealOptions = {
        threshold: 0.2,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver(revealCallback, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // 2. Smooth Navigation & Scroll Lock
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    document.body.style.overflow = 'hidden';

    const bgMusic = document.getElementById('bg-music');
    const playIcon = document.getElementById('music-icon-play');
    const pauseIcon = document.getElementById('music-icon-pause');

    const startBtn = document.getElementById('start-btn');
    const scrollInstruction = document.getElementById('scroll-instruction');
    if (startBtn) {
        startBtn.addEventListener('click', () => {
            document.body.style.overflow = ''; // Allow scrolling
            if (lenis) lenis.start(); // Unlock 120fps smooth scroll

            // Show scroll instruction instead of scrolling automatically
            if (scrollInstruction) {
                scrollInstruction.style.display = 'block';
                setTimeout(() => {
                    scrollInstruction.style.opacity = '1';
                }, 50);
            }

            // Fade out the button to encourage scrolling
            startBtn.style.opacity = '0.5';
            startBtn.style.pointerEvents = 'none';

            // Start music on first interaction
            if (bgMusic && bgMusic.paused) {
                bgMusic.volume = 0.2;
                bgMusic.play().then(() => {
                    if (playIcon) playIcon.style.display = 'none';
                    if (pauseIcon) pauseIcon.style.display = 'block';
                }).catch(err => console.log(err));
            }
        });
    }

    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) {
        restartBtn.addEventListener('click', () => {
            if (lenis) {
                lenis.scrollTo(0, { immediate: true });
                lenis.stop();
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            document.body.style.overflow = 'hidden'; // Re-lock scroll when restarted

            // Reset start button and instruction
            if (startBtn) {
                startBtn.style.opacity = '1';
                startBtn.style.pointerEvents = 'auto';
            }
            if (scrollInstruction) {
                scrollInstruction.style.opacity = '0';
                setTimeout(() => {
                    scrollInstruction.style.display = 'none';
                }, 1000);
            }
        });
    }



    // 3. Random Thought Generator
    const thoughts = [
        "Do they ever think about you too?",
        "What would happen if you texted them again?",
        "Were you just imagining everything?",
        "Did they know you liked them?",
        "Why is it so hard to move on from almost?",
        "You were my favorite 'what if'.",
        "It hurts because it mattered, even without a title.",
        "Some endings don't have goodbyes.",
        "We became strangers who know all of each other's secrets."
    ];

    const thoughtDisplay = document.getElementById('thought-display');
    const thoughtBtn = document.getElementById('random-thought-btn');

    if (thoughtBtn && thoughtDisplay) {
        thoughtBtn.addEventListener('click', () => {
            // Fade out
            thoughtDisplay.style.opacity = 0;

            setTimeout(() => {
                // Determine new thought, not the same as before if possible
                let currentText = thoughtDisplay.textContent.replace(/"/g, '');
                let randomIndex = Math.floor(Math.random() * thoughts.length);

                while (thoughts[randomIndex] === currentText && thoughts.length > 1) {
                    randomIndex = Math.floor(Math.random() * thoughts.length);
                }

                thoughtDisplay.textContent = `"${thoughts[randomIndex]}"`;

                // Fade in
                thoughtDisplay.style.opacity = 1;
            }, 500); // Waits for the opacity transition
        });
    }
    // 4. Music Control
    const musicBtn = document.getElementById('music-btn');
    const musicControl = document.getElementById('music-control');
    const musicHideBtn = document.getElementById('music-hide-btn');
    const musicShowBtn = document.getElementById('music-show-btn');
    const volumeSlider = document.getElementById('volume-slider');

    if (bgMusic && musicBtn) {
        bgMusic.volume = volumeSlider ? parseFloat(volumeSlider.value) : 0.2;

        musicBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (bgMusic.paused) {
                bgMusic.play().catch(e => console.log(e));
                if (playIcon) playIcon.style.display = 'none';
                if (pauseIcon) pauseIcon.style.display = 'block';
            } else {
                bgMusic.pause();
                if (playIcon) playIcon.style.display = 'block';
                if (pauseIcon) pauseIcon.style.display = 'none';
            }
        });

        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => {
                bgMusic.volume = e.target.value;
            });
        }
    }

    if (musicHideBtn && musicShowBtn && musicControl) {
        musicHideBtn.addEventListener('click', () => {
            musicControl.classList.add('hidden');
            musicShowBtn.style.display = 'flex';
            setTimeout(() => {
                musicShowBtn.classList.add('visible');
            }, 50);
        });

        musicShowBtn.addEventListener('click', () => {
            musicShowBtn.classList.remove('visible');
            setTimeout(() => {
                musicShowBtn.style.display = 'none';
                musicControl.classList.remove('hidden');
            }, 500); // Wait for transition
        });
    }

    // 4b. Chat Randomizer
    const chatContainer = document.getElementById('chat-container');
    const chatCaption = document.getElementById('chat-caption');
    const randomChatBtn = document.getElementById('random-chat-btn');

    const chats = [
        {
            messages: [
                { type: 'sent', text: "hey are you awake?", delay: 0 },
                { type: 'received', text: "yeah", delay: 1.5 },
                { type: 'sent', text: "what are you doing?", delay: 3 },
                { type: 'received', text: "nothing", delay: 4.5 }
            ],
            caption: "And that was the last normal conversation."
        },
        {
            messages: [
                { type: 'sent', text: "i miss you", delay: 0 },
                { type: 'received', text: "...", delay: 2 },
                { type: 'received', text: "we talked about this", delay: 4 }
            ],
            caption: "The hardest part is knowing you can't go back."
        },
        {
            messages: [
                { type: 'sent', text: "saw your post, looks fun", delay: 0 },
                { type: 'received', text: "thanks! 😊", delay: 1.5 },
                { type: 'sent', text: "maybe we can go there sometime", delay: 4 },
                { type: 'received', text: "haha maybe", delay: 7 }
            ],
            caption: "When 'maybe' is just a polite way of saying 'never'."
        },
        {
            messages: [
                { type: 'received', text: "can we just be friends?", delay: 0 },
                { type: 'sent', text: "yeah, of course", delay: 2 },
                { type: 'sent', text: "always.", delay: 3.5 }
            ],
            caption: "The biggest lie we tell ourselves."
        }
    ];

    if (randomChatBtn && chatContainer && chatCaption) {
        randomChatBtn.addEventListener('click', () => {

            // Fade out current chat
            chatContainer.style.opacity = 0;
            chatCaption.style.opacity = 0;

            setTimeout(() => {
                // Clear existing messages
                chatContainer.innerHTML = '';

                // Pick a random chat different from current
                let currentCaption = chatCaption.textContent;
                let randomChat;
                do {
                    randomChat = chats[Math.floor(Math.random() * chats.length)];
                } while (randomChat.caption === currentCaption && chats.length > 1);

                // Build new messages
                randomChat.messages.forEach(msg => {
                    const div = document.createElement('div');
                    div.className = `chat-message ${msg.type}`;
                    if (msg.delay > 0) div.style.animationDelay = `${msg.delay}s`;
                    div.textContent = msg.text;
                    chatContainer.appendChild(div);
                });

                // Update caption
                chatCaption.textContent = randomChat.caption;

                // Calculate new max delay for caption
                const maxDelay = randomChat.messages.length > 0 ?
                    Math.max(...randomChat.messages.map(m => m.delay)) : 0;
                chatCaption.style.animationDelay = `${maxDelay + 1.5}s`;

                // Fade back in smoothly by removing and re-adding elements to restart animation
                // Quick hack: just reset opacity and let the CSS animations replay if possible
                // Better approach: remove elements, force reflow, append again.
                const newChildren = Array.from(chatContainer.children);
                chatContainer.innerHTML = '';
                // force reflow
                void chatContainer.offsetWidth;
                newChildren.forEach(child => chatContainer.appendChild(child));

                // Same for caption
                chatCaption.style.animation = 'none';
                void chatCaption.offsetWidth; // trigger reflow
                chatCaption.style.animation = ''; // re-apply CSS animation

                chatContainer.style.opacity = 1;
                chatCaption.style.opacity = 1;

            }, 500);
        });
    }

    // 5. Poll Section
    const pollBtns = document.querySelectorAll('.poll-btn');
    const pollResult = document.getElementById('poll-result');

    pollBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Disable all buttons
            pollBtns.forEach(b => {
                b.disabled = true;
                b.style.opacity = '0.5';
                b.style.cursor = 'default';
            });
            // Highlight selected
            btn.style.opacity = '1';
            btn.style.background = 'rgba(255,255,255,0.1)';
            btn.style.borderColor = 'rgba(255,255,255,0.5)';

            // Show result
            pollResult.style.display = 'block';
            setTimeout(() => {
                pollResult.style.opacity = '1';
            }, 50);
        });
    });

    // 6. Reaction Button Logic
    const relateBtn = document.getElementById('relate-btn');
    const relateCount = document.getElementById('relate-count');
    const NAMESPACE = 'almost-story-2026-production';

    if (relateBtn && relateCount) {
        let hasRelated = localStorage.getItem('almost_relate_clicked') === 'true';

        // 1. Fetch Current True Global Count
        fetch(`https://api.counterapi.dev/v1/${NAMESPACE}/relates`)
            .then(res => res.json())
            .then(data => {
                relateCount.textContent = data.count || 0;
            }).catch(() => {
                relateCount.textContent = "0";
            });

        if (hasRelated) {
            relateBtn.classList.add('clicked');
            relateBtn.style.pointerEvents = 'none'; // Prevent another click
        }

        relateBtn.addEventListener('click', () => {
            if (!hasRelated) {
                if (typeof playClickSound === 'function') playClickSound();
                hasRelated = true;
                localStorage.setItem('almost_relate_clicked', 'true');

                // Instant UI change
                const tempCount = parseInt(relateCount.textContent) || 0;
                relateCount.textContent = tempCount + 1;

                relateBtn.classList.add('clicked');
                relateBtn.style.pointerEvents = 'none';

                // Pulse effect
                relateCount.style.display = 'inline-block';
                relateCount.style.transition = 'transform 0.2s ease';
                relateCount.style.transform = 'scale(1.2)';
                relateCount.style.color = '#ef4444';
                setTimeout(() => {
                    relateCount.style.transform = 'scale(1)';
                    relateCount.style.color = '';
                }, 300);

                // Send 1 click to the real-time global database
                fetch(`https://api.counterapi.dev/v1/${NAMESPACE}/relates/up`)
                    .then(res => res.json())
                    .then(data => {
                        relateCount.textContent = data.count; // Sync with real backend
                    })
                    .catch(err => console.log('Error syncing relate:', err));
            }
        });
    }

    // 7. Visitor Counter Logic (Global)
    const visitorCountElement = document.getElementById('visitor-count');
    if (visitorCountElement) {
        // Did this browser session already count as visit in this load?
        let sessionVisit = sessionStorage.getItem('almost_session_visited');

        if (!sessionVisit) {
            // First time loading page in this tab, +1 to global
            fetch(`https://api.counterapi.dev/v1/${NAMESPACE}/visitors/up`)
                .then(res => res.json())
                .then(data => {
                    visitorCountElement.textContent = data.count || 1;
                    sessionStorage.setItem('almost_session_visited', 'true');
                }).catch(() => { visitorCountElement.textContent = "1"; });
        } else {
            // They just navigated/refreshed within same tab, just GET current count
            fetch(`https://api.counterapi.dev/v1/${NAMESPACE}/visitors`)
                .then(res => res.json())
                .then(data => {
                    visitorCountElement.textContent = data.count || 1;
                }).catch(() => { visitorCountElement.textContent = "1"; });
        }
    }

    // 8. Online Readers Logic (Global Realtime)
    const onlineCountElement = document.getElementById('online-count');
    if (onlineCountElement) {
        // User joined, increment online count
        fetch(`https://api.counterapi.dev/v1/${NAMESPACE}/online_now/up`)
            .then(res => res.json())
            .then(data => {
                onlineCountElement.textContent = Math.max(1, data.count);
            }).catch(() => { onlineCountElement.textContent = "1"; });

        // Update online count every 15s to see if others joined/left
        setInterval(() => {
            fetch(`https://api.counterapi.dev/v1/${NAMESPACE}/online_now`)
                .then(res => res.json())
                .then(data => {
                    onlineCountElement.textContent = Math.max(1, data.count);
                });
        }, 15000);

        // When user closes tab, ping standard API securely to decrement
        window.addEventListener('pagehide', () => {
            fetch(`https://api.counterapi.dev/v1/${NAMESPACE}/online_now/down`, {
                method: 'GET',
                keepalive: true
            });
        });
    }

    // 9. Water Ripple Effect on Click (Tear Drop Concept) - PC only
    document.addEventListener('click', function (e) {
        // Only trigger on precision pointers (like a mouse on PC)
        if (!window.matchMedia("(pointer: fine)").matches) return;

        // Don't show ripple if clicking on buttons or links
        if (e.target.closest('.btn') || e.target.closest('.btn-icon') || e.target.closest('.poll-btn')) return;

        const ripple = document.createElement('div');
        ripple.classList.add('ripple');

        const size = Math.max(window.innerWidth, window.innerHeight) * 0.1;
        const boundedSize = Math.max(80, Math.min(size, 200)); // Keep between 80px and 200px

        ripple.style.width = `${boundedSize}px`;
        ripple.style.height = `${boundedSize}px`;

        ripple.style.left = `${e.clientX - boundedSize / 2}px`;
        ripple.style.top = `${e.clientY - boundedSize / 2}px`;

        document.body.appendChild(ripple);

        // Remove after animation finishes
        setTimeout(() => {
            ripple.remove();
        }, 1500);
    });

});
