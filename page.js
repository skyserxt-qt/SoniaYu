/* Gallery Controls */

function setupGalleryControl(areaId, getPlaying, setPlaying, title) {
    const area = document.getElementById(areaId);
    if (!area) return;

    function toggle() {
        const playing = !getPlaying();
        setPlaying(playing);

        area.classList.toggle("is-paused", !playing);
        area.setAttribute("aria-pressed", String(!playing));
        area.setAttribute(
            "aria-label",
            `${playing ? "Pause" : "Resume"} ${title}`
        );
    }

    area.addEventListener("click", toggle);

    area.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggle();
        }
    });
}


/* Reusable Vertical Photo Scrolling */

function setupVerticalGallery(prefix, areaId, speed, prepareGroup) {
    const columns = [];

    ["left", "right"].forEach(side => {
        const track = document.getElementById(`${prefix}-${side}`);
        const group = track?.querySelector(".GalleryGroup");

        if (!track || !group || !group.querySelector("img")) {
            return;
        }

        // Prevent duplicate photo groups.
        track.querySelectorAll(
            '.GalleryGroup[aria-hidden="true"]'
        ).forEach(duplicate => {
            duplicate.remove();
        });

        const duplicate = group.cloneNode(true);
        duplicate.setAttribute("aria-hidden", "true");

        if (prepareGroup) {
            prepareGroup(group, false);
            prepareGroup(duplicate, true);
        } else {
            duplicate.querySelectorAll("img").forEach(img => {
                img.alt = "";
            });
        }

        track.appendChild(duplicate);
        track.classList.add("is-moving");

        columns.push({
            side,
            track,
            group,
            distance: 0
        });
    });

    if (!columns.length) return;

    let playing = true;
    let previousTime = null;

    setupGalleryControl(
        areaId,
        () => playing,
        value => {
            playing = value;
            previousTime = null;
        },
        prefix === "gallery"
            ? "automatic photo scrolling"
            : "customer feedback photo scrolling"
    );

    function animate(now) {
        if (previousTime === null) {
            previousTime = now;
        }

        const delta = Math.min(
            (now - previousTime) / 1000,
            0.05
        );

        previousTime = now;

        columns.forEach(column => {
            // Check the height again when images finish loading.
            const height = column.group.offsetHeight;

            if (height <= 0) return;

            // Keep the gallery automatically moving.
            // Clicking the photo area pauses or resumes it.
            if (playing && !document.hidden) {
                column.distance =
                    (column.distance + speed * delta) % height;
            }

            // Left moves upward; right moves downward.
            const y = column.side === "left"
                ? -column.distance
                : column.distance - height;

            column.track.style.transform =
                `translate3d(0, ${y.toFixed(2)}px, 0)`;
        });

        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
}


/* Team Gallery */

function setupGallery() {
    setupVerticalGallery(
        "gallery",
        "gallery-click-area",
        35
    );
}


/* Achievements Gallery */

function setupAchievements() {
    const track = document.getElementById("achievement-track");
    const group = track?.querySelector(".AchievementGroup");

    if (!track || !group || !group.querySelector("img")) {
        return;
    }

    const duplicate = group.cloneNode(true);
    duplicate.setAttribute("aria-hidden", "true");

    duplicate.querySelectorAll("img").forEach(img => {
        img.alt = "";
    });

    track.appendChild(duplicate);

    const speed = 28;
    let distance = 0;
    let playing = true;
    let previousTime = null;

    setupGalleryControl(
        "achievement-click-area",
        () => playing,
        value => {
            playing = value;
            previousTime = null;
        },
        "achievements photo scrolling"
    );

    function animate(now) {
        if (previousTime === null) {
            previousTime = now;
        }

        const delta = Math.min(now - previousTime, 100) / 1000;
        previousTime = now;

        const width = group.getBoundingClientRect().width;

        if (width > 0) {
            if (playing && !document.hidden) {
                distance =
                    (distance + speed * delta) % width;
            }

            track.style.transform =
                `translate3d(${-distance.toFixed(2)}px, 0, 0)`;
        }

        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
}


/* Customer Feedback Images */

function prepareFeedbackImages(group, duplicate) {
    group.querySelectorAll(".FeedbackPhoto").forEach(card => {
        const image = card.querySelector("img");

        if (!image) return;

        if (duplicate) {
            image.alt = "";
        }

        const placeholder = document.createElement("div");
        placeholder.className = "FeedbackPlaceholder";

        const symbol = document.createElement("span");
        symbol.className = "FeedbackPlaceholderSymbol";
        symbol.textContent = "“";

        const title = document.createElement("strong");
        title.textContent = "Add Customer Feedback";

        const filename = document.createElement("small");
        filename.textContent =
            image.getAttribute("src") || "";

        placeholder.append(symbol, title, filename);
        card.prepend(placeholder);

        function showImage() {
            image.hidden = false;
            card.classList.add("has-photo");
        }

        function showPlaceholder() {
            image.hidden = true;
            card.classList.remove("has-photo");
        }

        image.addEventListener("load", showImage);
        image.addEventListener("error", showPlaceholder);

        if (image.complete) {
            if (image.naturalWidth > 0) {
                showImage();
            } else {
                showPlaceholder();
            }
        } else {
            image.hidden = true;
        }
    });
}


/* Customer Feedback Gallery */

function setupFeedbackGallery() {
    setupVerticalGallery(
        "feedback",
        "feedback-click-area",
        25,
        prepareFeedbackImages
    );
}


/* Service Photo Slideshows */

function setupServiceSlideshows() {
    document.querySelectorAll(".ServicePhotos").forEach(box => {
        const images = [...box.querySelectorAll("img")];
        const counter = box.querySelector(".PhotoCounter");

        if (!images.length) return;

        let current = 0;

        function show() {
            images.forEach((image, index) => {
                image.classList.toggle(
                    "active",
                    index === current
                );
            });

            if (counter) {
                counter.textContent =
                    `${String(current + 1).padStart(2, "0")} / ` +
                    `${String(images.length).padStart(2, "0")}`;
            }
        }

        show();

        setInterval(() => {
            if (document.hidden || images.length < 2) {
                return;
            }

            current = (current + 1) % images.length;
            show();
        }, 5000);
    });
}


/* Smooth Navigation and Mouse-Wheel Scrolling */

function setupSmoothScroll() {
    const root = document.documentElement;
    const header = document.querySelector(".Header");

    // Use a single scrolling system.
    root.style.setProperty(
        "scroll-behavior",
        "auto",
        "important"
    );

    root.dataset.syeSmoothScroll = "active";

    let navigationFrame = 0;
    let wheelFrame = 0;
    let wheelTarget = window.scrollY;

    function limitScroll(y) {
        const maximum = Math.max(
            0,
            root.scrollHeight - window.innerHeight
        );

        return Math.min(
            maximum,
            Math.max(0, y)
        );
    }

    function stopNavigation() {
        if (navigationFrame) {
            cancelAnimationFrame(navigationFrame);
        }

        navigationFrame = 0;
    }

    function stopWheel() {
        if (wheelFrame) {
            cancelAnimationFrame(wheelFrame);
        }

        wheelFrame = 0;
        wheelTarget = window.scrollY;
    }

    function scrollToSection(id) {
        const section = document.getElementById(id);

        if (!section) return;

        stopNavigation();
        stopWheel();

        const headerHeight =
            header?.getBoundingClientRect().height || 0;

        const start = window.scrollY;

        const destination = id === "home"
            ? 0
            : limitScroll(
                start +
                section.getBoundingClientRect().top -
                headerHeight -
                12
            );

        const distance = destination - start;

        if (Math.abs(distance) < 2) return;

        const duration = Math.min(
            1300,
            Math.max(850, Math.abs(distance) * 0.36)
        );

        let startedAt = null;

        function step(time) {
            if (startedAt === null) {
                startedAt = time;
            }

            const t = Math.min(
                1,
                (time - startedAt) / duration
            );

            const eased = t < 0.5
                ? 4 * t * t * t
                : 1 - Math.pow(-2 * t + 2, 3) / 2;

            window.scrollTo({
                top: start + distance * eased,
                behavior: "instant"
            });

            if (t < 1) {
                navigationFrame = requestAnimationFrame(step);
            } else {
                navigationFrame = 0;

                window.scrollTo({
                    top: destination,
                    behavior: "instant"
                });
            }
        }

        navigationFrame = requestAnimationFrame(step);
    }


    /* Internal Navigation Links */

    document.addEventListener("click", event => {
        if (!(event.target instanceof Element)) return;

        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return;
        }

        const link = event.target.closest(
            'a[href^="#"]'
        );

        if (
            !link ||
            link.hasAttribute("download")
        ) {
            return;
        }

        const id = link.getAttribute("href").slice(1);

        if (
            !id ||
            !document.getElementById(id)
        ) {
            return;
        }

        event.preventDefault();

        scrollToSection(id);

        history.replaceState(
            null,
            "",
            `#${encodeURIComponent(id)}`
        );
    }, true);


    /* Scrollable Containers */

    function canScrollInside(element, amount) {
        for (
            let node = element;
            node && node !== document.body;
            node = node.parentElement
        ) {
            if (!(node instanceof Element)) continue;

            if (node.closest("[data-native-scroll]")) {
                return true;
            }

            const style = getComputedStyle(node);

            if (!/auto|scroll/.test(style.overflowY)) {
                continue;
            }

            const maximum =
                node.scrollHeight - node.clientHeight;

            if (maximum < 2) continue;

            if (amount < 0 && node.scrollTop > 1) {
                return true;
            }

            if (
                amount > 0 &&
                node.scrollTop < maximum - 1
            ) {
                return true;
            }
        }

        return false;
    }


    /* Smooth Mouse-Wheel Effect */

    function animateWheel() {
        const difference =
            wheelTarget - window.scrollY;

        if (Math.abs(difference) < 0.8) {
            window.scrollTo({
                top: wheelTarget,
                behavior: "instant"
            });

            wheelFrame = 0;
            return;
        }

        window.scrollTo({
            top: window.scrollY + difference * 0.16,
            behavior: "instant"
        });

        wheelFrame = requestAnimationFrame(
            animateWheel
        );
    }

    window.addEventListener("wheel", event => {
        if (
            event.ctrlKey ||
            event.metaKey ||
            !event.cancelable ||
            !(event.target instanceof Element)
        ) {
            return;
        }

        const multiplier = event.deltaMode === 1
            ? 18
            : event.deltaMode === 2
                ? window.innerHeight
                : 1;

        const delta = event.deltaY * multiplier;

        if (canScrollInside(event.target, delta)) {
            return;
        }

        if (
            event.deltaMode === 0 &&
            Math.abs(delta) < 35
        ) {
            stopNavigation();
            stopWheel();
            return;
        }

        event.preventDefault();
        stopNavigation();

        if (!wheelFrame) {
            wheelTarget = window.scrollY;
        }

        wheelTarget = limitScroll(
            wheelTarget +
            Math.max(-620, Math.min(620, delta))
        );

        if (!wheelFrame) {
            wheelFrame = requestAnimationFrame(
                animateWheel
            );
        }
    }, { passive: false });

    window.addEventListener(
        "touchstart",
        () => {
            stopNavigation();
            stopWheel();
        },
        { passive: true }
    );

    window.addEventListener("keydown", event => {
        if (
            [
                "ArrowUp",
                "ArrowDown",
                "PageUp",
                "PageDown",
                "Home",
                "End",
                " "
            ].includes(event.key)
        ) {
            stopNavigation();
            stopWheel();
        }
    });
}


/* Scroll Progress and Active Navigation */

function setupVisualEnhancements() {
    const header = document.querySelector(".Header");

    const progress = document.getElementById(
        "scroll-progress"
    );

    const navigationLinks = [
        ...document.querySelectorAll(
            '.Header nav a[href^="#"]'
        )
    ];

    const sections = navigationLinks
        .map(link =>
            document.getElementById(
                link.getAttribute("href").slice(1)
            )
        )
        .filter(Boolean);

    let scheduled = false;

    function updateScrollState() {
        scheduled = false;

        const position = window.scrollY;

        const maximum = Math.max(
            1,
            document.documentElement.scrollHeight -
            window.innerHeight
        );

        if (header) {
            header.classList.toggle(
                "is-scrolled",
                position > 25
            );
        }

        if (progress) {
            progress.style.width =
                `${Math.min(100, (position / maximum) * 100)}%`;
        }

        let current = sections[0];

        const offset =
            (header?.offsetHeight || 0) + 130;

        sections.forEach(section => {
            if (
                section.getBoundingClientRect().top <= offset
            ) {
                current = section;
            }
        });

        navigationLinks.forEach(link => {
            const active =
                current &&
                link.getAttribute("href") === `#${current.id}`;

            link.classList.toggle(
                "active",
                Boolean(active)
            );

            if (active) {
                link.setAttribute(
                    "aria-current",
                    "location"
                );
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    window.addEventListener("scroll", () => {
        if (!scheduled) {
            scheduled = true;
            requestAnimationFrame(
                updateScrollState
            );
        }
    }, { passive: true });

    window.addEventListener(
        "resize",
        updateScrollState,
        { passive: true }
    );

    updateScrollState();
}


/* Email Contact Form */

function setupMessageForm() {
    const form = document.getElementById(
        "customer-message-form"
    );

    const sendButton = document.getElementById(
        "customer-send-email"
    );

    const buttonText = sendButton?.querySelector(
        ".MessageSubmitText"
    );

    const status = document.getElementById(
        "customer-email-status"
    );

    if (
        !form ||
        !sendButton ||
        !buttonText ||
        !status
    ) {
        return;
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (!form.reportValidity()) return;

        status.className = "MessageStatus";
        status.textContent = "Sending your message...";

        sendButton.disabled = true;
        buttonText.textContent = "Sending...";

        try {
            const response = await fetch("sendmail.php", {
                method: "POST",
                body: new FormData(form),
                headers: {
                    "Accept": "application/json"
                }
            });

            const result = await response.json();

            if (
                !response.ok ||
                result.success !== true
            ) {
                throw new Error(
                    result.message ||
                    "Unable to send your message."
                );
            }

            status.classList.add(
                "MessageStatus--success"
            );

            status.textContent = result.message;

            form.reset();
        } catch (error) {
            status.classList.add(
                "MessageStatus--error"
            );

            status.textContent =
                error.message ||
                "Your message could not be sent. Please try again later.";
        } finally {
            sendButton.disabled = false;
            buttonText.textContent = "Send Message";
        }
    });
}


/* Mobile Navigation */

function setupMobileNavigation() {
    const toggle = document.getElementById(
        "mobile-nav-toggle"
    );

    const nav = document.getElementById(
        "primary-navigation"
    );

    if (!toggle || !nav) return;

    function setOpen(open) {
        toggle.setAttribute(
            "aria-expanded",
            String(open)
        );

        toggle.setAttribute(
            "aria-label",
            open
                ? "Close navigation menu"
                : "Open navigation menu"
        );

        nav.classList.toggle("is-open", open);
        toggle.classList.toggle("is-open", open);
    }

    toggle.addEventListener("click", () => {
        setOpen(
            toggle.getAttribute("aria-expanded") !== "true"
        );
    });

    nav.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", () => {
            setOpen(false);
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            setOpen(false);
        }
    });

    document.addEventListener("click", event => {
        if (
            !toggle.contains(event.target) &&
            !nav.contains(event.target)
        ) {
            setOpen(false);
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 1050) {
            setOpen(false);
        }
    }, { passive: true });
}


/* One-Time Scroll Animations */

function setupScrollReveals() {
    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (
        reduceMotion.matches ||
        !("IntersectionObserver" in window)
    ) {
        return;
    }

    const groups = [
        {
            selector: ".WelcomeLabel, .WelcomeContent h1, .WelcomeContent > p, .HeroActions, .HeroFeatures",
            from: "up",
            delay: 65
        },
        {
            selector: ".HeroVisual",
            from: "right"
        },
        {
            selector: "main section:not(#home) .SectionTitle > .SectionLabel, main section:not(#home) .SectionTitle > h2, main section:not(#home) .SectionTitle > p",
            from: "up",
            delay: 60
        },
        {
            selector: ".PurposeGrid > .PurposeCard, .ServiceContainer > .ServiceCard",
            from: "alternate",
            delay: 100
        },
        {
            selector: ".Gallery .GalleryContainer",
            from: "right"
        },
        {
            selector: ".Achievements .AchievementViewport",
            from: "up"
        },
        {
            selector: ".CustomerFeedback .GalleryContainer, .FeedbackNote",
            from: "up",
            delay: 70
        },
        {
            selector: ".ProcessContainer > .ProcessCard",
            from: "alternate",
            delay: 85
        },
        {
            selector: ".MessageIntro, .MessageForm",
            from: "alternate",
            delay: 85
        },
        {
            selector: ".MessageTopics > .MessageTopic",
            from: "left",
            delay: 60
        },
        {
            selector: ".MessageForm .MessageComposeHead, .MessageForm .MessageComposeTo, .MessageForm .MessageField, .MessageForm .MessageSubmit",
            from: "up",
            delay: 55
        },
        {
            selector: ".FooterContent > *, .FooterBottom",
            from: "up",
            delay: 70
        }
    ];

    const smallScreen = window.matchMedia(
        "(max-width: 760px)"
    ).matches;

    const targets = new Set();

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            entry.target.classList.add("sy-in-view");

            // Animate once without hiding again.
            observer.unobserve(entry.target);
        });
    }, {
        threshold: 0.01,
        rootMargin: "0px 0px -4% 0px"
    });

    groups.forEach(group => {
        document.querySelectorAll(group.selector).forEach(
            (element, index) => {
                if (targets.has(element)) return;

                targets.add(element);

                const direction = group.from === "alternate"
                    ? (index % 2 ? "right" : "left")
                    : group.from;

                const x = smallScreen
                    ? 0
                    : direction === "left"
                        ? -22
                        : direction === "right"
                            ? 22
                            : 0;

                element.style.setProperty(
                    "--reveal-x",
                    `${x}px`
                );

                element.style.setProperty(
                    "--reveal-delay",
                    `${Math.min(index * (group.delay || 0), 150)}ms`
                );

                const rect = element.getBoundingClientRect();

                // Don't flash elements already visible.
                if (
                    rect.top < window.innerHeight * 0.94
                ) {
                    return;
                }

                element.classList.add("sy-reveal");
                observer.observe(element);
            }
        );
    });
}


/* Start Website Functions */

function initializeWebsite() {
    if (window.__SYWebsiteInitialized) return;

    window.__SYWebsiteInitialized = true;

    const features = [
        ["Scroll animations", setupScrollReveals],
        ["Smooth navigation and mouse-wheel scrolling", setupSmoothScroll],
        ["Contact form", setupMessageForm],
        ["Mobile navigation", setupMobileNavigation],
        ["Team gallery", setupGallery],
        ["Achievements gallery", setupAchievements],
        ["Customer feedback gallery", setupFeedbackGallery],
        ["Service photo slideshows", setupServiceSlideshows],
        ["Scroll progress and active navigation", setupVisualEnhancements]
    ];

    features.forEach(([name, initialize]) => {
        try {
            initialize();
        } catch (error) {
            console.error(
                `Sonia Yu Enterprises: ${name} could not start.`,
                error
            );
        }
    });
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeWebsite,
        { once: true }
    );
} else {
    initializeWebsite();
}