(function () {
    "use strict";

    var config = window.QSTAMPS_CONFIG || {};
    var categories = window.QSTAMPS_CATEGORIES || [];
    var products = window.QSTAMPS_PRODUCTS || [];
    var PENDING = "To be added";

    var root = document.documentElement;
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- Helpers ---------- */

    function $(sel, ctx) { return (ctx || document).querySelector(sel); }
    function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }

    function clean(value) { return (value == null ? "" : String(value)).trim(); }

    function categoryLabel(id) {
        for (var i = 0; i < categories.length; i++) {
            if (categories[i].id === id) return categories[i].label;
        }
        return "";
    }

    /* ---------- Messenger ---------- */

    function getMessengerUrl() {
        var url = clean(config.messengerUrl);
        if (url) return url;
        var page = clean(config.facebookPage)
            .replace(/^https?:\/\/(www\.|m\.)?(facebook|fb)\.com\//i, "")
            .replace(/[/?#].*$/, "");
        return page ? "https://m.me/" + encodeURIComponent(page) : "";
    }

    var messengerUrl = getMessengerUrl();

    var toastEl = $("#toast");
    var toastTimer;
    function toast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add("is-visible");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 3600);
    }

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; });
        }
        return Promise.resolve(false);
    }

    function setupMessengerLink(el) {
        if (messengerUrl) {
            el.setAttribute("href", messengerUrl);
            el.setAttribute("target", "_blank");
            el.setAttribute("rel", "noopener");
        }
    }

    // One click handler for every Messenger link, including product inquiry buttons.
    document.addEventListener("click", function (e) {
        var link = e.target.closest("[data-messenger]");
        if (!link) return;

        if (!messengerUrl) {
            e.preventDefault();
            toast("Messenger inquiries are coming soon.");
            if (window.console) console.warn("Q Stamps: set facebookPage or messengerUrl in assets/js/config.js");
            return;
        }

        var message = link.getAttribute("data-inquiry");
        if (message) {
            // Copy the product details so the customer can paste them straight into the chat.
            copyText(message).then(function (ok) {
                toast(ok ? "Product details copied. Paste them into Messenger." : "Opening Messenger…");
            });
        }
    });

    $all("[data-messenger]").forEach(setupMessengerLink);

    /* ---------- Header / navigation ---------- */

    var header = $(".site-header");
    var navToggle = $(".nav-toggle");

    function setNav(open) {
        header.classList.toggle("nav-open", open);
        navToggle.setAttribute("aria-expanded", String(open));
        navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }

    if (navToggle) {
        navToggle.addEventListener("click", function () {
            setNav(!header.classList.contains("nav-open"));
        });
        $all(".site-nav a").forEach(function (a) {
            a.addEventListener("click", function () { setNav(false); });
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && header.classList.contains("nav-open")) {
                setNav(false);
                navToggle.focus();
            }
        });
    }

    function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- Catalogue ---------- */

    // Number placeholder products within each category so they are easy to tell apart.
    var counters = {};
    var items = products.map(function (p) {
        var cat = clean(p.category);
        counters[cat] = (counters[cat] || 0) + 1;
        var label = categoryLabel(cat);
        var name = clean(p.name);
        var item = {
            category: cat,
            categoryLabel: label,
            name: name,
            displayName: name || (label.replace(/s$/, "") || "Product") + " " + String(counters[cat]).padStart(2, "0"),
            isPlaceholder: !name,
            size: clean(p.size),
            code: clean(p.code),
            price: clean(p.price),
            image: clean(p.image)
        };
        item.search = [item.displayName, item.code, item.size, label, cat].join(" ").toLowerCase();
        return item;
    });

    var state = { category: "all", query: "" };

    var grid = $("#product-grid");
    var filtersEl = $("#filters");
    var countEl = $("#results-count");
    var emptyEl = $("#empty-state");
    var searchInput = $("#product-search");
    var clearBtn = $(".search-clear");

    function renderFilters() {
        var chips = [{ id: "all", label: "All", count: items.length }].concat(categories.map(function (c) {
            return {
                id: c.id,
                label: c.label.replace(/ Stamps$/, ""),
                count: items.filter(function (i) { return i.category === c.id; }).length
            };
        }));

        filtersEl.innerHTML = chips.map(function (c) {
            return '<button type="button" class="chip" data-category="' + escapeHtml(c.id) + '" aria-pressed="' + (state.category === c.id) + '">' +
                escapeHtml(c.label) + '<span class="chip-count">' + c.count + "</span></button>";
        }).join("");
    }

    function field(label, value) {
        return "<div><dt>" + label + "</dt><dd" + (value ? "" : ' class="is-pending"') + ">" +
            escapeHtml(value || PENDING) + "</dd></div>";
    }

    function inquiryText(item) {
        return "Hi Q Stamps! I'd like to inquire about: " + item.displayName +
            " (" + item.categoryLabel + ")" +
            (item.code ? ", item code " + item.code : "") +
            (item.size ? ", size " + item.size : "") + ".";
    }

    function cardHtml(item, index) {
        var media = item.image
            ? '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.displayName) + '" loading="lazy" decoding="async">'
            : '<div class="ph ph-product"><svg class="ph-icon" aria-hidden="true"><use href="#i-stamp"/></svg><span class="ph-label">Photo to be added</span></div>';

        return '<article class="card" style="--i:' + Math.min(index, 12) + '">' +
            '<div class="card-media">' + media +
                '<span class="card-tag">' + escapeHtml(item.categoryLabel.replace(/ Stamps$/, "")) + "</span>" +
            "</div>" +
            '<div class="card-body">' +
                (item.isPlaceholder ? '<span class="card-flag">Placeholder</span>' : "") +
                '<h3 class="card-title">' + escapeHtml(item.displayName) + "</h3>" +
                '<dl class="card-specs">' + field("Size", item.size) + field("Item code", item.code) + "</dl>" +
                '<div class="card-foot">' +
                    '<p class="card-price' + (item.price ? "" : " is-pending") + '">' +
                        (item.price ? escapeHtml(item.price) : "Price to be added") + "</p>" +
                    '<a class="btn btn-inquire" href="#contact" data-messenger data-inquiry="' + escapeHtml(inquiryText(item)) + '"' +
                        ' aria-label="Inquire about ' + escapeHtml(item.displayName) + '">' +
                        '<svg class="icon" aria-hidden="true"><use href="#i-messenger"/></svg>Inquire</a>' +
                "</div>" +
            "</div>" +
        "</article>";
    }

    function applyFilters() {
        var words = state.query.toLowerCase().split(/\s+/).filter(Boolean);
        var visible = items.filter(function (item) {
            if (state.category !== "all" && item.category !== state.category) return false;
            return words.every(function (w) { return item.search.indexOf(w) !== -1; });
        });

        grid.innerHTML = visible.map(cardHtml).join("");
        $all("[data-messenger]", grid).forEach(setupMessengerLink);

        emptyEl.hidden = visible.length > 0;
        grid.hidden = visible.length === 0;

        var where = state.category === "all" ? "" : " in " + categoryLabel(state.category);
        countEl.textContent = visible.length
            ? "Showing " + visible.length + " of " + items.length + " products" + where
            : "No products found" + where;

        $all(".chip", filtersEl).forEach(function (chip) {
            chip.setAttribute("aria-pressed", String(chip.getAttribute("data-category") === state.category));
        });
    }

    function setCategory(id) {
        state.category = id || "all";
        applyFilters();
    }

    if (grid && filtersEl) {
        renderFilters();
        applyFilters();

        filtersEl.addEventListener("click", function (e) {
            var chip = e.target.closest(".chip");
            if (chip) setCategory(chip.getAttribute("data-category"));
        });

        var searchTimer;
        searchInput.addEventListener("input", function () {
            clearBtn.hidden = !searchInput.value;
            clearTimeout(searchTimer);
            searchTimer = setTimeout(function () {
                state.query = searchInput.value.trim();
                applyFilters();
            }, 120);
        });

        clearBtn.addEventListener("click", function () {
            searchInput.value = "";
            clearBtn.hidden = true;
            state.query = "";
            applyFilters();
            searchInput.focus();
        });

        $("#reset-filters").addEventListener("click", function () {
            searchInput.value = "";
            clearBtn.hidden = true;
            state.query = "";
            setCategory("all");
        });

        // Collection cards open the catalogue already filtered to that category.
        $all("[data-filter]").forEach(function (el) {
            el.addEventListener("click", function () { setCategory(el.getAttribute("data-filter")); });
        });
    }

    /* ---------- Scroll reveal ---------- */

    if ("IntersectionObserver" in window && !reduceMotion) {
        root.classList.add("reveal-ready");
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    io.unobserve(entry.target);
                }
            });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
        $all("[data-reveal]").forEach(function (el) { io.observe(el); });
    }

    /* ---------- Footer year ---------- */

    var year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
})();
