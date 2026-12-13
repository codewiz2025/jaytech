const projects = [
  { name: "J2 Bot Chat App", category: "AI & Technology", description: "An AI-powered chat platform designed to provide interactive conversations and intelligent assistance.", tags: ["AI", "Chat"], url: "https://j2bot.netlify.app", featured: true, image: "assets/projects/j2bot.webp", fit: "contain", mark: "J2", style: ["#e8f0ff", "#2863e9"] },
  { name: "Edunova Learning", category: "Education", description: "An educational platform designed to support student learning, school management, and digital education.", tags: ["Education", "LMS"], url: "https://edunova2026.netlify.app", featured: true, logo: "graduation-cap", mark: "E", style: ["#e8f0ff", "#2863e9"] },
  { name: "Becky Apparel Store", category: "E-commerce", description: "A fashion e-commerce website for showcasing clothing collections and helping customers explore apparel products.", tags: ["Fashion", "Store"], url: "https://codewiz2025.github.io/beckystores/", image: "assets/projects/becky.webp", mark: "B", style: ["#f8e9ea", "#bb6274"] },
  { name: "D37 Fashion Atelier", category: "E-commerce", description: "A fashion website showcasing designs, promoting the brand, and providing a convenient way for customers to make bookings.", tags: ["Fashion", "Bookings"], url: "https://codewiz2025.github.io/d37/", image: "assets/projects/d37.webp", mark: "D37", style: ["#f4e9e2", "#ac7454"] },
  { name: "Peach Glow Studio", category: "Creative Projects", description: "A creative design platform showcasing services such as flyer design, logo creation, and business branding.", tags: ["Design", "Branding"], url: "https://peachglow.netlify.app", image: "assets/projects/peach-glow.webp", mark: "PG", style: ["#fff0e8", "#db7950"] },
  { name: "Viora Handmade", category: "E-commerce", description: "An online storefront for handmade crafts, allowing customers to explore unique and creative products.", tags: ["Handmade", "Store"], url: "https://chiworld-studio.netlify.app", image: "assets/projects/viora.webp", mark: "V", style: ["#f0eafa", "#8e68b9"] },
  { name: "Grain Rich", category: "Business Websites", description: "A food-focused business website promoting organic food products, grains, and delicacies.", tags: ["Food", "Organic"], url: "https://felad.base44.app", image: "assets/projects/grain-rich.webp", mark: "GR", style: ["#eef3df", "#758d36"] },
  { name: "J2Bot Pro", category: "AI & Technology", description: "An advanced AI chatbot platform designed to deliver intelligent assistance and an enhanced conversational experience.", tags: ["AI", "Chatbot"], url: "https://j2botpro.lovable.app", featured: true, image: "assets/projects/j2bot-pro.webp", mark: "J2+", style: ["#e8efff", "#455bd5"] },
  { name: "JayTech Football", category: "AI & Technology", description: "A football-focused platform for football management, statistics, and related football information.", tags: ["Football", "Stats"], url: "https://jayfp.lovable.app", image: "assets/projects/jaytech-football.webp", mark: "JF", style: ["#e7f5e9", "#328655"] },
  { name: "Echo Earth Explorer", category: "AI & Technology", description: "An environmental exploration platform focused on presenting information about nature, the environment, and the Earth.", tags: ["Environment", "Data"], url: "https://echoearth26.lovable.app", image: "assets/projects/echo-earth.webp", mark: "E", style: ["#e5f3ed", "#438a70"] },
  { name: "Glory & Honour Academy", category: "Education", description: "An educational website designed to support a school's online presence and provide useful resources for students and teachers.", tags: ["School", "Resources"], url: "https://glory-honour-academy.lovable.app", featured: true, showcase: true, homeOrder: 1, image: "assets/projects/glory-honour.webp", mark: "GH", style: ["#f4eddd", "#a78540"] },
  { name: "JayTech Site AI", category: "AI & Technology", description: "An AI-powered website-building platform intended to simplify website creation and help users develop digital experiences.", tags: ["AI", "Builder"], url: "https://jaytech-siteai.lovable.app", featured: true, image: "assets/projects/jaytech-site-ai.webp", mark: "J", style: ["#e7efff", "#2863e9"] },
  { name: "Salon Web Template", category: "Business Websites", description: "A modern salon website template for displaying services, showcasing the business, and supporting appointment bookings.", tags: ["Salon", "Template"], url: "https://jaytech-salon-template.lovable.app", image: "assets/projects/salon-template.webp", mark: "S", style: ["#f8e9ee", "#bd6686"] },
  { name: "Siftora Kids", category: "Education", description: "A child-focused educational platform designed to make learning and educational resources more accessible to young learners.", tags: ["Kids", "Learning"], url: "https://kids.siftora.com", image: "assets/projects/siftora-favicon.webp", mark: "SK", style: ["#fff1d9", "#d59634"] },
  { name: "Dave Tech", category: "Business Websites", description: "A technology business website presenting the brand and its technology-related offerings.", tags: ["Technology", "Brand"], url: "https://dave-tech.mobirisesite.com", showcase: true, homeOrder: 4, image: "assets/projects/dave-tech.webp", mark: "DT", style: ["#e6edf5", "#475e7c"] },
  { name: "Knaps Academy", category: "Education", description: "A promotional website created to showcase Knaps Academy, communicate its offerings, and strengthen its online presence.", tags: ["Academy", "Education"], url: "https://www.knapsacademy.com", showcase: true, homeOrder: 2, image: "assets/projects/knaps-academy.webp?v=2", fit: "contain", mark: "K", style: ["#eaf0fb", "#596da6"] },
  { name: "Pekaf", category: "Business Websites", description: "A promotional business website designed to introduce the Pekaf brand, highlight its offerings, and improve its digital visibility.", tags: ["Business", "Brand"], url: "https://www.pekaf.com", image: "assets/projects/pekaf.webp", mark: "P", style: ["#e8f3f2", "#39857d"] },
  { name: "Mathplus Virtual Classes", category: "Education", description: "An online learning platform providing a digital medium for virtual classes and mathematics-focused learning.", tags: ["Maths", "Virtual classes"], url: "https://mathplus.club", featured: true, image: "assets/projects/mathplus.webp", mark: "M+", style: ["#e8efff", "#4b68c7"] },
  { name: "PeachPie", category: "E-commerce", description: "Peach Creations — a JayTech-built storefront presenting trendy, elegant and affordable handmade pieces made with love in Nigeria.", tags: ["Handmade", "Nigeria"], url: "https://peachpie.jaytech.online", showcase: true, homeOrder: 3, image: "assets/projects/peachpie.webp", mark: "P", style: ["#fff0e8", "#d17a54"] },
  { name: "PeachTech", category: "Business Websites", description: "A JayTech-hosted company website for PeachTech, presenting its web, mobile, cloud and AI engineering services with pages for About, Services, Solutions and Contact.", tags: ["Software", "Cloud & AI"], url: "https://peachtech.jaytech.online", image: "assets/projects/peachtech.webp", mark: "PT", style: ["#e9efff", "#5368c9"] }
];

