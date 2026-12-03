(() => {
  "use strict";
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");

  const updateHeader = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 24);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") !== "true";
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      nav.classList.toggle("open", open);
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Ouvrir le menu");
      nav.classList.remove("open");
    }));
  }

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const parallaxElements = document.querySelectorAll("[data-parallax]");
  if (parallaxElements.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let frameRequested = false;
    const updateParallax = () => {
      parallaxElements.forEach((element) => {
        const rect = element.getBoundingClientRect();
        const offset = Math.max(-18, Math.min(18, (window.innerHeight / 2 - (rect.top + rect.height / 2)) * 0.035));
        element.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
      });
      frameRequested = false;
    };
    window.addEventListener("scroll", () => {
      if (frameRequested) return;
      frameRequested = true;
      window.requestAnimationFrame(updateParallax);
    }, { passive: true });
    updateParallax();
  }

  const glow = document.querySelector(".cursor-glow");
  if (glow && window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.addEventListener("pointermove", (event) => {
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
    }, { passive: true });
  }

  document.querySelectorAll(".tilt-card").forEach((card) => {
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg) translateY(-2px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });

  const track = document.querySelector("#featured-track");
  document.querySelectorAll("[data-slide]").forEach((button) => button.addEventListener("click", () => {
    if (!track) return;
    const card = track.querySelector(".sweet-card");
    const distance = card ? card.getBoundingClientRect().width + 20 : 280;
    track.scrollBy({ left: button.dataset.slide === "next" ? distance : -distance, behavior: "smooth" });
  }));

  const countdown = document.querySelector("[data-countdown]");
  if (countdown) {
    const parts = {
      days: countdown.querySelector("[data-days]"),
      hours: countdown.querySelector("[data-hours]"),
      minutes: countdown.querySelector("[data-minutes]"),
      seconds: countdown.querySelector("[data-seconds]")
    };
    const note = document.querySelector("[data-countdown-note]");
    const nextRamadanStart = () => {
      const now = Date.now();
      const estimate = new Date(Date.UTC(2027, 1, 8, 18));
      const lunarYear = 354.367 * 86400000;
      while (estimate.getTime() <= now) estimate.setTime(estimate.getTime() + lunarYear);
      return estimate;
    };
    const target = nextRamadanStart();
    const format = new Intl.NumberFormat("fr-FR");
    const tick = () => {
      const remaining = Math.max(0, target.getTime() - Date.now());
      const days = Math.floor(remaining / 86400000);
      parts.days.textContent = format.format(days);
      parts.hours.textContent = format.format(Math.floor((remaining / 3600000) % 24));
      parts.minutes.textContent = format.format(Math.floor((remaining / 60000) % 60));
      parts.seconds.textContent = format.format(Math.floor((remaining / 1000) % 60));
      if (remaining === 0 && note) note.textContent = "Le Ramadan est arrivé. Nous vous souhaitons un mois lumineux !";
    };
    tick();
    window.setInterval(tick, 1000);
  }

  const newsletter = document.querySelector("[data-newsletter]");
  if (newsletter) {
    newsletter.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = newsletter.querySelector('input[type="email"]');
      const message = newsletter.querySelector(".form-message");
      if (!email.checkValidity()) {
        email.reportValidity();
        return;
      }
      message.textContent = "Merci pour votre inscription ! Ceci est une démonstration : votre adresse n’a été transmise à aucun service.";
      newsletter.reset();
    });
  }

  const menuGrid = document.querySelector("#menu-grid");
  if (menuGrid) {
    const cards = Array.from(menuGrid.querySelectorAll(".menu-card"));
    const search = document.querySelector("#sweet-search");
    const emptyState = document.querySelector("#empty-state");
    let activeFilter = "all";
    const applyFilters = () => {
      const query = (search.value || "").trim().toLocaleLowerCase("fr");
      let shown = 0;
      cards.forEach((card) => {
        const categoryMatches = activeFilter === "all" || card.dataset.category === activeFilter;
        const nameMatches = (card.dataset.name || "").toLocaleLowerCase("fr").includes(query);
        const visible = categoryMatches && nameMatches;
        card.hidden = !visible;
        if (visible) shown++;
      });
      emptyState.hidden = shown !== 0;
    };
    document.querySelectorAll("[data-filter]").forEach((button) => button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((filterButton) => {
        const selected = filterButton === button;
        filterButton.classList.toggle("active", selected);
        filterButton.setAttribute("aria-pressed", String(selected));
      });
      applyFilters();
    }));
    search.addEventListener("input", applyFilters);

    const cartItems = document.querySelector("[data-cart-items]");
    const cartCount = document.querySelector("[data-cart-count]");
    const cartTotal = document.querySelector("[data-cart-total]");
    const storageKey = "ramadanSweetsCart";
    let cart = [];
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if (Array.isArray(saved)) cart = saved.filter((item) =>
        item && typeof item.name === "string" && Number.isFinite(item.price) && Number.isInteger(item.quantity) && item.quantity > 0
      );
    } catch (error) {
      console.warn("Impossible de lire le panier enregistré.", error);
    }

    const formatNumber = new Intl.NumberFormat("fr-FR");
    const saveCart = () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(cart));
      } catch (error) {
        console.warn("Impossible d’enregistrer le panier dans ce navigateur.", error);
      }
    };
    const renderCart = () => {
      const count = cart.reduce((sum, item) => sum + item.quantity, 0);
      const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      cartCount.textContent = formatNumber.format(count);
      cartTotal.textContent = formatNumber.format(total);
      if (cart.length === 0) {
        cartItems.innerHTML = '<p class="cart-empty">Votre panier est vide. Choisissez une douceur ✦</p>';
        return;
      }
      cartItems.replaceChildren(...cart.map((item, index) => {
        const row = document.createElement("div");
        row.className = "cart-line";
        const label = document.createElement("strong");
        label.textContent = `${item.name} × ${formatNumber.format(item.quantity)}`;
        const price = document.createElement("span");
        price.textContent = `${formatNumber.format(item.price * item.quantity)} DH`;
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Retirer";
        remove.setAttribute("aria-label", `Retirer ${item.name} du panier`);
        remove.addEventListener("click", () => {
          cart.splice(index, 1);
          saveCart();
          renderCart();
        });
        row.append(label, price, remove);
        return row;
      }));
    };
    document.querySelectorAll(".add-to-cart").forEach((button) => button.addEventListener("click", () => {
      const item = cart.find((entry) => entry.name === button.dataset.name);
      if (item) item.quantity++;
      else cart.push({ name: button.dataset.name, price: Number(button.dataset.price), quantity: 1 });
      saveCart();
      renderCart();
      button.innerHTML = "Ajouté au panier <span>✓</span>";
      window.setTimeout(() => { button.innerHTML = 'Ajouter au panier <span>＋</span>'; }, 1100);
    }));
    document.querySelector("[data-cart-clear]").addEventListener("click", () => {
      cart = [];
      saveCart();
      renderCart();
    });
    renderCart();
  }

  const copyButton = document.querySelector("[data-copy-caption]");
  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const caption = document.querySelector("#social-caption").innerText;
      const feedback = document.querySelector(".copy-feedback");
      try {
        await navigator.clipboard.writeText(caption);
        feedback.textContent = "La légende a été copiée.";
      } catch (error) {
        const textarea = document.createElement("textarea");
        textarea.value = caption;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.append(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        textarea.remove();
        feedback.textContent = copied ? "La légende a été copiée." : "La copie automatique a échoué. Sélectionnez le texte et copiez-le manuellement.";
      }
      window.setTimeout(() => { feedback.textContent = ""; }, 3000);
    });
  }

  const shareButton = document.querySelector("[data-share]");
  if (shareButton) {
    shareButton.addEventListener("click", async () => {
      const shareData = { title: "Douceurs du Ramadan", text: "Les soirées du Ramadan ont un goût de retrouvailles 🌙", url: window.location.href };
      if (navigator.share) {
        try { await navigator.share(shareData); } catch (error) {
          if (error.name !== "AbortError") console.warn("Impossible de partager le lien.", error);
        }
      } else {
        const feedback = document.querySelector(".share-note");
        try {
          await navigator.clipboard.writeText(window.location.href);
          feedback.textContent = "Le lien de cette page a été copié.";
        } catch (error) {
          feedback.textContent = "Copiez l’adresse de la page depuis la barre du navigateur pour la partager.";
        }
      }
    });
  }

  const postFrame = document.querySelector(".post-preview-frame");
  const postPreview = postFrame && postFrame.querySelector("iframe");
  if (postFrame && postPreview && "ResizeObserver" in window) {
    const resizePreview = new ResizeObserver((entries) => {
      const width = entries[0].contentRect.width;
      postPreview.style.transform = `scale(${width / 1200})`;
    });
    resizePreview.observe(postFrame);
  }
})();
