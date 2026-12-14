// ===== Mobile menu =====
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");

menuToggle.addEventListener("click", () => {
  nav.classList.toggle("open");
  menuToggle.classList.toggle("open");
});

// Close the menu when a link is clicked
document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.classList.remove("open");
  });
});

// ===== Sticky header, back-to-top button & active nav link =====
const header = document.getElementById("header");
const toTop = document.getElementById("toTop");
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

window.addEventListener("scroll", () => {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 50);
  toTop.classList.toggle("show", y > 500);

  let current = "home";
  sections.forEach((section) => {
    if (y >= section.offsetTop - 120) current = section.id;
  });
  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === "#" + current);
  });
});

toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ===== Scroll reveal animation =====
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// ===== Animated counters =====
const counters = document.querySelectorAll(".counter");

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.target);
      const duration = 1800;
      const start = performance.now();

      function update(now) {
        const progress = Math.min((now - start) / duration, 1);
        el.textContent = Math.floor(progress * target).toLocaleString("en-US");
        if (progress < 1) requestAnimationFrame(update);
      }
      requestAnimationFrame(update);
      counterObserver.unobserve(el);
    });
  },
  { threshold: 0.5 }
);
counters.forEach((c) => counterObserver.observe(c));

// ===== Shipment tracking (demo data) =====
const shipments = {
  "RL-1001": { from: "Warsaw", to: "Berlin", method: "Road Freight", status: "In Transit", step: 2, eta: "2 days" },
  "RL-2002": { from: "Istanbul", to: "Rotterdam", method: "Sea Freight", status: "At Customs", step: 3, eta: "4 days" },
  "RL-3003": { from: "London", to: "New York", method: "Air Freight", status: "Delivered", step: 4, eta: "Delivered" },
};
const stepNames = ["Order Placed", "Picked Up", "In Transit", "Customs", "Delivered"];

document.getElementById("trackForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const code = document.getElementById("trackInput").value.trim().toUpperCase();
  const result = document.getElementById("trackResult");
  const data = shipments[code];

  if (!data) {
    result.innerHTML = `<p class="error">No shipment found for "${escapeHtml(code)}". Please check your tracking number.</p>`;
    return;
  }

  const percent = (data.step / (stepNames.length - 1)) * 100;
  result.innerHTML = `
    <h4>Shipment ${code} — ${data.status}</h4>
    <p><b>Route:</b> ${data.from} → ${data.to} &nbsp;|&nbsp; <b>Method:</b> ${data.method} &nbsp;|&nbsp; <b>ETA:</b> ${data.eta}</p>
    <div class="progress"><div style="width:0%"></div></div>
    <div class="progress-labels">${stepNames.map((s) => `<span>${s}</span>`).join("")}</div>
  `;
  // Animate the progress bar
  setTimeout(() => (result.querySelector(".progress div").style.width = percent + "%"), 50);
});

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ===== Testimonials slider =====
const slides = document.getElementById("slides");
const dotsWrap = document.getElementById("dots");
const slideCount = slides.children.length;
let currentSlide = 0;

for (let i = 0; i < slideCount; i++) {
  const dot = document.createElement("span");
  dot.addEventListener("click", () => goToSlide(i));
  dotsWrap.appendChild(dot);
}

function goToSlide(index) {
  currentSlide = (index + slideCount) % slideCount;
  slides.style.transform = `translateX(-${currentSlide * 100}%)`;
  [...dotsWrap.children].forEach((d, i) => d.classList.toggle("active", i === currentSlide));
}

document.getElementById("prevSlide").addEventListener("click", () => goToSlide(currentSlide - 1));
document.getElementById("nextSlide").addEventListener("click", () => goToSlide(currentSlide + 1));
setInterval(() => goToSlide(currentSlide + 1), 6000);
goToSlide(0);

// ===== Quote calculator =====
const rates = { road: 0.0009, sea: 0.0005, air: 0.0035 }; // € per kg per km
const baseFee = { road: 50, sea: 120, air: 90 };

document.getElementById("quoteForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const method = document.getElementById("method").value;
  const weight = Number(document.getElementById("weight").value);
  const distance = Number(document.getElementById("distance").value);
  const express = document.getElementById("express").checked;

  let price = baseFee[method] + weight * distance * rates[method];
  if (express) price *= 1.3;

  document.querySelector("#quoteResult h3").textContent =
    "€" + price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
});

// ===== Contact form validation =====
document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const fields = ["name", "email", "subject", "message"].map((id) => document.getElementById(id));
  const msg = document.getElementById("formMsg");
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields[1].value.trim());
  let valid = true;

  fields.forEach((f) => {
    const empty = f.value.trim() === "";
    f.classList.toggle("invalid", empty);
    if (empty) valid = false;
  });
  if (!emailOk) {
    fields[1].classList.add("invalid");
    valid = false;
  }

  if (!valid) {
    msg.className = "form-msg error";
    msg.textContent = "Please fill in all fields with valid information.";
    return;
  }

  msg.className = "form-msg success";
  msg.textContent = `Thank you, ${fields[0].value.trim()}! Your message has been sent. We'll get back to you soon.`;
  e.target.reset();
});

// ===== Newsletter =====
document.getElementById("newsForm").addEventListener("submit", (e) => {
  e.preventDefault();
  e.target.innerHTML = `<p style="color:#f28c28;font-weight:500">Thanks for subscribing!</p>`;
});

// ===== Footer year =====
document.getElementById("year").textContent = new Date().getFullYear();
