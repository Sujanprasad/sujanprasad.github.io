/* ==========================================================================
   Sujan Prasad Panda — Portfolio Interactive Logic
   Pure Vanilla JavaScript (Zero Build Step, GitHub Pages Ready)
   ========================================================================== */

(() => {
  const EMAIL_ADDRESS = "sujanpanda049@gmail.com";
  const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL_ADDRESS}`;

  // 1. Dynamic Footer Year
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Sticky Navbar Scroll State
  const navbar = document.getElementById("navbar");
  const updateNavbar = () => {
    if (!navbar) return;
    navbar.classList.toggle("scrolled", window.scrollY > 16);
  };
  window.addEventListener("scroll", updateNavbar, { passive: true });
  updateNavbar();

  // 3. Mobile Drawer Menu Toggle
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const iconOpen = document.getElementById("menu-icon-open");
  const iconClose = document.getElementById("menu-icon-close");

  const setMobileOpen = (open) => {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
    if (iconOpen && iconClose) {
      iconOpen.style.display = open ? "none" : "block";
      iconClose.style.display = open ? "block" : "none";
    }
  };

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileMenu?.classList.contains("open") ?? false;
      setMobileOpen(!isOpen);
    });
  }

  document.querySelectorAll(".mobile-nav-link, .mobile-resume a").forEach((link) => {
    link.addEventListener("click", () => setMobileOpen(false));
  });

  // 4. Active Section Highlighting in Navigation
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = Array.from(
    document.querySelectorAll(".nav-link, .mobile-nav-link")
  );

  if (sections.length && "IntersectionObserver" in window) {
    const activeObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          const targetHref = `#${visible[0].target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === targetHref);
          });
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((section) => activeObserver.observe(section));
  }

  // 5. Smooth Scroll-Reveal Animations
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  if (reveals.length && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -28px 0px" }
    );

    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // 6. Contact Form Submission (FormSubmit.co -> sujanpanda049@gmail.com)
  const form = document.getElementById("contact-form");
  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const msgInput = document.getElementById("contact-message");
  const submitBtn = document.getElementById("contact-submit");
  const statusBox = document.getElementById("form-status");
  const mailtoFallback = document.getElementById("mailto-fallback");

  const showStatus = (type, text) => {
    if (!statusBox) return;
    statusBox.className = `form-status show ${type}`;
    statusBox.textContent = text;
  };

  const updateMailto = () => {
    if (!mailtoFallback) return;
    const name = nameInput?.value.trim() || "Visitor";
    const email = emailInput?.value.trim() || "";
    const msg = msgInput?.value.trim() || "";
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${msg}`);
    mailtoFallback.setAttribute(
      "href",
      `mailto:${EMAIL_ADDRESS}?subject=${subject}&body=${body}`
    );
  };

  [nameInput, emailInput, msgInput].forEach((input) => {
    input?.addEventListener("input", updateMailto);
  });

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = nameInput?.value.trim() || "";
      const email = emailInput?.value.trim() || "";
      const message = msgInput?.value.trim() || "";

      if (!name || !email || !message) {
        showStatus("error", "Please fill in your name, email address, and message.");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showStatus("error", "Please enter a valid email address.");
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      try {
        const res = await fetch(FORMSUBMIT_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            message,
            _subject: `Portfolio Message from ${name}`,
            _template: "table",
          }),
        });

        const data = await res.json().catch(() => ({}));
        const serverMsg = typeof data?.message === "string" ? data.message : "";

        if (serverMsg.toLowerCase().includes("activation")) {
          showStatus(
            "notice",
            `One-time activation email sent to ${EMAIL_ADDRESS} by FormSubmit. Click Activate once in your inbox, and future messages will arrive automatically.`
          );
          return;
        }

        if (!res.ok || data?.success === "false" || data?.success === false) {
          throw new Error(serverMsg || "Submission failed");
        }

        form.reset();
        updateMailto();
        showStatus(
          "success",
          `Message sent to ${EMAIL_ADDRESS}. Thank you for reaching out!`
        );
      } catch {
        updateMailto();
        showStatus(
          "error",
          `Could not reach the email forwarding service right now. Please use "Or open in email app" to email ${EMAIL_ADDRESS} directly.`
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML =
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg> Send Message';
        }
      }
    });
  }
})();
