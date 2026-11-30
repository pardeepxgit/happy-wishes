"use strict";

(() => {
  /* ==========================================================================
     1. Configuration & Feedback Messages
     ========================================================================== */
  const OPTION_FEEDBACK = {
    "q1-opt1": "Wah! Aise hi hamesha ekdum badhiya aur khush rahiye, Aunty Ji! 😊",
    "q1-opt2": "Bahut badhiya! Aaj ka din aapke liye aur bhi zyada mast hone wala hai! 🎉",
    "q2-opt1": "Yay! Aapka birthday din aise hi khushiyon aur muskaan se bhara rahe! 🎂",
    "q2-opt2": "Bilkul! Aaj toh aap hi birthday queen aur VIP hain! 👑✨",
    "q3-opt1": "Full masti aur khoob hasi — sabse best birthday plan! 🥳",
    "q3-opt2": "Birthday aur cake ka combination toh hamesha unbeatable hota hai! 🍰",
    "q3-opt3": "Relax aur chill karna bhi ekdum royal birthday plan hai! 😎",
    "q4-opt1": "Classic choice! Chocolate cake ka swaad kabhi fail nahi hota! 🍫",
    "q4-opt2": "Sweet aur evergreen choice — ekdum elegant flavour! 🤍",
    "q4-opt3": "Haha, bilkul sahi kaha! Birthday par bas tasty cake hona chahiye! 😂🍰",
    "q5-opt1": "Aapke jeevan mein hamesha dher saari khushiyan bani rahein! ❤️",
    "q5-opt2": "Sabse sundar wish! Bhagwan aapko hamesha healthy aur fit rakhein! 🙏✨",
    "q5-opt3": "Dil se dua hai ki aapki har ek pyari wish poori ho jaye! 🥰"
  };

  const DEFAULT_FEEDBACK = "Bahut pyara answer hai, Aunty Ji! ✨";

  const MUSIC_LABELS = {
    play: "Play Birthday Music",
    pause: "Pause Birthday Music",
    replay: "Play Birthday Music Again"
  };

  const MUSIC_MESSAGES = {
    idle: "Tap play to start the birthday music.",
    playing: "Playing birthday music... Enjoy!",
    paused: "Music paused. Tap play anytime to continue.",
    ended: "Birthday music finished! Tap play to listen again.",
    blocked: "Please tap Play again or use the audio player below to start the music.",
    error: "Birthday music file couldn't be loaded right now. You can still enjoy the surprise!"
  };

  /* ==========================================================================
     2. Utility Helpers
     ========================================================================== */
  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function scrollToSection(element, blockPosition) {
    if (!element || typeof element.scrollIntoView !== "function") {
      return;
    }

    element.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: blockPosition || "start"
    });
  }

  /* ==========================================================================
     3. Birthday Music Controller
     ========================================================================== */
  function initBirthdayMusic() {
    const audio = document.getElementById("birthdayAudio");
    const toggleBtn = document.getElementById("musicToggleBtn");
    const statusEl = document.getElementById("musicStatus");

    if (!audio || !toggleBtn) {
      return;
    }

    let currentMusicState = "idle";

    function updateMusicUI(state, buttonText, statusText) {
      const isPlaying = state === "playing";
      currentMusicState = state;
      toggleBtn.textContent = buttonText;
      toggleBtn.setAttribute("aria-pressed", String(isPlaying));

      if (statusEl) {
        statusEl.textContent = statusText;
        statusEl.dataset.musicState = state;
      }
    }

    function handleAudioError() {
      if (currentMusicState === "error") {
        return;
      }

      updateMusicUI("error", MUSIC_LABELS.play, MUSIC_MESSAGES.error);
    }

    toggleBtn.addEventListener("click", () => {
      if (audio.paused || audio.ended) {
        if (currentMusicState === "error" || audio.error) {
          audio.load();
        }

        const playAttempt = audio.play();

        if (playAttempt && typeof playAttempt.catch === "function") {
          playAttempt.catch((error) => {
            const isBlocked = error && error.name === "NotAllowedError";

            if (isBlocked) {
              updateMusicUI("blocked", MUSIC_LABELS.play, MUSIC_MESSAGES.blocked);
            } else {
              handleAudioError();
            }
          });
        }
      } else {
        audio.pause();
      }
    });

    audio.addEventListener("play", () => {
      updateMusicUI("playing", MUSIC_LABELS.pause, MUSIC_MESSAGES.playing);
    });

    audio.addEventListener("pause", () => {
      if (!audio.ended && currentMusicState !== "error" && currentMusicState !== "blocked") {
        updateMusicUI("paused", MUSIC_LABELS.play, MUSIC_MESSAGES.paused);
      }
    });

    audio.addEventListener("ended", () => {
      updateMusicUI("ended", MUSIC_LABELS.replay, MUSIC_MESSAGES.ended);
    });

    audio.addEventListener("error", handleAudioError, true);

    updateMusicUI("idle", MUSIC_LABELS.play, MUSIC_MESSAGES.idle);
  }

  /* ==========================================================================
     4. Interactive Birthday Quiz & Surprise Controller
     ========================================================================== */
  function initBirthdayQuiz() {
    const quizSection = document.getElementById("quiz");
    const progressEl = document.getElementById("questionProgress");
    const questionCardContainer = document.getElementById("questionCard");
    const questionsList = document.getElementById("currentQuestion");
    const feedbackEl = document.getElementById("answerFeedback");
    const nextBtn = document.getElementById("nextQuestionBtn");
    const surpriseSection = document.getElementById("surprise");
    const surpriseLiveRegion = document.getElementById("surpriseLiveRegion");
    const replayBtn = document.getElementById("replayBtn");

    if (!questionsList || !nextBtn) {
      return;
    }

    const questionCards = Array.from(questionsList.querySelectorAll(".question-card"));
    const totalQuestions = questionCards.length;

    if (totalQuestions === 0) {
      return;
    }

    let currentIndex = 0;
    let hasAnsweredCurrent = false;
    let isQuizCompleted = false;

    function updateProgress(questionNumber) {
      if (!progressEl) {
        return;
      }

      progressEl.dataset.currentQuestion = String(questionNumber);
      progressEl.dataset.totalQuestions = String(totalQuestions);
      progressEl.textContent = "Question " + questionNumber + " of " + totalQuestions;
    }

    function setFeedback(message) {
      if (feedbackEl) {
        feedbackEl.textContent = message;
      }
    }

    function showQuestionAt(index) {
      questionCards.forEach((card, cardIndex) => {
        card.hidden = cardIndex !== index;
      });

      currentIndex = index;
      hasAnsweredCurrent = false;
      updateProgress(index + 1);
      setFeedback("");

      nextBtn.disabled = true;
      nextBtn.textContent = "Next Question";
    }

    function handleOptionSelection(optionBtn) {
      if (hasAnsweredCurrent || isQuizCompleted) {
        return;
      }

      const activeCard = questionCards[currentIndex];
      if (!activeCard || !activeCard.contains(optionBtn)) {
        return;
      }

      hasAnsweredCurrent = true;

      const cardOptions = activeCard.querySelectorAll(".option-btn");
      cardOptions.forEach((btn) => {
        const isSelected = btn === optionBtn;
        btn.setAttribute("aria-pressed", String(isSelected));
        btn.disabled = true;
      });

      const optionId = optionBtn.dataset.optionId || "";
      const feedbackMessage = OPTION_FEEDBACK[optionId] || DEFAULT_FEEDBACK;
      setFeedback(feedbackMessage);

      nextBtn.disabled = false;
      nextBtn.textContent =
        currentIndex === totalQuestions - 1
          ? "See Your Birthday Surprise 🎁"
          : "Next Question";
    }

    function revealSurprise() {
      isQuizCompleted = true;

      if (!surpriseSection) {
        setFeedback("Yay! Birthday Quiz Complete! 🎉 Happy Birthday, Aunty Ji! 🎂✨");
        nextBtn.disabled = true;
        nextBtn.textContent = "Quiz Complete 🎉";
        return;
      }

      if (quizSection) {
        quizSection.hidden = true;
      }

      surpriseSection.hidden = false;
      scrollToSection(surpriseSection, "start");

      if (surpriseLiveRegion) {
        surpriseLiveRegion.textContent =
          "Yay! Birthday quiz complete! Your final birthday surprise is now revealed.";
      }
    }

    function resetQuiz() {
      isQuizCompleted = false;

      if (surpriseSection) {
        surpriseSection.hidden = true;
      }

      if (surpriseLiveRegion) {
        surpriseLiveRegion.textContent = "";
      }

      if (quizSection) {
        quizSection.hidden = false;
      }

      questionCards.forEach((card) => {
        const options = card.querySelectorAll(".option-btn");
        options.forEach((btn) => {
          btn.disabled = false;
          btn.setAttribute("aria-pressed", "false");
        });
      });

      showQuestionAt(0);

      if (quizSection) {
        scrollToSection(quizSection, "start");
      }
    }

    questionsList.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const clickedOption = event.target.closest(".option-btn");
      if (!clickedOption) {
        return;
      }

      handleOptionSelection(clickedOption);
    });

    nextBtn.addEventListener("click", () => {
      if (!hasAnsweredCurrent || isQuizCompleted) {
        return;
      }

      if (currentIndex < totalQuestions - 1) {
        showQuestionAt(currentIndex + 1);

        if (questionCardContainer) {
          const rect = questionCardContainer.getBoundingClientRect();
          if (rect.top < 16 || rect.bottom > window.innerHeight) {
            scrollToSection(progressEl || questionCardContainer, "nearest");
          }
        }
      } else {
        revealSurprise();
      }
    });

    if (replayBtn) {
      replayBtn.addEventListener("click", resetQuiz);
    }

    showQuestionAt(0);
  }

  /* ==========================================================================
     5. Initialize Application
     ========================================================================== */
  function initHappyWishes() {
    initBirthdayMusic();
    initBirthdayQuiz();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHappyWishes, { once: true });
  } else {
    initHappyWishes();
  }
})();
