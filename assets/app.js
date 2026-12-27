(function () {
  "use strict";

  const listEl = document.getElementById("artifact-list");
  const countEl = document.getElementById("artifact-count");
  const searchInput = document.getElementById("search-input");
  const emptyState = document.getElementById("empty-state");
  const emptyTitle = document.getElementById("empty-title");
  const emptyDesc = document.getElementById("empty-desc");

  const viewerOverlay = document.getElementById("viewer-overlay");
  const viewerClose = document.getElementById("viewer-close");
  const viewerTitle = document.getElementById("viewer-title");
  const viewerFile = document.getElementById("viewer-file");
  const viewerNewTab = document.getElementById("viewer-newtab");
  const viewerFrame = document.getElementById("viewer-frame");

  const rawManifest = window.ARTIFACT_MANIFEST;
  const allArtifacts = Array.isArray(rawManifest && rawManifest.artifacts)
    ? rawManifest.artifacts
    : [];

  let lastTriggerButton = null;

  function formatSize(bytes) {
    const value = Number(bytes);
    if (!Number.isFinite(value) || value <= 0) return "0 KB";
    if (value < 1024) return `${value} B`;
    if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
    return `${(value / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDate(isoString) {
    if (!isoString) return "";
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) return "";
    try {
      return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric"
      }).format(parsed);
    } catch {
      return isoString.slice(0, 10);
    }
  }

  function createOpenIcon() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.5");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M5 12h14M13 6l6 6-6 6");
    svg.appendChild(path);
    return svg;
  }

  function isSafeRelativeArtifactPath(value) {
    return typeof value === "string" && value.startsWith("./artifacts/") && !value.includes("..");
  }

  function openViewer(item, triggerBtn) {
    if (!isSafeRelativeArtifactPath(item.path)) return;

    lastTriggerButton = triggerBtn || null;
    viewerTitle.textContent = item.title || item.file;
    viewerFile.textContent = item.file || "";
    viewerNewTab.setAttribute("href", item.path);
    viewerFrame.setAttribute("title", item.title || item.file);
    viewerFrame.setAttribute("src", item.path);

    viewerOverlay.hidden = false;
    document.body.classList.add("viewer-open");

    if (window.blackHoleBg && typeof window.blackHoleBg.pause === "function") {
      window.blackHoleBg.pause();
    }

    viewerClose.focus();
  }

  function closeViewer() {
    if (viewerOverlay.hidden) return;

    viewerOverlay.hidden = true;
    document.body.classList.remove("viewer-open");
    viewerFrame.setAttribute("src", "about:blank");

    if (window.blackHoleBg && typeof window.blackHoleBg.resume === "function") {
      window.blackHoleBg.resume();
    }

    if (lastTriggerButton && typeof lastTriggerButton.focus === "function") {
      lastTriggerButton.focus();
      lastTriggerButton = null;
    }
  }

  function renderList(items, query) {
    listEl.textContent = "";

    const totalLabel = `${items.length} artifact`;
    countEl.textContent = totalLabel;

    if (items.length === 0) {
      emptyState.hidden = false;
      if (query) {
        emptyTitle.textContent = "Artifact tidak ditemukan";
        emptyDesc.textContent = `Tidak ada hasil yang cocok dengan kata kunci "${query}".`;
      } else {
        emptyTitle.textContent = "Belum ada artifact tersedia";
        emptyDesc.textContent = "Letakkan berkas .html di folder artifacts/ lalu jalankan push ke branch main.";
      }
      return;
    }

    emptyState.hidden = true;

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!isSafeRelativeArtifactPath(item.path)) continue;

      const li = document.createElement("li");
      li.className = "artifact-row";

      const info = document.createElement("div");
      info.className = "artifact-info";

      const title = document.createElement("h2");
      title.className = "artifact-title";
      title.textContent = item.title || item.file;
      info.appendChild(title);

      const meta = document.createElement("div");
      meta.className = "artifact-meta";

      const fileSpan = document.createElement("span");
      fileSpan.className = "meta-file";
      fileSpan.textContent = item.file || "";
      meta.appendChild(fileSpan);

      const sep1 = document.createElement("span");
      sep1.className = "meta-sep";
      sep1.textContent = "|";
      meta.appendChild(sep1);

      const sizeSpan = document.createElement("span");
      sizeSpan.textContent = formatSize(item.sizeBytes);
      meta.appendChild(sizeSpan);

      const dateText = formatDate(item.updatedAt);
      if (dateText) {
        const sep2 = document.createElement("span");
        sep2.className = "meta-sep";
        sep2.textContent = "|";
        meta.appendChild(sep2);

        const dateSpan = document.createElement("span");
        dateSpan.textContent = dateText;
        meta.appendChild(dateSpan);
      }

      info.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "artifact-actions";

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn-primary";
      const label = document.createElement("span");
      label.textContent = "Buka";
      openBtn.appendChild(label);
      openBtn.appendChild(createOpenIcon());
      openBtn.addEventListener("click", function () {
        openViewer(item, openBtn);
      });

      actions.appendChild(openBtn);
      li.appendChild(info);
      li.appendChild(actions);
      fragment.appendChild(li);
    }

    listEl.appendChild(fragment);
  }

  function applyFilter() {
    const query = searchInput.value.trim();
    const lowered = query.toLowerCase();

    if (!lowered) {
      renderList(allArtifacts, "");
      return;
    }

    const filtered = allArtifacts.filter(function (item) {
      const title = String(item.title || "").toLowerCase();
      const file = String(item.file || "").toLowerCase();
      return title.includes(lowered) || file.includes(lowered);
    });

    renderList(filtered, query);
  }

  searchInput.addEventListener("input", applyFilter);
  viewerClose.addEventListener("click", closeViewer);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (!viewerOverlay.hidden) {
        closeViewer();
        return;
      }
      if (document.activeElement === searchInput && searchInput.value) {
        searchInput.value = "";
        applyFilter();
        return;
      }
    }

    if (
      event.key === "/" &&
      viewerOverlay.hidden &&
      document.activeElement !== searchInput &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      searchInput.focus();
    }
  });

  renderList(allArtifacts, "");
})();
