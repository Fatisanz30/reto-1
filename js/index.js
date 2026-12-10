function initConfig() {
  if (typeof config === "undefined") {
    return;
  }

  const siteParts = Array.isArray(config.site) ? config.site : [];
  const siteTitle = siteParts.join("").replace(/[\[\]]/g, "");
  document.title = siteTitle;

  const logoEl = document.querySelector(".logo-ati");
  if (logoEl && siteParts.length >= 3) {
    const middleText = siteParts[1].replace(/[\[\]]/g, "");
    logoEl.innerHTML = `${siteParts[0]}<span class="ucv-tag">[${middleText}]</span>${siteParts[2]}`;
  }

  const searchInput = document.querySelector(".buscador-form input[type='text']");
  if (searchInput && config.search) {
    searchInput.placeholder = config.search;
    searchInput.setAttribute("aria-label", config.search);
  }

  const searchButton = document.querySelector(".buscador-form button[type='submit']");
  if (searchButton && config.search) {
    searchButton.textContent = config.search;
  }

  const semesterHeading = document.querySelector(".listado-estudiantes h1");
  if (semesterHeading && config.semester) {
    semesterHeading.textContent = config.semester;
  }

  const footerText = document.querySelector("footer p");
  if (footerText && config.copyRight) {
    footerText.textContent = config.copyRight;
  }
}

document.addEventListener("DOMContentLoaded", initConfig);