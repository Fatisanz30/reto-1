function getLangFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const langParam = (params.get("lang") || "ES").trim().toUpperCase();
  const allowedLangs = ["ES", "EN", "PT"];
  return allowedLangs.includes(langParam) ? langParam : "ES";
}

function loadConfigForLang(lang, callback) {
  const fallbackConfig = typeof config !== "undefined" ? config : undefined;

  if (lang === "ES") {
    callback(fallbackConfig);
    return;
  }

  const filePath = `conf/config${lang}.json`;

  try {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", filePath, true);
    xhr.onload = function () {
      if ((xhr.status === 200 || xhr.status === 0) && xhr.responseText) {
        try {
          const factory = new Function(`${xhr.responseText}\nreturn typeof config !== "undefined" ? config : undefined;`);
          const loadedConfig = factory();
          callback(loadedConfig || fallbackConfig);
          return;
        } catch (e) {
          console.warn(`No se pudo interpretar ${filePath}:`, e);
        }
      }
      callback(fallbackConfig);
    };
    xhr.onerror = function () {
      callback(fallbackConfig);
    };
    xhr.send();
  } catch (e) {
    callback(fallbackConfig);
  }
}

function initConfig(activeConfig = typeof config !== "undefined" ? config : undefined) {
  if (typeof activeConfig === "undefined") {
    return;
  }

  const siteParts = Array.isArray(activeConfig.site) ? activeConfig.site : [];
  const siteTitle = siteParts.join("").replace(/[\[\]]/g, "");
  document.title = siteTitle;

  const logoEl = document.querySelector(".logo-ati");
  if (logoEl && siteParts.length >= 3) {
    const middleText = siteParts[1].replace(/[\[\]]/g, "");
    logoEl.innerHTML = `${siteParts[0]}<span class="ucv-tag">[${middleText}]</span>${siteParts[2]}`;
  }

  const searchInput = document.querySelector(".buscador-form input[type='text']");
  if (searchInput && activeConfig.search) {
    searchInput.placeholder = activeConfig.search;
    searchInput.setAttribute("aria-label", activeConfig.search);
  }

  const searchButton = document.querySelector(".buscador-form button[type='submit']");
  if (searchButton && activeConfig.search) {
    searchButton.textContent = activeConfig.search;
  }

  const semesterHeading = document.querySelector(".listado-estudiantes h1");
  if (semesterHeading && activeConfig.semester) {
    semesterHeading.textContent = activeConfig.semester;
  }

  const footerText = document.querySelector("footer p");
  if (footerText && activeConfig.copyRight) {
    footerText.textContent = activeConfig.copyRight;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const lang = getLangFromUrl();
  document.documentElement.lang = lang.toLowerCase();
  loadConfigForLang(lang, initConfig);
});