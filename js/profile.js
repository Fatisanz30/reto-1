function getCiFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("ci") || params.get("id") || "";
}

function getSiteParts() {
  const parts = Array.isArray(config?.site) ? config.site : [];
  const cleanParts = parts.map((p) => String(p).replace(/[\[\]]/g, ""));
  const title = cleanParts.join("");
  return { parts, cleanParts, title };
}

function initStaticConfig() {
  if (typeof config === "undefined") {
    return;
  }

  const { parts, cleanParts, title } = getSiteParts();
  if (title) {
    document.title = title;
  }

  const logoEl = document.querySelector(".logo-ati");
  if (logoEl && parts.length >= 3) {
    const tag = String(parts[1]).replace(/[\[\]]/g, "");
    logoEl.innerHTML = `${cleanParts[0]}<span class="ucv-tag">[${tag}]</span>${cleanParts[2]}`;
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

  const footerText = document.querySelector("footer p");
  if (footerText && config.copyRight) {
    footerText.textContent = config.copyRight;
  }
}

function pickLabel(singularKey, pluralKey, values) {
  if (typeof config === "undefined") {
    return "";
  }
  const count = Array.isArray(values) ? values.length : values ? 1 : 0;
  if (count > 1 && config[pluralKey]) {
    return config[pluralKey];
  }
  return config[singularKey] || config[pluralKey] || "";
}

function formatValues(values) {
  if (Array.isArray(values)) {
    return values.join(", ");
  }
  return values ? String(values) : "";
}

function renderProfile() {
  if (typeof profile === "undefined") {
    return;
  }

  const { title: siteTitle } = getSiteParts();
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
    if (spans[0] && typeof config !== "undefined") {
      spans[0].textContent = config.color || config.favorite_color || "";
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
      spans[0].textContent = pickLabel(singular, plural, values);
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
      strongEl.textContent = pickLabel("language", "languages", profile.language);
    }
    if (bEl) {
      bEl.textContent = formatValues(profile.language);
    }
  }

  const contactRow = document.querySelector(".contacto-perfil");
  if (contactRow) {
    const spanEl = contactRow.querySelector("span");
    const linkEl = contactRow.querySelector("a");
    if (spanEl && typeof config !== "undefined") {
      spanEl.textContent = config.contact || config.email_text || "";
    }
    if (linkEl && profile.email) {
      linkEl.href = `mailto:${profile.email}`;
      linkEl.textContent = profile.email;
    }
  }
}

function loadProfileScript(ci) {
  if (!ci) return;
  const script = document.createElement("script");
  script.src = `./${ci}/profile.json`;
  script.onload = renderProfile;
  script.onerror = () => {
    console.warn(`No se pudo cargar ./${ci}/profile.json`);
  };
  document.head.appendChild(script);
}

function initProfilePage() {
  initStaticConfig();
  const ci = getCiFromUrl() || "30629401";
  loadProfileScript(ci);
}

document.addEventListener("DOMContentLoaded", initProfilePage);