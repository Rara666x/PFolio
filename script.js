const track = document.getElementById("track");
const panels = Array.from(document.querySelectorAll(".panel"));
const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
const progressFill = document.getElementById("progressFill");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

const isDesktop = () => window.innerWidth > 900;

let targetScroll = 0;
let isAnimating = false;

function animateHorizontalScroll() {
  const diff = targetScroll - track.scrollLeft;
  if (Math.abs(diff) > 0.5) {
    track.scrollLeft += diff * 0.14;
    requestAnimationFrame(animateHorizontalScroll);
  } else {
    track.scrollLeft = targetScroll;
    isAnimating = false;
  }
}

function scrollToPosition(x) {
  const maxScroll = track.scrollWidth - track.clientWidth;
  targetScroll = Math.max(0, Math.min(x, maxScroll));
  if (!isAnimating) {
    isAnimating = true;
    requestAnimationFrame(animateHorizontalScroll);
  }
}

// Convert vertical mouse wheel to smooth horizontal scroll on desktop
track.addEventListener(
  "wheel",
  (e) => {
    if (!isDesktop()) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      scrollToPosition(targetScroll + e.deltaY * 1.4);
    }
  },
  { passive: false }
);

// Keep targetScroll synced if user drags trackpad horizontally
track.addEventListener("scroll", () => {
  if (!isAnimating) {
    targetScroll = track.scrollLeft;
  }
  updateUI();
});

// Navbar click -> jump smoothly to panel
document.querySelectorAll("[data-slide]").forEach((link) => {
  link.addEventListener("click", (e) => {
    const index = Number(link.dataset.slide);
    if (isDesktop()) {
      e.preventDefault();
      scrollToPosition(index * window.innerWidth);
    }
  });
});

// Keyboard ArrowRight / ArrowLeft navigation
window.addEventListener("keydown", (e) => {
  if (!isDesktop()) return;
  if (["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;

  const currentIndex = Math.round(track.scrollLeft / window.innerWidth);
  if (e.key === "ArrowRight") {
    scrollToPosition((currentIndex + 1) * window.innerWidth);
  } else if (e.key === "ArrowLeft") {
    scrollToPosition((currentIndex - 1) * window.innerWidth);
  }
});

// Update progress bar and active nav link
function updateUI() {
  const maxScroll = track.scrollWidth - track.clientWidth;
  const percent = maxScroll > 0 ? (track.scrollLeft / maxScroll) * 100 : 0;
  progressFill.style.width = `${percent}%`;

  const activeIndex = Math.round(track.scrollLeft / window.innerWidth);
  navLinks.forEach((link, idx) => {
    link.classList.toggle("active", idx === activeIndex);
  });
}

// Re-align on window resize
window.addEventListener("resize", () => {
  if (isDesktop()) {
    const activeIndex = Math.round(track.scrollLeft / window.innerWidth);
    track.scrollLeft = activeIndex * window.innerWidth;
    targetScroll = track.scrollLeft;
    updateUI();
  }
});

// Basic Contact Form feedback
contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  formStatus.textContent = "Message ready — connect Formspree or Web3Forms to receive emails.";
  contactForm.reset();
});

updateUI();
