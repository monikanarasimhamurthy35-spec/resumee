/* Portfolio interactions and profile rendering - no external libraries required. */
document.addEventListener("DOMContentLoaded", () => {
  const profile = window.resumeProfile || {};
  const menu = document.querySelector(".nav-links");
  const menuToggle = document.querySelector(".menu-toggle");

  document.querySelectorAll("[data-profile]").forEach((element) => {
    const key = element.getAttribute("data-profile");
    if (profile[key] !== undefined && profile[key] !== null) element.textContent = profile[key];
  });

  document.querySelectorAll("[data-hide-empty]").forEach((element) => {
    const key = element.getAttribute("data-profile");
    const value = String(profile[key] || "").trim();
    if (value) element.textContent = value;
    else {
      const row = element.closest("div");
      if (row) row.hidden = true;
    }
  });

  const setText = (selector, value) => document.querySelectorAll(selector).forEach((el) => {
    if (value) el.textContent = value;
    else el.hidden = true;
  });
  setText("[data-profile-university]", profile.university);
  setText("[data-profile-performance]", profile.academicPerformance);
  setText("[data-profile-project-technologies]", profile.projectTechnologies);
  setText("[data-profile-project-role]", profile.projectRole);

  document.querySelectorAll("[data-profile-link]").forEach((link) => {
    const key = link.getAttribute("data-profile-link");
    const value = String(profile[key] || "").trim();
    if (!value) {
      link.hidden = true;
      const row = link.closest("[data-profile-contact]");
      if (row) row.hidden = true;
      return;
    }
    if (key === "email") {
      link.href = `mailto:${value}`;
      link.textContent = value;
    } else if (key === "phone") {
      link.href = `tel:${value.replace(/[^\d+]/g, "")}`;
      link.textContent = value;
    } else {
      try {
        const url = new URL(value);
        if (url.protocol === "https:" || url.protocol === "http:") {
          link.href = url.href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          if (!link.textContent.trim()) link.textContent = url.href;
        } else link.replaceWith(document.createTextNode(value));
      } catch { link.replaceWith(document.createTextNode(value)); }
    }
  });

  document.querySelectorAll("[data-profile-contact]").forEach((row) => {
    const key = row.getAttribute("data-profile-contact");
    if (key && !profile[key]) row.hidden = true;
  });

  if (profile.name) document.title = document.title.replace(/\s\|\s.*$/, ` | ${profile.name}`);

  if (menu && menuToggle) {
    menuToggle.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      menu.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }));
  }

  const downloadButton = document.querySelector("#download-resume");
  if (downloadButton) downloadButton.addEventListener("click", () => window.print());

  const form = document.querySelector("#contact-form");
  if (form) form.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = document.querySelector("#form-message");
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const note = form.elements.message.value.trim();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    message.classList.remove("success");
    message.textContent = "";
    if (!name || !email || !note) { message.textContent = "Please complete all fields before sending."; return; }
    if (!validEmail.test(email)) { message.textContent = "Please enter a valid email address."; return; }
    if (!profile.email) { message.textContent = "Add your email address in profile.js to enable this form."; return; }
    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`${note}\n\nFrom: ${name} (${email})`);
    message.classList.add("success");
    message.textContent = "Opening your email app with a prepared message.";
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  });
});
