const PROGRAM_DETAILS = {
  "New Year's Eve Dinner": {
    desc: "New Year's Eve Dinner (31st Dec 2026) & New Year's Day Dinner Buffet (1st Jan 2027) • Priced at INR 1,999++ • Live Music by a Two-Piece Band.",
    themeClass: "theme-nye",
    endDate: "2027-01-01",
    code: "NYE"
  },
  "Chef's Signature Feast": {
    desc: "1st–31st December 2026 (Every Friday, Saturday & Sunday) • Signature dishes inspired by traditional recipes & coastal flavours.",
    themeClass: "theme-signature",
    endDate: "2026-12-31",
    code: "SIG"
  },
  "Nasrani Sadhya": {
    desc: "Grand Christmas Nasrani Sadhya available till tomorrow, 25th December 2026. Enquiries: 0484 619 5548 / 87146 72918.",
    themeClass: "theme-nasrani",
    endDate: "2026-12-25",
    code: "NAS"
  }
};

// Dismiss jumping-fish preloader smoothly after 2 seconds
window.addEventListener("load", () => {
  const loader = document.getElementById("pageLoader");
  if (!loader) return;
  setTimeout(() => {
    loader.classList.add("is-hidden");
  }, 2000);
});

document.addEventListener("DOMContentLoaded", () => {
  const formCardWrap = document.getElementById("formCardWrap");
  const confirmationCard = document.getElementById("confirmationCard");
  const newBookingBtn = document.getElementById("newBookingBtn");

  const summaryTitle = document.getElementById("summaryProgramTitle");
  const summaryDesc = document.getElementById("summaryProgramDesc");
  const mobileSelectedProgram = document.getElementById("mobileSelectedProgram");

  const programCards = document.querySelectorAll(".program-card");
  const selectButtons = document.querySelectorAll("[data-select-program]");
  const tabButtons = document.querySelectorAll("[data-form-tab]");
  const programForms = document.querySelectorAll("[data-program-form]");

  const now = new Date();
  const todayISO = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");

  function isProgramExpired(programName) {
    const endDate = PROGRAM_DETAILS[programName]?.endDate;
    return Boolean(endDate && todayISO > endDate);
  }

  document.querySelectorAll('input[type="date"]').forEach((input) => {
    input.min = todayISO;
    if (!input.value || input.value < todayISO) {
      input.value = input.max && todayISO > input.max ? input.max : todayISO;
    }
  });

  // Disable expired programs automatically once their end date passes
  Object.keys(PROGRAM_DETAILS).forEach((programName) => {
    if (!isProgramExpired(programName)) return;

    const card = document.querySelector(`.program-card[data-program="${programName}"]`);
    if (card) {
      card.classList.add("is-expired");
      const badge = card.querySelector(".program-badge");
      if (badge) badge.textContent = "Program Ended";
      const cta = card.querySelector(".select-program-cta");
      if (cta) {
        cta.disabled = true;
        cta.textContent = "Booking Closed";
      }
    }

    document.querySelectorAll(`.quick-program-btn[data-select-program="${programName}"]`).forEach((btn) => {
      btn.classList.add("is-expired");
      btn.disabled = true;
      const meta = btn.querySelector(".qp-meta");
      if (meta) meta.textContent = "Ended";
    });

    const tab = document.querySelector(`.form-tab-btn[data-form-tab="${programName}"]`);
    if (tab) {
      tab.classList.add("is-expired");
      tab.disabled = true;
      const small = tab.querySelector("small");
      if (small) small.textContent = "Ended";
    }

    document.querySelectorAll(`.mobile-cat-pill[data-select-program="${programName}"]`).forEach((pill) => {
      pill.classList.add("is-expired");
      pill.disabled = true;
    });

    const formEl = document.querySelector(`[data-program-form="${programName}"]`);
    if (formEl) {
      formEl.querySelectorAll("input, select, textarea, button").forEach((el) => {
        el.disabled = true;
      });
      const submitBtn = formEl.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.textContent = "Program Ended";
    }
  });

  // If Dec 31 has passed but Jan 1 is still active, disable the Dec 31 option in NYE form
  if (todayISO > "2026-12-31" && todayISO <= "2027-01-01") {
    const nyeEdition = document.getElementById("nye-edition");
    if (nyeEdition && nyeEdition.options.length > 1) {
      nyeEdition.options[0].disabled = true;
      nyeEdition.selectedIndex = 1;
    }
  }

  let activeProgram =
    Object.keys(PROGRAM_DETAILS).find((name) => !isProgramExpired(name)) || "New Year's Eve Dinner";

  function switchProgramForm(programName, shouldScroll = false) {
    if (isProgramExpired(programName)) return;
    const info = PROGRAM_DETAILS[programName];
    if (!info) return;

    activeProgram = programName;

    // Update form card theme class (triggers inside-form animations)
    formCardWrap.classList.remove("theme-nye", "theme-signature", "theme-nasrani");
    formCardWrap.classList.add(info.themeClass);

    // Update summary & mobile sticky bar
    summaryTitle.textContent = programName;
    summaryDesc.textContent = info.desc;
    if (mobileSelectedProgram) {
      mobileSelectedProgram.textContent = programName;
    }

    // Highlight matching program card
    programCards.forEach((card) => {
      card.classList.toggle("is-selected", card.dataset.program === programName);
    });

    // Update form tabs
    tabButtons.forEach((tab) => {
      const isMatch = tab.getAttribute("data-form-tab") === programName;
      tab.classList.toggle("is-active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
    });

    // Update mobile quick-switch category pills
    document.querySelectorAll(".mobile-cat-pill").forEach((pill) => {
      pill.classList.toggle("is-active", pill.getAttribute("data-select-program") === programName);
    });

    // Show only the matching separate form & hide confirmation
    confirmationCard.classList.add("hidden");
    programForms.forEach((formEl) => {
      const isMatch = formEl.getAttribute("data-program-form") === programName;
      formEl.classList.toggle("hidden", !isMatch);
      formEl.classList.toggle("is-active", isMatch);
    });

    if (shouldScroll) {
      document.getElementById("reserve").scrollIntoView({ behavior: "smooth" });
    }
  }

  // Initialize default active program form
  switchProgramForm(activeProgram, false);

  // Tab clicks inside reservation card
  tabButtons.forEach((tab) => {
    tab.addEventListener("click", () => {
      switchProgramForm(tab.getAttribute("data-form-tab"), false);
    });
  });

  // Hero quick-select & Program card CTAs
  selectButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      switchProgramForm(btn.getAttribute("data-select-program"), true);
    });
  });

  // Independent validation & submission for each of the 3 forms
  programForms.forEach((formEl) => {
    formEl.addEventListener("submit", (e) => {
      e.preventDefault();

      const programName = formEl.getAttribute("data-program-form");
      const clearFieldErrors = () => {
        formEl.querySelectorAll(".field-error").forEach((el) => {
          el.textContent = "";
        });
      };
      const setFieldError = (fieldName, msg) => {
        const el = formEl.querySelector(`[data-error-for="${fieldName}"]`);
        if (el) el.textContent = msg;
      };

      clearFieldErrors();

      const fullName = formEl.querySelector('[name="fullName"]').value.trim();
      const phone = formEl.querySelector('[name="phone"]').value.trim();
      const email = formEl.querySelector('[name="email"]').value.trim();
      const guests = formEl.querySelector('[name="guests"]').value;
      const seating = formEl.querySelector('[name="seating"]').value;
      const consent = formEl.querySelector('[name="consent"]').checked;

      const editionSelect = formEl.querySelector('[name="edition"]');
      const dateField = formEl.querySelector('[name="date"]');
      const dateValue = editionSelect ? editionSelect.value : dateField ? dateField.value : "";

      let valid = true;

      if (fullName.length < 2) {
        setFieldError("fullName", "Please enter your full name.");
        valid = false;
      }

      if (phone.replace(/\D/g, "").length < 8) {
        setFieldError("phone", "Please enter a valid phone or WhatsApp number.");
        valid = false;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError("email", "Please enter a valid email address.");
        valid = false;
      }

      if (!guests) {
        setFieldError("guests", "Please select party size.");
        valid = false;
      }

      if (dateField && !dateField.value) {
        setFieldError("date", "Please choose a preferred date.");
        valid = false;
      }

      if (!consent) {
        setFieldError("consent", "Please confirm contact permission to proceed.");
        valid = false;
      }

      if (!valid) return;

      const code = PROGRAM_DETAILS[programName]?.code || "RES";
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const refId = `MEEN-${code}-${randomNum}`;

      document.getElementById("confirmName").textContent = fullName;
      document.getElementById("confirmProgram").textContent = programName;
      document.getElementById("confirmRef").textContent = refId;
      document.getElementById("confirmProgramDetail").textContent = programName;
      document.getElementById("confirmDateSeating").textContent = `${dateValue} • ${seating}`;
      document.getElementById("confirmGuests").textContent = `${guests} ${guests === "1" ? "Guest" : "Guests"}`;
      document.getElementById("confirmContact").textContent = `${phone} (${email})`;

      formEl.classList.add("hidden");
      confirmationCard.classList.remove("hidden");
      confirmationCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });

  newBookingBtn.addEventListener("click", () => {
    const activeForm = document.querySelector(`[data-program-form="${activeProgram}"]`);
    if (activeForm) {
      activeForm.reset();
      const consentBox = activeForm.querySelector('[name="consent"]');
      if (consentBox) consentBox.checked = true;
      const dateInput = activeForm.querySelector('input[type="date"]');
      if (dateInput) dateInput.value = todayISO;
    }
    switchProgramForm(activeProgram, false);
  });
});
