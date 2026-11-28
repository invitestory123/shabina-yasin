(function () {
  "use strict";

  // Paste your deployed Google Apps Script Web App URL here to auto-log RSVPs into Google Sheets.
  var GOOGLE_SHEETS_WEBHOOK_URL = "";

  // Target Nikah timestamp: 18 March 2027, 09:00 PM IST (UTC+05:30)
  var TARGET_TIME = new Date("2027-03-18T21:00:00+05:30").getTime();

  // Optional personalized guest name via ?guest=Name
  var params = new URLSearchParams(window.location.search);
  var guestParam = (params.get("guest") || "").trim();
  if (guestParam) {
    var guestDisplay = document.getElementById("inv-guest-name");
    var rsvpNameInput = document.getElementById("rsvp-name");
    if (guestDisplay) guestDisplay.textContent = guestParam;
    if (rsvpNameInput) rsvpNameInput.value = guestParam;
  }

  // Background Music Controls
  var audio = document.getElementById("bgm-audio");
  var musicBtn = document.getElementById("music-btn");
  var iconOff = document.getElementById("music-icon-off");
  var iconOn = document.getElementById("music-icon-on");
  var userWantsMusic = true;
  var isPlaying = false;

  function updateMusicUI(playing) {
    isPlaying = playing;
    if (!musicBtn) return;
    musicBtn.classList.toggle("sy-music-on", playing);
    musicBtn.setAttribute("aria-label", playing ? "Turn music off" : "Turn music on");
    musicBtn.setAttribute("title", playing ? "Turn music off" : "Turn music on");
    if (iconOff) iconOff.style.display = playing ? "none" : "block";
    if (iconOn) iconOn.style.display = playing ? "block" : "none";
  }

  function tryStartMusic() {
    if (!audio || isPlaying || !userWantsMusic) return;
    var p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(function () {
        updateMusicUI(true);
      }).catch(function () {});
    }
  }

  if (musicBtn && audio) {
    musicBtn.addEventListener("click", function () {
      if (isPlaying) {
        userWantsMusic = false;
        audio.pause();
        updateMusicUI(false);
      } else {
        userWantsMusic = true;
        audio.play().then(function () {
          updateMusicUI(true);
        }).catch(function () {});
      }
    });
  }

  // Opening Envelope Gate
  var gate = document.getElementById("gate");
  var gateBtn = document.getElementById("gate-env-btn");
  var gateClosed = document.getElementById("gate-env-closed");
  var gateOpen = document.getElementById("gate-env-open");
  var gateSalam = document.getElementById("gate-salam");
  var gateEyebrow = document.getElementById("gate-eyebrow");
  var gateHint = document.getElementById("gate-hint");
  var gateState = "idle";
  var prevBodyOverflow = document.body.style.overflow;

  if (gate) {
    document.body.style.overflow = "hidden";
    setTimeout(function () {
      if (gateState === "idle" && gateHint) {
        gateHint.style.opacity = "1";
      }
    }, 850);
  }

  if (gateBtn && gate) {
    gateBtn.addEventListener("click", function () {
      if (gateState !== "idle") return;
      gateState = "opening";
      gateBtn.disabled = true;

      tryStartMusic();

      if (gateClosed) gateClosed.style.opacity = "0";
      if (gateOpen) gateOpen.style.opacity = "1";
      if (gateSalam) gateSalam.style.opacity = "0";
      if (gateEyebrow) gateEyebrow.style.opacity = "0";
      if (gateHint) gateHint.style.opacity = "0";

      setTimeout(function () {
        gateState = "leaving";
        gate.classList.add("sy-gate-leaving");
        setTimeout(function () {
          gate.classList.add("sy-gate-hidden");
          document.body.style.overflow = prevBodyOverflow || "";
        }, 620);
      }, 1550);
    });
  }

  // Live Countdown
  var cdGrid = document.getElementById("countdown-grid");
  var cdDays = document.getElementById("cd-days");
  var cdHours = document.getElementById("cd-hours");
  var cdMins = document.getElementById("cd-mins");
  var cdSecs = document.getElementById("cd-secs");

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function updateCountdown() {
    var diff = TARGET_TIME - Date.now();
    if (diff <= 0) {
      if (cdGrid) {
        cdGrid.innerHTML = '<p class="sy-count-done">Today is the day!</p>';
      }
      return;
    }
    var d = Math.floor(diff / 86400000);
    var h = Math.floor((diff % 86400000) / 3600000);
    var m = Math.floor((diff % 3600000) / 60000);
    var s = Math.floor((diff % 60000) / 1000);
    if (cdDays) cdDays.textContent = pad2(d);
    if (cdHours) cdHours.textContent = pad2(h);
    if (cdMins) cdMins.textContent = pad2(m);
    if (cdSecs) cdSecs.textContent = pad2(s);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Add to Calendar
  var calWidget = document.getElementById("cal-widget");
  var calTrigger = document.getElementById("cal-trigger");
  var calSub = document.getElementById("cal-sub");
  var calGoogleNikah = document.getElementById("cal-google-nikah");
  var calGoogleHaldi = document.getElementById("cal-google-haldi");
  var calIcsBtn = document.getElementById("cal-ics-btn");

  if (calGoogleNikah) {
    var nikahParams = new URLSearchParams({
      action: "TEMPLATE",
      text: "Shabina Faiz & Md. Yasin Khan — Nikah & Wedding Reception",
      dates: "20270318T200000/20270318T233000",
      ctz: "Asia/Kolkata",
      location: "The Royal Bihar Hotel, Nearby AIIMS, Khagual Road, Patna",
      details: "Guest Welcome at 08:00 PM, Baraat Arrival at 08:30 PM, Nikah Ceremony at 09:00 PM, Dinner at 09:30 PM."
    });
    calGoogleNikah.href = "https://calendar.google.com/calendar/render?" + nikahParams.toString();
  }

  if (calGoogleHaldi) {
    var haldiParams = new URLSearchParams({
      action: "TEMPLATE",
      text: "Shabina Faiz & Md. Yasin Khan — Haldi & Mehndi",
      dates: "20270317T193000/20270317T223000",
      ctz: "Asia/Kolkata",
      location: "Maryam Enclave, Flat-204, Sadar Colony, Phulwarisharif, Patna 801505",
      details: "Haldi & Mehndi celebration for Shabina Faiz & Md. Yasin Khan."
    });
    calGoogleHaldi.href = "https://calendar.google.com/calendar/render?" + haldiParams.toString();
  }

  function downloadBothEventsIcs() {
    var ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//ShabinaAndYasin//WeddingInvitation//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:shabina-yasin-haldi-20270317@wedding",
      "DTSTAMP:20270101T000000Z",
      "DTSTART;TZID=Asia/Kolkata:20270317T193000",
      "DTEND;TZID=Asia/Kolkata:20270317T223000",
      "SUMMARY:Shabina Faiz & Md. Yasin Khan - Haldi & Mehndi",
      "LOCATION:Maryam Enclave\\, Flat-204\\, Sadar Colony\\, Phulwarisharif\\, Patna 801505",
      "DESCRIPTION:Haldi & Mehndi ceremony for Shabina Faiz & Md. Yasin Khan.",
      "END:VEVENT",
      "BEGIN:VEVENT",
      "UID:shabina-yasin-nikah-20270318@wedding",
      "DTSTAMP:20270101T000000Z",
      "DTSTART;TZID=Asia/Kolkata:20270318T200000",
      "DTEND;TZID=Asia/Kolkata:20270318T233000",
      "SUMMARY:Shabina Faiz & Md. Yasin Khan - Nikah & Wedding Reception",
      "LOCATION:The Royal Bihar Hotel\\, Nearby AIIMS\\, Khagual Road\\, Patna",
      "DESCRIPTION:Guest Welcome 8:00 PM\\, Baraat 8:30 PM\\, Nikah 9:00 PM\\, Dinner 9:30 PM.",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "shabina-yasin-wedding.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function setCalOpen(open) {
    if (!calWidget || !calTrigger) return;
    calWidget.classList.toggle("sy-cal-open", open);
    calTrigger.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (calTrigger && calWidget) {
    calTrigger.addEventListener("click", function () {
      setCalOpen(!calWidget.classList.contains("sy-cal-open"));
    });

    document.addEventListener("click", function (e) {
      if (!calWidget.contains(e.target)) {
        setCalOpen(false);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setCalOpen(false);
    });
  }

  if (calIcsBtn) {
    calIcsBtn.addEventListener("click", function () {
      downloadBothEventsIcs();
      setCalOpen(false);
      if (calSub) {
        calSub.textContent = "Saving the date to your calendar…";
        setTimeout(function () {
          calSub.textContent = "Save the date to your calendar";
        }, 3000);
      }
    });
  }

  // Bottom Navigation & Active Section Tracking
  var navButtons = document.querySelectorAll(".sy-nav-item");
  navButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("data-target");
      var el = targetId ? document.getElementById(targetId) : null;
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  if ("IntersectionObserver" in window) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var activeId = entry.target.id;
            navButtons.forEach(function (btn) {
              btn.classList.toggle("sy-active", btn.getAttribute("data-target") === activeId);
            });
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    ["sy-home", "sy-events", "sy-venue", "sy-rsvp"].forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) navObserver.observe(sec);
    });

    // Scroll-reveal animation
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var vh = window.innerHeight;
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("sy-in");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -5% 0px" }
      );

      var revealSelector = [
        ".sy-sec-eyebrow",
        ".sy-sec-title",
        ".sy-sec-rule",
        ".sy-card",
        ".sy-count-cell",
        ".sy-invcard",
        ".sy-cal",
        ".sy-contact",
        ".sy-footer-msg",
        ".sy-contacts-eyebrow",
        ".sy-jazak-ar",
        ".sy-jazak",
        ".sy-footer-mark",
        ".sy-sched-row"
      ].join(",");

      document.querySelectorAll(revealSelector).forEach(function (el) {
        if (!el.classList.contains("sy-schedule-card") && el.getBoundingClientRect().top >= 0.85 * vh) {
          el.classList.add("sy-reveal");
          revealObserver.observe(el);
        }
      });
    }
  }

  // RSVP Form -> Google Sheets Integration
  var rsvpForm = document.getElementById("rsvp-form");
  var rsvpThanks = document.getElementById("rsvp-thanks");
  var rsvpThanksMsg = document.getElementById("rsvp-thanks-msg");
  var rsvpName = document.getElementById("rsvp-name");
  var rsvpPhone = document.getElementById("rsvp-phone");
  var btnAccept = document.getElementById("btn-accept");
  var btnDecline = document.getElementById("btn-decline");
  var guestsField = document.getElementById("guests-field");
  var eventsField = document.getElementById("events-field");
  var guestMinus = document.getElementById("guest-minus");
  var guestPlus = document.getElementById("guest-plus");
  var guestCountEl = document.getElementById("guest-count");
  var evtHaldi = document.getElementById("evt-haldi");
  var evtNikah = document.getElementById("evt-nikah");
  var rsvpErr = document.getElementById("rsvp-err");
  var rsvpSubmit = document.getElementById("rsvp-submit");

  var attendance = null;
  var guestCount = 1;
  var submitting = false;

  function showRsvpError(msg) {
    if (!rsvpErr) return;
    if (!msg) {
      rsvpErr.style.display = "none";
      rsvpErr.textContent = "";
    } else {
      rsvpErr.textContent = msg;
      rsvpErr.style.display = "block";
    }
  }

  function setAttendance(choice) {
    attendance = choice;
    showRsvpError("");
    if (btnAccept) btnAccept.classList.toggle("on", choice === "yes");
    if (btnDecline) btnDecline.classList.toggle("on", choice === "no");
    if (guestsField) guestsField.classList.toggle("sy-field-hidden", choice !== "yes");
    if (eventsField) eventsField.classList.toggle("sy-field-hidden", choice !== "yes");
  }

  if (btnAccept) {
    btnAccept.addEventListener("click", function () {
      setAttendance("yes");
    });
  }

  if (btnDecline) {
    btnDecline.addEventListener("click", function () {
      setAttendance("no");
    });
  }

  if (guestMinus && guestCountEl) {
    guestMinus.addEventListener("click", function () {
      guestCount = Math.max(1, guestCount - 1);
      guestCountEl.textContent = String(guestCount);
    });
  }

  if (guestPlus && guestCountEl) {
    guestPlus.addEventListener("click", function () {
      guestCount = Math.min(20, guestCount + 1);
      guestCountEl.textContent = String(guestCount);
    });
  }

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (submitting) return;

      var name = rsvpName ? rsvpName.value.trim() : "";
      var phone = rsvpPhone ? rsvpPhone.value.trim() : "";

      if (!name) {
        showRsvpError("Please enter your name.");
        return;
      }
      if (!attendance) {
        showRsvpError("Please let us know if you can attend.");
        return;
      }

      var eventsList = [];
      if (attendance === "yes") {
        if (evtHaldi && evtHaldi.checked) eventsList.push("Haldi & Mehndi (17 Mar)");
        if (evtNikah && evtNikah.checked) eventsList.push("Nikah (18 Mar)");
        if (eventsList.length === 0) {
          showRsvpError("Please select at least one event you plan to attend.");
          return;
        }
      }

      var payload = {
        timestamp: new Date().toISOString(),
        name: name,
        phone: phone,
        status: attendance === "yes" ? "ACCEPTED" : "DECLINED",
        guests: attendance === "yes" ? guestCount : 0,
        events: attendance === "yes" ? eventsList.join(", ") : "None"
      };

      submitting = true;
      showRsvpError("");
      if (rsvpSubmit) {
        rsvpSubmit.disabled = true;
        rsvpSubmit.textContent = "Sending...";
      }

      function finishSubmit() {
        submitting = false;
        if (rsvpSubmit) {
          rsvpSubmit.disabled = false;
          rsvpSubmit.textContent = "Send RSVP";
        }
        try {
          var existing = JSON.parse(localStorage.getItem("sy_rsvp_responses") || "[]");
          existing.push(payload);
          localStorage.setItem("sy_rsvp_responses", JSON.stringify(existing));
        } catch (err) {}

        rsvpForm.style.display = "none";
        if (rsvpThanks) rsvpThanks.style.display = "flex";
        if (rsvpThanksMsg) {
          rsvpThanksMsg.textContent =
            attendance === "no"
              ? "We're so sorry you can't join us. Thank you for letting us know."
              : "Your reply has been received. We can't wait to celebrate with you, Insha Allah!";
        }
      }

      if (GOOGLE_SHEETS_WEBHOOK_URL) {
        fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        })
          .then(finishSubmit)
          .catch(function () {
            submitting = false;
            if (rsvpSubmit) {
              rsvpSubmit.disabled = false;
              rsvpSubmit.textContent = "Send RSVP";
            }
            showRsvpError("Network error - please try again.");
          });
      } else {
        finishSubmit();
      }
    });
  }
})();
