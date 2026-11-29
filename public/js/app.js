"use strict";


function normalizeText(text) {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}


function setSelectValue(select, value) {
    if ([...select.options].some((option) => option.value === value)) {
        select.value = value;
    }
}


class StoryCard {
    constructor(element) {
        this.element = element;
        this.id = Number(element.dataset.id);
        this.status = element.dataset.status;
        this.title = element.dataset.title;
        this.searchText = normalizeText(`${element.dataset.title} ${element.dataset.description}`);
    }

    matches(status, query) {
        const statusMatches = status === "all" || this.status === status;
        const queryMatches = query === "" || this.searchText.includes(query);
        return statusMatches && queryMatches;
    }

    setVisible(visible) {
        this.element.style.display = visible ? "" : "none";
    }
}


class FilterPreferences {
    constructor(key) {
        this.key = key;
    }

    load() {
        try {
            return JSON.parse(localStorage.getItem(this.key)) ?? {};
        } catch {
            return {};
        }
    }

    save(values) {
        try {
            localStorage.setItem(this.key, JSON.stringify(values));
        } catch {

        }
    }

    clear() {
        try {
            localStorage.removeItem(this.key);
        } catch {

        }
    }
}


class StoryList {
    constructor() {
        this.container = document.querySelector(".owned-stories");
        this.createButton = this.container.querySelector(".create-story");
        this.cards = [...this.container.querySelectorAll(".owned-card")].map((el) => new StoryCard(el));

        this.searchInput = document.querySelector("#story-search");
        this.statusSelect = document.querySelector("#story-filter");
        this.sortSelect = document.querySelector("#sort");
        this.resetButton = document.querySelector("#filter-reset");
        this.counter = document.querySelector("#story-counter");
        this.emptyMessage = document.querySelector("#story-empty");

        this.preferences = new FilterPreferences("storylib.storyFilter");
        this.restorePreferences();
        this.bindEvents();
        this.update();
    }

    restorePreferences() {
        const saved = this.preferences.load();
        this.searchInput.value = saved.query ?? "";
        setSelectValue(this.statusSelect, saved.status);
        setSelectValue(this.sortSelect, saved.sort);
    }

    bindEvents() {
        this.searchInput.addEventListener("input", () => this.update());
        this.statusSelect.addEventListener("change", () => this.update());
        this.sortSelect.addEventListener("change", () => this.update());
        this.resetButton.addEventListener("click", () => this.reset());
        this.searchInput.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                this.searchInput.value = "";
                this.update();
            }
        });
    }

    getSortedCards() {
        const sorters = {
            newest: (a, b) => b.id - a.id,
            oldest: (a, b) => a.id - b.id,
            title: (a, b) => a.title.localeCompare(b.title, "sk"),
        };
        return [...this.cards].sort(sorters[this.sortSelect.value] ?? sorters.newest);
    }

    update() {
        const status = this.statusSelect.value;
        const query = normalizeText(this.searchInput.value.trim());
        let visibleCount = 0;

        for (const card of this.getSortedCards()) {
            const visible = card.matches(status, query);
            card.setVisible(visible);
            if (visible) {
                visibleCount++;
            }

            this.container.insertBefore(card.element, this.createButton);
        }

        this.counter.textContent = `Showing ${visibleCount} of ${this.cards.length}`;
        this.emptyMessage.hidden = visibleCount > 0;
        this.preferences.save({
            query: this.searchInput.value,
            status: this.statusSelect.value,
            sort: this.sortSelect.value,
        });
    }

    reset() {
        this.searchInput.value = "";
        this.statusSelect.value = "all";
        this.sortSelect.value = "newest";
        this.preferences.clear();
        this.update();
    }
}


class ConfirmDialogs {
    static init() {
        document.querySelectorAll("form[data-confirm]").forEach((form) => {
            form.addEventListener("submit", (event) => {
                if (!window.confirm(form.dataset.confirm)) {
                    event.preventDefault();
                }
            });
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.querySelector(".owned-stories")) {
        new StoryList();
    }
    ConfirmDialogs.init();
});