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

function getCiFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("ci") || params.get("id") || "";
}

function getSiteParts(activeConfig = typeof config !== "undefined" ? config : undefined) {
  const parts = Array.isArray(activeConfig?.site) ? activeConfig.site : [];
  const cleanParts = parts.map((p) => String(p).replace(/[\[\]]/g, ""));
  const title = cleanParts.join("");
  return { parts, cleanParts, title };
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

function initStaticConfig(activeConfig = typeof config !== "undefined" ? config : undefined) {
  if (typeof activeConfig === "undefined") {
    return;
  }

  const { parts, cleanParts, title } = getSiteParts(activeConfig);
  if (title) {
    document.title = title;
  }

  const logoEl = document.querySelector(".logo-ati");
  if (logoEl && parts.length >= 3) {
    const tag = String(parts[1]).replace(/[\[\]]/g, "");
    logoEl.innerHTML = `${cleanParts[0]}<span class="ucv-tag">[${tag}]</span>${cleanParts[2]}`;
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

  const footerText = document.querySelector("footer p");
  if (footerText && activeConfig.copyRight) {
    footerText.textContent = activeConfig.copyRight;
  }

  setupMobileMenu(activeConfig);
}

function pickLabel(
  singularKey,
  pluralKey,
  values,
  activeConfig = typeof config !== "undefined" ? config : undefined
) {
  if (typeof activeConfig === "undefined") {
    return "";
  }
  const count = Array.isArray(values) ? values.length : values ? 1 : 0;
  if (count > 1 && activeConfig[pluralKey]) {
    return activeConfig[pluralKey];
  }
  return activeConfig[singularKey] || activeConfig[pluralKey] || "";
}

function formatValues(values) {
  if (Array.isArray(values)) {
    return values.join(", ");
  }
  return values ? String(values) : "";
}

function renderProfile(activeConfig = typeof config !== "undefined" ? config : undefined) {
  if (typeof profile === "undefined") {
    return;
  }

  const { title: siteTitle } = getSiteParts(activeConfig);
  if (profile.name) {
    document.title = siteTitle ? `${profile.name} - ${siteTitle}` : profile.name;
  }

  const imgEl = document.querySelector(".foto-perfil img");
  if (imgEl && profile.ci) {
    const ext = profile.image_ext || ".jpg";
    imgEl.src = `./${profile.ci}/${profile.ci}Big${ext}`;
    imgEl.alt = profile.name || profile.ci;
  }

  const nameEl = document.querySelector(".nombre-perfil");
  if (nameEl) {
    nameEl.textContent = profile.name || "";
  }

  const descEl = document.querySelector(".descripcion-perfil em");
  if (descEl) {
    descEl.textContent = profile.description || "";
  }

  const colorRow = document.querySelector('.lista-datos p[data-field="color"]');
  if (colorRow) {
    const spans = colorRow.querySelectorAll("span");
    if (spans[0] && typeof activeConfig !== "undefined") {
      spans[0].textContent = activeConfig.color || activeConfig.favorite_color || "";
    }
    if (spans[1]) {
      spans[1].textContent = formatValues(profile.color);
    }
  }

  const arrayFields = [
    { field: "book", singular: "book", plural: "books" },
    { field: "music", singular: "music", plural: "musics" },
    { field: "video_game", singular: "video_game", plural: "video_games" }
  ];

  arrayFields.forEach(({ field, singular, plural }) => {
    const row = document.querySelector(`.lista-datos p[data-field="${field}"]`);
    if (!row) return;
    const spans = row.querySelectorAll("span");
    const values = profile[field];
    if (spans[0]) {
      spans[0].textContent = pickLabel(singular, plural, values, activeConfig);
    }
    if (spans[1]) {
      spans[1].textContent = formatValues(values);
    }
  });

  const langRow = document.querySelector('.lista-datos p[data-field="language"]');
  if (langRow) {
    const strongEl = langRow.querySelector("strong");
    const bEl = langRow.querySelector("b");
    if (strongEl) {
      strongEl.textContent = pickLabel("language", "languages", profile.language, activeConfig);
    }
    if (bEl) {
      bEl.textContent = formatValues(profile.language);
    }
  }

  const contactRow = document.querySelector(".contacto-perfil");
  if (contactRow) {
    const spanEl = contactRow.querySelector("span");
    const linkEl = contactRow.querySelector("a");
    if (spanEl && typeof activeConfig !== "undefined") {
      spanEl.textContent = activeConfig.contact || activeConfig.email_text || "";
    }
    if (linkEl && profile.email) {
      linkEl.href = `mailto:${profile.email}`;
      linkEl.textContent = profile.email;
    }
  }
}

function loadProfileScript(ci, activeConfig) {
  if (!ci) return;
  const script = document.createElement("script");
  script.src = `./${ci}/profile.json`;
  script.onload = () => renderProfile(activeConfig);
  script.onerror = () => {
    console.warn(`No se pudo cargar ./${ci}/profile.json`);
  };
  document.head.appendChild(script);
}

function setupProfileSearchRedirect() {
  const form = document.querySelector(".buscador-form");
  const input = document.querySelector(".buscador-form input[type='text']");
  if (!form || !input) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const q = input.value.trim();
    const langParam = new URLSearchParams(window.location.search).get("lang");
    const params = new URLSearchParams();
    if (q) {
      params.set("q", q);
    }
    if (langParam) {
      params.set("lang", langParam);
    }
    const queryString = params.toString();
    window.location.href = queryString ? `./index.html?${queryString}` : "./index.html";
  });
}

function initProfilePage(activeConfig) {
  initStaticConfig(activeConfig);
  setupProfileSearchRedirect();
  const ci = getCiFromUrl() || "30629401";
  loadProfileScript(ci, activeConfig);
}

document.addEventListener("DOMContentLoaded", () => {
  const lang = getLangFromUrl();
  document.documentElement.lang = lang.toLowerCase();
  loadConfigForLang(lang, (activeConfig) => {
    initProfilePage(activeConfig);
  });
});