const grid = document.querySelector("#project-grid");
if (grid) {
  const searchInput = document.querySelector("#project-search");
  const noResults = document.querySelector("#no-results");
  const filterButtons = [...document.querySelectorAll(".filter-button")];
  const limit = Number(grid.dataset.limit) || Infinity;
  const homeShowcase = grid.hasAttribute("data-home-showcase");
  let activeFilter = "All";

  function projectLogoImage(project) {
    if (project.logo === "graduation-cap") {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" rx="28" fill="#e8f0ff"/><circle cx="520" cy="72" r="118" fill="#2863e9" opacity=".08"/><circle cx="98" cy="320" r="150" fill="#2863e9" opacity=".08"/><path d="m92 142 228-84 228 84-228 84z" fill="#2863e9"/><path d="M176 174v78c87 48 191 48 288 0v-78l-144 53z" fill="#194dc3"/><path d="M548 145v100" stroke="#2863e9" stroke-width="10" stroke-linecap="round"/><circle cx="548" cy="255" r="15" fill="#2863e9"/></svg>`;
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    }
    const safeMark = project.mark.replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&apos;"
    })[character]);
    const [background, foreground] = project.style;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" rx="28" fill="${background}"/><circle cx="520" cy="72" r="118" fill="${foreground}" opacity=".08"/><circle cx="98" cy="320" r="150" fill="${foreground}" opacity=".08"/><text x="320" y="215" fill="${foreground}" font-family="Arial,sans-serif" font-size="112" font-weight="700" text-anchor="middle">${safeMark}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function renderProjects() {
    const term = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const sourceProjects = homeShowcase
      ? projects.filter((project) => project.showcase).sort((first, second) => first.homeOrder - second.homeOrder)
      : projects;
    const filtered = sourceProjects.filter((project) => {
      const matchesCategory = activeFilter === "All" || project.category === activeFilter;
      const searchable = `${project.name} ${project.category} ${project.description} ${project.tags.join(" ")}`.toLowerCase();
      return matchesCategory && searchable.includes(term);
    });
    const visibleProjects = filtered.slice(0, limit);

    grid.innerHTML = visibleProjects.map((project, index) => `
      <article class="project-card" style="--project-bg:${project.style[0]};--project-color:${project.style[1]};animation-delay:${Math.min(index * 35, 245)}ms">
        <a href="${project.url}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${project.name} website (opens in a new tab)">
          <div class="project-visual" aria-hidden="true"><img class="project-visual-image${project.fit === "contain" ? " project-visual-image-contain" : ""}" src="${project.image || projectLogoImage(project)}" alt="" loading="lazy" decoding="async"><span class="project-visual-type">${project.tags[0]}</span></div>
          <div class="project-body">
            <div class="project-meta"><span class="project-category">${project.category}</span>${project.featured ? '<span class="featured-tag">Featured</span>' : ""}</div>
            <h3>${project.name}</h3><p>${project.description}</p>
            <div class="project-bottom"><span class="project-tags">${project.tags.map((tag) => `<span class="project-tag">${tag}</span>`).join("")}</span><span class="project-link">Visit <span aria-hidden="true">↗</span></span></div>
          </div>
        </a>
      </article>
    `).join("");
    if (noResults) noResults.hidden = filtered.length > 0;
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      renderProjects();
    });
  });
  if (searchInput) searchInput.addEventListener("input", renderProjects);
  renderProjects();
}

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
    navLinks.classList.toggle("is-open", !isOpen);
  });
  navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open menu");
      navLinks.classList.remove("is-open");
    }
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const enquiryForm = document.querySelector("#enquiry-form");
if (enquiryForm) {
  const serviceSelect = document.querySelector("#service-select");
  const audienceOptions = [...enquiryForm.querySelectorAll('input[name="audience"]')];
  const businessField = document.querySelector("#business-field");
  const businessInput = document.querySelector("#business-name");
  const timelineSelect = document.querySelector("#timeline-select");
  const dateField = document.querySelector("#date-field");
  const preferredDate = document.querySelector("#preferred-date");
  const successDialog = document.querySelector("#enquiry-success-dialog");
  const confirmationEmailNote = document.querySelector("#confirmation-email-note");
  const requestedService = new URLSearchParams(window.location.search).get("service");
  if (requestedService && [...serviceSelect.options].some((option) => option.value === requestedService || option.text === requestedService)) {
    serviceSelect.value = requestedService;
  }

  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  preferredDate.min = today.toISOString().slice(0, 10);

  function updateAudienceFields() {
    const audience = audienceOptions.find((option) => option.checked)?.value;
    const needsBusinessName = audience === "school" || audience === "organization";
    businessField.hidden = !needsBusinessName;
    businessInput.required = needsBusinessName;
    if (!needsBusinessName) businessInput.value = "";
  }

  function updateTimelineFields() {
    const needsPreferredDate = timelineSelect.value === "Specific date";
    dateField.hidden = !needsPreferredDate;
    preferredDate.required = needsPreferredDate;
    if (!needsPreferredDate) preferredDate.value = "";
  }

  audienceOptions.forEach((option) => option.addEventListener("change", updateAudienceFields));
  timelineSelect.addEventListener("change", updateTimelineFields);

  enquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!enquiryForm.reportValidity()) return;
    const fields = new FormData(enquiryForm);
    const submitButton = enquiryForm.querySelector('button[type="submit"]');
    const formNotice = document.querySelector("#form-notice");
    const originalButton = submitButton.innerHTML;
    const enquiry = Object.fromEntries(fields.entries());
    submitButton.disabled = true;
    submitButton.textContent = "Sending enquiry…";
    formNotice.textContent = "Sending your enquiry securely to the JayTech team…";
    formNotice.classList.remove("form-notice-error", "form-notice-success");

    fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry)
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Your enquiry could not be sent. Please try again.");
        formNotice.textContent = result.message;
        formNotice.classList.add("form-notice-success");
      confirmationEmailNote.textContent = `We’ll send a confirmation email to ${result.confirmationEmail}.`;
        enquiryForm.reset();
      updateAudienceFields();
      updateTimelineFields();
      successDialog.showModal();
      })
      .catch((error) => {
        formNotice.textContent = error.message || "Your enquiry could not be sent. Please email admin.jaytech@gmail.com.";
        formNotice.classList.add("form-notice-error");
      })
      .finally(() => {
        submitButton.disabled = false;
        submitButton.innerHTML = originalButton;
      });
  });
}

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}
