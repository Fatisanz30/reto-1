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
          const factory = new Function(
            `${xhr.responseText}\nreturn typeof config !== "undefined" ? config : undefined;`
          );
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

function setupMobileMenu(activeConfig = typeof config !== "undefined" ? config : undefined) {
  const header = document.querySelector("header");
  const menuBtn = header ? header.querySelector(".menu-movil") : null;
  const searchForm = header ? header.querySelector(".buscador-form") : null;
  const searchInput = searchForm ? searchForm.querySelector("input[type='text']") : null;
  const searchBtn = searchForm ? searchForm.querySelector("button[type='submit']") : null;
  const userBadge = header ? header.querySelector(".user-badge") : null;

  if (!header || !menuBtn) return;

  const logoLink =
    header.querySelector(".logo-ati")?.closest("a") || header.querySelector(".logo-ati");
  const profileLabelText = (activeConfig && activeConfig.profile) || "Mi Perfil";

  // Guardar la lista exacta de hijos originales del header y de cada elemento
  if (!header.dataset.origChildrenSaved) {
    header.dataset.origChildrenSaved = "true";
    header._origChildren = Array.from(header.children);
  }

  function saveOriginal(el) {
    if (!el || el.dataset.origSaved) return;
    el.dataset.origSaved = "true";
    el.dataset.origStyle = el.getAttribute("style") || "";
    el.origParent = el.parentElement;
    el.origNextSibling = el.nextSibling;
  }

  saveOriginal(header);
  saveOriginal(logoLink);
  saveOriginal(menuBtn);
  saveOriginal(searchForm);
  saveOriginal(searchInput);
  saveOriginal(searchBtn);
  saveOriginal(userBadge);

  let topBar = header.querySelector(".movil-top-bar");
  if (!topBar) {
    topBar = document.createElement("div");
    topBar.className = "movil-top-bar";
    header.appendChild(topBar);
  }

  let drawer = header.querySelector(".movil-drawer");
  if (!drawer) {
    drawer = document.createElement("div");
    drawer.className = "movil-drawer";
    header.appendChild(drawer);
  }

  let profileRow = drawer.querySelector(".movil-profile-row");
  if (!profileRow) {
    profileRow = document.createElement("div");
    profileRow.className = "movil-profile-row";

    const profileText = document.createElement("span");
    profileText.className = "movil-profile-text";
    profileRow.appendChild(profileText);
  }

  const profileTextEl = profileRow.querySelector(".movil-profile-text");
  if (profileTextEl) {
    profileTextEl.textContent = profileLabelText;
  }

  function restoreElStyleAndParent(el) {
    if (!el || !el.dataset.origSaved) return;
    if (el.dataset.origStyle) {
      el.setAttribute("style", el.dataset.origStyle);
    } else {
      el.removeAttribute("style");
    }
    if (el.origParent && el.parentElement !== el.origParent) {
      if (el.origNextSibling && el.origNextSibling.parentNode === el.origParent) {
        el.origParent.insertBefore(el, el.origNextSibling);
      } else {
        el.origParent.appendChild(el);
      }
    }
  }

  function applyDesktopState() {
    header.classList.remove("menu-abierto");
    topBar.style.display = "none";
    drawer.style.display = "none";

    // Restaurar hijos originales del header en su orden exacto
    if (Array.isArray(header._origChildren)) {
      header._origChildren.forEach((child) => {
        if (child !== topBar && child !== drawer) {
          header.appendChild(child);
        }
      });
    }

    [logoLink, menuBtn, searchForm, searchInput, searchBtn, userBadge, header].forEach((el) => {
      restoreElStyleAndParent(el);
    });
  }

  function applyMobileState(isOpen) {
    if (window.innerWidth > 768) {
      applyDesktopState();
      return;
    }

    header.classList.toggle("menu-abierto", Boolean(isOpen));
    header.style.setProperty("display", "block", "important");
    header.style.setProperty("height", "auto", "important");
    header.style.setProperty("overflow", "visible", "important");
    header.style.setProperty("padding-bottom", isOpen ? "14px" : "10px", "important");

    topBar.style.setProperty("display", "flex", "important");
    topBar.style.setProperty("justify-content", "space-between", "important");
    topBar.style.setProperty("align-items", "center", "important");
    topBar.style.setProperty("width", "100%", "important");

    if (logoLink) {
      logoLink.style.setProperty("display", "inline-flex", "important");
      logoLink.style.setProperty("align-items", "center", "important");
      topBar.appendChild(logoLink);
    }

    menuBtn.style.setProperty("display", "inline-flex", "important");
    menuBtn.style.setProperty("align-items", "center", "important");
    menuBtn.style.setProperty("justify-content", "center", "important");
    menuBtn.style.setProperty("margin-left", "auto", "important");
    menuBtn.style.setProperty("cursor", "pointer", "important");
    topBar.appendChild(menuBtn);

    if (!isOpen) {
      restoreElStyleAndParent(searchInput);
      restoreElStyleAndParent(searchBtn);
      if (searchForm) {
        restoreElStyleAndParent(searchForm);
        searchForm.style.setProperty("display", "none", "important");
      }
      if (userBadge) {
        restoreElStyleAndParent(userBadge);
        userBadge.style.setProperty("display", "none", "important");
      }
      drawer.style.setProperty("display", "none", "important");
      return;
    }

    drawer.innerHTML = "";
    drawer.style.setProperty("display", "block", "important");
    drawer.style.setProperty("width", "100%", "important");
    drawer.style.setProperty("margin-top", "10px", "important");

    if (searchForm) {
      const searchBox = document.createElement("div");
      searchBox.style.setProperty("display", "flex", "important");
      searchBox.style.setProperty("align-items", "center", "important");
      searchBox.style.setProperty("width", "100%", "important");
      searchBox.style.setProperty("padding", "12px 0", "important");
      searchBox.style.setProperty(
        "border-top",
        "1px solid rgba(255, 255, 255, 0.35)",
        "important"
      );
      searchBox.style.setProperty(
        "border-bottom",
        "1px solid rgba(255, 255, 255, 0.35)",
        "important"
      );

      searchForm.style.setProperty("display", "flex", "important");
      searchForm.style.setProperty("align-items", "stretch", "important");
      searchForm.style.setProperty("width", "100%", "important");
      searchForm.style.setProperty("max-width", "100%", "important");
      searchForm.style.setProperty("margin", "0", "important");
      searchForm.style.setProperty("gap", "8px", "important");
      searchForm.style.setProperty("background", "transparent", "important");
      searchForm.style.setProperty("border-radius", "0", "important");
      searchForm.style.setProperty("box-shadow", "none", "important");

      if (searchInput) {
        searchInput.style.setProperty("flex", "1 1 auto", "important");
        searchInput.style.setProperty("min-width", "0", "important");
        searchInput.style.setProperty("width", "auto", "important");
        searchInput.style.setProperty("background-color", "#ffffff", "important");
        searchInput.style.setProperty("background", "#ffffff", "important");
        searchInput.style.setProperty("color", "#1f2937", "important");
        searchInput.style.setProperty("padding", "8px 12px", "important");
        searchInput.style.setProperty("border", "1px solid #d1d5db", "important");
        searchInput.style.setProperty("border-radius", "6px", "important");
      }

      if (searchBtn) {
        searchBtn.style.setProperty("flex", "0 0 auto", "important");
        searchBtn.style.setProperty("width", "auto", "important");
        searchBtn.style.setProperty("border-radius", "6px", "important");
      }

      searchBox.appendChild(searchForm);
      drawer.appendChild(searchBox);
    }

    profileRow.style.setProperty("display", "flex", "important");
    profileRow.style.setProperty("justify-content", "flex-end", "important");
    profileRow.style.setProperty("align-items", "center", "important");
    profileRow.style.setProperty("gap", "10px", "important");
    profileRow.style.setProperty("width", "100%", "important");
    profileRow.style.setProperty("padding-top", "12px", "important");

    if (profileTextEl) {
      profileTextEl.style.setProperty("color", "#ffffff", "important");
      profileTextEl.style.setProperty("font-weight", "500", "important");
      profileTextEl.style.setProperty("font-size", "1rem", "important");
    }

    if (userBadge) {
      userBadge.style.setProperty("display", "inline-flex", "important");
      userBadge.style.setProperty("align-items", "center", "important");
      userBadge.style.setProperty("justify-content", "center", "important");
      userBadge.style.setProperty("width", "auto", "important");
      userBadge.style.setProperty("min-width", "0", "important");
      userBadge.style.setProperty("height", "auto", "important");
      userBadge.style.setProperty("margin", "0", "important");
      userBadge.style.setProperty("padding", "0", "important");
      userBadge.style.setProperty("background", "transparent", "important");
      userBadge.style.setProperty("border-radius", "0", "important");
      userBadge.style.setProperty("box-shadow", "none", "important");
      profileRow.appendChild(userBadge);
    }

    drawer.appendChild(profileRow);
  }

  let isOpen = false;
  applyMobileState(false);

  if (!menuBtn.dataset.menuBound) {
    menuBtn.dataset.menuBound = "true";

    menuBtn.addEventListener("click", (e) => {
      e.preventDefault();
      isOpen = !isOpen;
      applyMobileState(isOpen);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) {
        isOpen = false;
      }
      applyMobileState(isOpen);
    });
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
  setupMobileMenu(activeConfig);
}

document.addEventListener("DOMContentLoaded", () => {
  const lang = getLangFromUrl();
  document.documentElement.lang = lang.toLowerCase();
  loadConfigForLang(lang, initConfig);
});