function getLangFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const langParam = (params.get("lang") || "ES").trim().toUpperCase();
  const allowedLangs = ["ES", "EN", "PT"];
  return allowedLangs.includes(langParam) ? langParam : "ES";
}

function getQueryFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return (params.get("q") || params.get("search") || "").trim();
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

function renderProfilesList(activeConfig) {
  const grid = document.querySelector(".grid-estudiantes");
  if (!grid || typeof profiles === "undefined" || !Array.isArray(profiles)) {
    return;
  }

  const lang = getLangFromUrl().toLowerCase();
  const langSuffix = lang !== "es" ? `&lang=${encodeURIComponent(lang)}` : "";

  grid.innerHTML = "";
  profiles.forEach((student) => {
    const article = document.createElement("article");
    article.className = "tarjeta-estudiante";
    article.dataset.name = student.name || "";

    const link = document.createElement("a");
    link.href = `./profile.html?ci=${encodeURIComponent(student.ci)}${langSuffix}`;
    link.className = "enlace-tarjeta";

    const marco = document.createElement("div");
    marco.className = "foto-marco";

    const img = document.createElement("img");
    const ext = student.image_ext || ".jpg";
    img.src = `./${student.ci}/${student.ci}Small${ext}`;
    img.alt = student.name || student.ci;

    marco.appendChild(img);

    const nombre = document.createElement("p");
    nombre.className = "nombre-estudiante";
    nombre.textContent = student.name || "";

    link.appendChild(marco);
    link.appendChild(nombre);

    const barra = document.createElement("div");
    barra.className = "barra-inferior";

    article.appendChild(link);
    article.appendChild(barra);
    grid.appendChild(article);
  });
}

function getNoResultsMessage(activeConfig) {
  if (!activeConfig) {
    return "No hay perfiles que tengan en su nombre: ";
  }
  return (
    activeConfig.noResults ||
    activeConfig.no_results ||
    activeConfig.notFound ||
    "No hay perfiles que tengan en su nombre: "
  );
}

function filterStudents(query, activeConfig) {
  const grid = document.querySelector(".grid-estudiantes");
  const section = document.querySelector(".listado-estudiantes");
  if (!grid || !section) return;

  const cleanQuery = (query || "").trim();
  const normalizedQuery = cleanQuery.toLowerCase();
  const cards = Array.from(grid.querySelectorAll(".tarjeta-estudiante"));

  let visibleCount = 0;

  cards.forEach((card) => {
    const nameText = (
      card.dataset.name ||
      card.querySelector(".nombre-estudiante")?.textContent ||
      ""
    ).trim();
    const matches = !normalizedQuery || nameText.toLowerCase().includes(normalizedQuery);
    card.style.display = matches ? "" : "none";
    if (matches) visibleCount++;
  });

  let emptyMsgEl = section.querySelector(".sin-resultados-busqueda");

  if (cleanQuery && visibleCount === 0) {
    grid.style.display = "none";
    if (!emptyMsgEl) {
      emptyMsgEl = document.createElement("p");
      emptyMsgEl.className = "sin-resultados-busqueda";
      emptyMsgEl.style.textAlign = "center";
      emptyMsgEl.style.margin = "2rem auto";
      section.appendChild(emptyMsgEl);
    }
    const baseMsg = getNoResultsMessage(activeConfig);
    emptyMsgEl.innerHTML = `${baseMsg}<strong>${cleanQuery}</strong>`;
    emptyMsgEl.style.display = "";
  } else {
    grid.style.display = "";
    if (emptyMsgEl) {
      emptyMsgEl.style.display = "none";
    }
  }
}

function setupSearch(activeConfig) {
  const form = document.querySelector(".buscador-form");
  const input = document.querySelector(".buscador-form input[type='text']");
  if (!input) return;

  input.addEventListener("input", () => {
    filterStudents(input.value, activeConfig);
  });

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      filterStudents(input.value, activeConfig);
    });
  }

  const initialQuery = getQueryFromUrl();
  if (initialQuery) {
    input.value = initialQuery;
    filterStudents(initialQuery, activeConfig);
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

  renderProfilesList(activeConfig);
  setupSearch(activeConfig);
}

document.addEventListener("DOMContentLoaded", () => {
  const lang = getLangFromUrl();
  document.documentElement.lang = lang.toLowerCase();
  loadConfigForLang(lang, initConfig);
});