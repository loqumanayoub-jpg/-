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
      menuToggle.setAttribute("aria-label", open ? "سدّ القائمة" : "حلّ القائمة");
      nav.classList.toggle("open", open);
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "حلّ القائمة");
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

  document.querySelectorAll(".photo-art img").forEach((image) => {
    image.addEventListener("error", () => {
      image.hidden = true;
      image.parentElement.classList.add("image-fallback");
    }, { once: true });
  });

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
      glow.style.insetInlineStart = `${window.innerWidth - event.clientX}px`;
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
    track.scrollBy({ left: button.dataset.slide === "next" ? -distance : distance, behavior: "smooth" });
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
    const estimate = new Date(Date.UTC(2027, 1, 8, 18));
    const lunarYear = 354.367 * 86400000;
    while (estimate.getTime() <= Date.now()) estimate.setTime(estimate.getTime() + lunarYear);
    const target = estimate.getTime();
    const format = new Intl.NumberFormat("en-US");
    const tick = () => {
      const remaining = Math.max(0, target - Date.now());
      parts.days.textContent = format.format(Math.floor(remaining / 86400000));
      parts.hours.textContent = format.format(Math.floor((remaining / 3600000) % 24));
      parts.minutes.textContent = format.format(Math.floor((remaining / 60000) % 60));
      parts.seconds.textContent = format.format(Math.floor((remaining / 1000) % 60));
      if (remaining === 0 && note) note.textContent = "رمضان مبارك! الله يدخلو عليكم بالصحة.";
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
      message.textContent = "شكراً! هاد التسجيل غير للتجربة، والإيميل ديالك ما تصيفط لحتى جهة.";
      newsletter.reset();
    });
  }

  const menuGrid = document.querySelector("#menu-grid");
  if (menuGrid) {
    const addButtons = Array.from(menuGrid.querySelectorAll(".add-to-cart"));
    const products = new Map(addButtons.map((button) => [button.dataset.name, {
      name: button.dataset.name,
      price: Number(button.dataset.price),
      image: button.dataset.image
    }]));
    const aliases = new Map([
      ["Chebakia", "الشباكية"],
      ["Briouates", "البريوات"],
      ["M'hanncha", "المحنشة"],
      ["Blighat au sésame", "بليغات بالزنجلان"]
    ]);
    const cartItems = document.querySelector("[data-cart-items]");
    const cartCount = document.querySelector("[data-cart-count]");
    const cartTotal = document.querySelector("[data-cart-total]");
    const storageKey = "ramadanSweetsCart";
    const formatNumber = new Intl.NumberFormat("en-US");
    let cart = [];
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if (Array.isArray(saved)) {
        cart = saved.flatMap((item) => {
          if (!item || typeof item.name !== "string" || !Number.isInteger(item.quantity) || item.quantity < 1) return [];
          const name = aliases.get(item.name) || item.name;
          const product = products.get(name);
          return product ? [{ ...product, quantity: item.quantity }] : [];
        });
      }
    } catch (error) {
      console.warn("ما قدرناش نقراو السلة المحفوظة.", error);
    }

    const saveCart = () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(cart));
      } catch (error) {
        console.warn("ما قدرناش نحفظو السلة فهاد المتصفح.", error);
      }
    };
    const renderCart = () => {
      const count = cart.reduce((sum, item) => sum + item.quantity, 0);
      const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      cartCount.textContent = formatNumber.format(count);
      cartTotal.textContent = formatNumber.format(total);
      if (cart.length === 0) {
        cartItems.replaceChildren(Object.assign(document.createElement("p"), {
          className: "cart-empty",
          textContent: "السلة ديالك خاوية"
        }));
        return;
      }
      cartItems.replaceChildren(...cart.map((item, index) => {
        const row = document.createElement("div");
        row.className = "cart-line";
        const image = document.createElement("img");
        image.src = item.image;
        image.alt = "";
        image.width = 72;
        image.height = 72;
        image.loading = "lazy";
        image.decoding = "async";
        const details = document.createElement("div");
        details.className = "cart-line-details";
        const label = document.createElement("strong");
        label.textContent = item.name;
        const price = document.createElement("span");
        price.textContent = `${formatNumber.format(item.price * item.quantity)} درهم`;
        details.append(label, price);
        const controls = document.createElement("div");
        controls.className = "quantity-controls";
        const decrease = document.createElement("button");
        decrease.type = "button";
        decrease.textContent = "−";
        decrease.setAttribute("aria-label", `نقص وحدة من ${item.name}`);
        decrease.addEventListener("click", () => changeQuantity(index, -1));
        const quantity = document.createElement("span");
        quantity.textContent = formatNumber.format(item.quantity);
        const increase = document.createElement("button");
        increase.type = "button";
        increase.textContent = "+";
        increase.setAttribute("aria-label", `زيد وحدة من ${item.name}`);
        increase.addEventListener("click", () => changeQuantity(index, 1));
        controls.append(decrease, quantity, increase);
        row.append(image, details, controls);
        return row;
      }));
    };
    const changeQuantity = (index, amount) => {
      cart[index].quantity += amount;
      if (cart[index].quantity <= 0) cart.splice(index, 1);
      saveCart();
      renderCart();
    };

    addButtons.forEach((button) => button.addEventListener("click", () => {
      const item = cart.find((entry) => entry.name === button.dataset.name);
      if (item) item.quantity++;
      else cart.push({ ...products.get(button.dataset.name), quantity: 1 });
      saveCart();
      renderCart();
    }));
    document.querySelector("[data-cart-clear]").addEventListener("click", () => {
      cart = [];
      saveCart();
      renderCart();
    });
    renderCart();

    const speechStatus = document.querySelector("[data-speech-status]");
    document.querySelectorAll("[data-speak]").forEach((button) => button.addEventListener("click", () => {
      if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
        speechStatus.textContent = "التلفون ولا المتصفح ديالك ما كيدعمش القراءة بالصوت.";
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(`${button.dataset.name}، الثمن ${button.dataset.price} درهم`);
      utterance.lang = "ar-SA";
      window.speechSynthesis.speak(utterance);
      speechStatus.textContent = "";
    }));
  }

  const copyButton = document.querySelector("[data-copy-caption]");
  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const caption = document.querySelector("#social-caption").innerText;
      const feedback = document.querySelector(".copy-feedback");
      try {
        await navigator.clipboard.writeText(caption);
        feedback.textContent = "تنسخ الكلام.";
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
        feedback.textContent = copied ? "تنسخ الكلام." : "ما قدرناش ننسخو الكلام. اختارو ونسخوه.";
      }
      window.setTimeout(() => { feedback.textContent = ""; }, 3000);
    });
  }

  const shareButton = document.querySelector("[data-share]");
  if (shareButton) {
    shareButton.addEventListener("click", async () => {
      const shareData = { title: "حلويات رمضان", text: "حلاوة رمضان كتجمعنا 🌙", url: window.location.href };
      if (navigator.share) {
        try { await navigator.share(shareData); } catch (error) {
          if (error.name !== "AbortError") console.warn("ما قدرناش نشاركو الرابط.", error);
        }
      } else {
        const feedback = document.querySelector(".share-note");
        try {
          await navigator.clipboard.writeText(window.location.href);
          feedback.textContent = "تنسخ الرابط.";
        } catch (error) {
          feedback.textContent = "نسخ الرابط من العنوان لفوق وشاركو.";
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
