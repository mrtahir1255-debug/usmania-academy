"use client";

import { useEffect, useRef } from "react";

export default function PageScripts({ scripts }: { scripts: string[] }) {
  const executedScripts = useRef(new Set<string>());

  useEffect(() => {
    scripts.forEach((source) => {
      if (executedScripts.current.has(source)) return;
      executedScripts.current.add(source);

      try {
        new Function('"use strict";\n' + source).call(window);
      } catch (error) {
        console.error("Failed to execute page script", error);
      }
    });

    const searchPages = [
      { title: "Home", description: "Usmania Academy tutoring and courses", keywords: "home academy quran sat math services", href: "/" },
      { title: "Academic Tutoring", description: "O-Level, A-Level and academic learning support", keywords: "academic tutoring o level a level school", href: "/academic-tutoring" },
      { title: "SAT Tutoring", description: "SAT preparation with experienced tutors", keywords: "sat test preparation exam", href: "/sat-tutoring" },
      { title: "Math Tutoring", description: "Online math classes and exam preparation", keywords: "math mathematics algebra geometry", href: "/math-tutoring" },
      { title: "Female Quran Tutor", description: "Female Quran classes for women and children", keywords: "female women sister quran tajweed", href: "/female-quran-tutor" },
      { title: "Male Quran Tutor", description: "Male Quran classes with qualified tutors", keywords: "male men brother quran tajweed", href: "/male-quran-tutor" },
      { title: "Services", description: "Usmania Academy classes and services", keywords: "services courses classes", href: "/services" },
      { title: "Crypto Trading", description: "Crypto trading courses and market learning", keywords: "crypto bitcoin cryptocurrency trading", href: "/crypto" },
      { title: "Forex Trading", description: "Forex trading education and strategies", keywords: "forex currency exchange trading", href: "/forex-trading" },
      { title: "Forex Beginner Classes", description: "Learn forex trading from the basics", keywords: "forex beginner course classes", href: "/forex-beginner-classes" },
      { title: "Trading for Anyone", description: "A complete trading course for beginners", keywords: "trading beginner forex course anyone", href: "/trading-for-anyone" },
      { title: "Trading Psychology", description: "Trading discipline, mindset and psychology", keywords: "trading psychology mindset discipline", href: "/trading-psychology" },
      { title: "Boom and Crash", description: "Learn Boom and Crash market trading", keywords: "boom crash deriv market trading", href: "/boom-crash" },
      { title: "BlackBull Trading", description: "BlackBull trading and broker learning", keywords: "blackbull broker forex trading", href: "/blackbull-trading" },
    ];

    const searchDialog = document.createElement("dialog");
    searchDialog.className = "site-search-dialog";
    searchDialog.setAttribute("aria-label", "Search Usmania Academy");
    searchDialog.innerHTML = `
      <div class="site-search-dialog-inner">
        <div class="site-search-header">
          <label for="site-search-input">Search the website</label>
          <button class="site-search-close" type="button" aria-label="Close search">&times;</button>
        </div>
        <div class="site-search-field">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="16" y1="16" x2="21" y2="21"></line></svg>
          <input id="site-search-input" type="search" placeholder="Search courses, tutors, or services..." autocomplete="off" />
        </div>
        <p class="site-search-status" aria-live="polite">Type to search all pages</p>
        <div class="site-search-results"></div>
      </div>
    `;
    document.body.appendChild(searchDialog);

    const searchInput = searchDialog.querySelector<HTMLInputElement>("#site-search-input");
    const searchStatus = searchDialog.querySelector<HTMLParagraphElement>(".site-search-status");
    const searchResults = searchDialog.querySelector<HTMLDivElement>(".site-search-results");
    const closeSearch = () => searchDialog.close();

    const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

    const renderResults = () => {
      const query = normalize(searchInput?.value ?? "");
      if (!searchResults || !searchStatus) return;

      const matches = query
        ? searchPages.filter((page) => {
            const searchable = normalize(`${page.title} ${page.description} ${page.keywords}`);
            return query.split(" ").every((word) => searchable.includes(word));
          })
        : searchPages.slice(0, 6);

      searchStatus.textContent = query
        ? `${matches.length} result${matches.length === 1 ? "" : "s"} found`
        : "Popular pages";

      searchResults.innerHTML = matches.map((page) => `
        <a class="site-search-result" href="${page.href}">
          <span>
            <strong>${page.title}</strong>
            <small>${page.description}</small>
          </span>
          <b aria-hidden="true">&rarr;</b>
        </a>
      `).join("");

      if (matches.length === 0) {
        searchResults.innerHTML = `<p class="site-search-empty">No results found. Try “Quran”, “SAT”, “Math”, or “Forex”.</p>`;
      }
    };

    const openSearch = () => {
      if (typeof searchDialog.showModal === "function") {
        searchDialog.showModal();
      } else {
        searchDialog.setAttribute("open", "");
      }
      renderResults();
      window.setTimeout(() => searchInput?.focus(), 50);
    };

    document.querySelectorAll<HTMLButtonElement>(".nav-search, .crypto-search").forEach((button) => {
      button.addEventListener("click", openSearch);
    });

    searchInput?.addEventListener("input", renderResults);
    searchInput?.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      const firstResult = searchResults?.querySelector<HTMLAnchorElement>("a");
      firstResult?.click();
    });
    searchDialog.querySelector(".site-search-close")?.addEventListener("click", closeSearch);
    searchDialog.addEventListener("click", (event) => {
      if (event.target === searchDialog) closeSearch();
    });

    const closeNavigation = () => {
      document.querySelectorAll(".nav-links, .crypto-nav-links").forEach((menu) => {
        menu.classList.remove("open");
      });
      document.querySelectorAll(
        ".nav-dropdown, .crypto-nav-dropdown",
      ).forEach((dropdown) => {
        dropdown.classList.remove("open");
      });
      document.querySelectorAll(
        ".menu-toggle, .crypto-menu-toggle, .nav-dropdown-toggle",
      ).forEach((toggle) => {
        toggle.setAttribute("aria-expanded", "false");
      });
    };

    const onOutsidePress = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target) return;
      if (
        target.closest(".navbar")
        || target.closest(".crypto-navbar")
      ) {
        return;
      }
      closeNavigation();
    };

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeNavigation();
    };

    const onResize = () => {
      if (window.innerWidth > 1129) closeNavigation();
    };

    document.addEventListener("pointerdown", onOutsidePress);
    document.addEventListener("keydown", onEscape);
    window.addEventListener("resize", onResize);

    return () => {
      searchDialog.remove();
      document.removeEventListener("pointerdown", onOutsidePress);
      document.removeEventListener("keydown", onEscape);
      window.removeEventListener("resize", onResize);
    };
  }, [scripts]);

  return null;
}
