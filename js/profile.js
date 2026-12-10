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
}

function pickLabel(singularKey, pluralKey, values, activeConfig = typeof config !== "undefined" ? config : undefined) {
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

function initProfilePage(activeConfig) {
  initStaticConfig(activeConfig);
  const ci = getCiFromUrl() || "30629401";
  loadProfileScript(ci, activeConfig);

  function initProfilePage(activeConfig) {
  initStaticConfig(activeConfig);
  setupProfileSearchRedirect();
  const ci = getCiFromUrl() || "30629401";
  loadProfileScript(ci, activeConfig);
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

}

document.addEventListener("DOMContentLoaded", () => {
  const lang = getLangFromUrl();
  document.documentElement.lang = lang.toLowerCase();
  loadConfigForLang(lang, (activeConfig) => {
    initProfilePage(activeConfig);
  });
});