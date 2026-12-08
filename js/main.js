document.addEventListener("DOMContentLoaded", () => {
  const pad = (num) => String(num).padStart(2, "0");

  // 1. Aktuelles Jahr automatisch im Footer setzen
  const yearSpan = document.getElementById("year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // 2. Mobiles Navigationsmenü ein-/ausklappen
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".nav-link");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      navMenu.classList.toggle("active");
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("active");
      });
    });
  }

  // 2b. Header-Logo links oben einblenden, sobald Hero-Logo aus dem Sichtfeld scrollt
  const navBrand = document.getElementById("navBrand");
  const heroLogo = document.getElementById("heroLogo");

  if (navBrand && heroLogo) {
    const toggleHeaderLogo = () => {
      const rect = heroLogo.getBoundingClientRect();
      const isHeroLogoHidden = rect.bottom < 70;
      navBrand.classList.toggle("scrolled", isHeroLogoHidden);
    };

    toggleHeaderLogo();
    window.addEventListener("scroll", toggleHeaderLogo, { passive: true });
    window.addEventListener("resize", toggleHeaderLogo, { passive: true });
  }

  // 3. Ansichten-Umschalter (Interessierte vs. Mitglieder mit Passwort "HavannaCola")
  const MEMBER_PASSWORD = "HavannaCola";
  const STORAGE_KEY = "ao_member_authenticated";

  const btnGuestView = document.getElementById("btnGuestView");
  const btnMemberView = document.getElementById("btnMemberView");
  const memberElements = document.querySelectorAll(".member-only");

  const passwordModal = document.getElementById("passwordModal");
  const closePwModal = document.getElementById("closePwModal");
  const passwordForm = document.getElementById("passwordForm");
  const memberPasswordInput = document.getElementById("memberPasswordInput");
  const passwordError = document.getElementById("passwordError");

  const applyViewMode = (isMember) => {
    memberElements.forEach((el) => {
      el.classList.toggle("hidden", !isMember);
    });
    if (btnGuestView && btnMemberView) {
      btnGuestView.classList.toggle("active", !isMember);
      btnMemberView.classList.toggle("active", isMember);
    }
  };

  const openPasswordModal = () => {
    if (!passwordModal) return;
    passwordError.classList.add("hidden");
    memberPasswordInput.value = "";
    passwordModal.classList.remove("hidden");
    setTimeout(() => memberPasswordInput.focus(), 50);
  };

  const closePasswordModal = () => {
    if (!passwordModal) return;
    passwordModal.classList.add("hidden");
  };

  // Standardmäßig strikt im "Interessierte"-Modus starten, außer bereits eingeloggt
  const isAuthenticated = sessionStorage.getItem(STORAGE_KEY) === "true";
  applyViewMode(isAuthenticated);

  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("view") === "mitglieder" && !isAuthenticated) {
    openPasswordModal();
  }

  if (btnGuestView && btnMemberView) {
    btnGuestView.addEventListener("click", () => {
      sessionStorage.removeItem(STORAGE_KEY);
      applyViewMode(false);
      if (navMenu) navMenu.classList.remove("active");
    });

    btnMemberView.addEventListener("click", () => {
      if (navMenu) navMenu.classList.remove("active");
      if (sessionStorage.getItem(STORAGE_KEY) === "true") {
        applyViewMode(true);
      } else {
        openPasswordModal();
      }
    });
  }

  if (closePwModal) {
    closePwModal.addEventListener("click", closePasswordModal);
  }

  if (passwordModal) {
    passwordModal.addEventListener("click", (e) => {
      if (e.target === passwordModal) closePasswordModal();
    });
  }

  if (passwordForm) {
    passwordForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const entered = memberPasswordInput.value.trim();

      if (entered === MEMBER_PASSWORD) {
        sessionStorage.setItem(STORAGE_KEY, "true");
        applyViewMode(true);
        closePasswordModal();
      } else {
        passwordError.classList.remove("hidden");
        memberPasswordInput.select();
      }
    });
  }

  // 4. Mitglieder-To-Do-Liste
  const todoItems = document.querySelectorAll(".todo-item");
  todoItems.forEach((item) => {
    const id = item.dataset.todoId;
    const checkbox = item.querySelector(".todo-checkbox");
    if (!id || !checkbox) return;

    const saved = localStorage.getItem(`ao_todo_${id}`) === "true";
    checkbox.checked = saved;
    item.classList.toggle("completed", saved);

    checkbox.addEventListener("change", () => {
      const isChecked = checkbox.checked;
      item.classList.toggle("completed", isChecked);
      localStorage.setItem(`ao_todo_${id}`, String(isChecked));
    });
  });

  // 5. Lightbox für Highlight-Galerie
  const galleryCards = document.querySelectorAll(".gallery-card");
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const closeLightbox = document.getElementById("closeLightbox");

  galleryCards.forEach((card) => {
    card.addEventListener("click", () => {
      if (!lightboxModal || !lightboxImg) return;
      lightboxImg.src = card.dataset.full;
      lightboxImg.alt = card.dataset.caption || "";
      lightboxCaption.textContent = card.dataset.caption || "";
      lightboxModal.classList.remove("hidden");
    });
  });

  if (closeLightbox && lightboxModal) {
    closeLightbox.addEventListener("click", () => lightboxModal.classList.add("hidden"));
    lightboxModal.addEventListener("click", (e) => {
      if (e.target === lightboxModal) lightboxModal.classList.add("hidden");
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closePasswordModal();
      if (lightboxModal) lightboxModal.classList.add("hidden");
    }
  });

  // 6. Live-Countdown bis zum AO Faschingsball (30.01.2027, 20:00 Uhr)
  const countdownEl = document.getElementById("countdown");
  if (countdownEl) {
    const targetDate = new Date(countdownEl.dataset.target).getTime();
    const daysEl = document.getElementById("cd-days");
    const hoursEl = document.getElementById("cd-hours");
    const minutesEl = document.getElementById("cd-minutes");
    const secondsEl = document.getElementById("cd-seconds");

    const updateCountdown = () => {
      const now = Date.now();
      const distance = targetDate - now;

      if (distance <= 0) {
        countdownEl.innerHTML =
          '<div class="countdown-live-msg">Heute ist es soweit – Auf geht’s zum AO Faschingsball!</div>';
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((distance / (1000 * 60)) % 60);
      const seconds = Math.floor((distance / 1000) % 60);

      daysEl.textContent = days;
      hoursEl.textContent = pad(hours);
      minutesEl.textContent = pad(minutes);
      secondsEl.textContent = pad(seconds);
    };

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  // 7. Kalender-Download (.ics) für den AO Faschingsball
  const downloadIcsBtn = document.getElementById("downloadIcsBtn");
  if (downloadIcsBtn) {
    downloadIcsBtn.addEventListener("click", () => {
      const icsContent = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Assi Ornbau e.V.//Vereinskalender//DE",
        "BEGIN:VEVENT",
        "UID:ao-faschingsball-2027@ao-ornbau.de",
        "DTSTAMP:20261208T120000Z",
        "DTSTART:20270130T193000",
        "DTEND:20270131T030000",
        "SUMMARY:AO Faschingsball - Assi Ornbau e.V.",
        "LOCATION:Stadthalle Ornbau",
        "DESCRIPTION:Faschingsball des Assi Ornbau e.V. – Einlass ab 19:30 Uhr, Beginn 20:00 Uhr.",
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "AO-Faschingsball-2027.ics";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }

  // 8. Überraschung für Gründungsmitglieder (Progressive Unblur bis 24.12.2026, 22:30 Uhr)
  const surpriseCard = document.getElementById("surpriseCard");
  if (surpriseCard) {
    const startTime = new Date(surpriseCard.dataset.start).getTime();
    const targetTime = new Date(surpriseCard.dataset.target).getTime();
    const totalDuration = targetTime - startTime;

    const surpriseImage = document.getElementById("surpriseImage");
    const surpriseOverlay = document.getElementById("surpriseOverlay");
    const surpriseStatusText = document.getElementById("surpriseStatusText");
    const surprisePercent = document.getElementById("surprisePercent");
    const surpriseProgressFill = document.getElementById("surpriseProgressFill");

    const sDays = document.getElementById("s-days");
    const sHours = document.getElementById("s-hours");
    const sMinutes = document.getElementById("s-minutes");
    const sSeconds = document.getElementById("s-seconds");

    surpriseCard.addEventListener("contextmenu", (e) => e.preventDefault());

    const forceReveal = urlParams.get("reveal") === "1";

    const updateSurprise = () => {
      const now = Date.now();
      const remaining = targetTime - now;

      if (remaining <= 0 || forceReveal) {
        surpriseImage.style.filter = "blur(0px)";
        surpriseImage.style.transform = "scale(1)";
        surpriseOverlay.classList.add("hidden");
        surpriseStatusText.textContent = "Überraschung enthüllt – Frohe Weihnachten, Gründer!";
        surprisePercent.textContent = "100%";
        surpriseProgressFill.style.width = "100%";
        return;
      }

      const elapsed = Math.max(0, now - startTime);
      const progress = Math.min(1, elapsed / totalDuration);

      const maxBlur = 38;
      const currentBlur = maxBlur * Math.pow(1 - progress, 1.35);
      const currentScale = 1 + (currentBlur / maxBlur) * 0.14;

      surpriseImage.style.filter = `blur(${currentBlur.toFixed(2)}px)`;
      surpriseImage.style.transform = `scale(${currentScale.toFixed(3)})`;

      const percentRounded = Math.floor(progress * 100);
      surprisePercent.textContent = `${percentRounded}%`;
      surpriseProgressFill.style.width = `${(progress * 100).toFixed(1)}%`;

      const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
      const hours = Math.floor((remaining / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((remaining / (1000 * 60)) % 60);
      const seconds = Math.floor((remaining / 1000) % 60);

      sDays.textContent = days;
      sHours.textContent = pad(hours);
      sMinutes.textContent = pad(minutes);
      sSeconds.textContent = pad(seconds);
    };

    updateSurprise();
    setInterval(updateSurprise, 1000);
  }
});