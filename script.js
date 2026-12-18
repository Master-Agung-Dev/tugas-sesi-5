(function () {
  const PRODUCTS = [
    {
      id: 1,
      name: "Rolex Submariner Date 126610LN",
      category: "Sports & Diver",
      price: 235000000,
      stock: 3,
      image: "assets/images/catalog/rolex submariner date.jpg",
      description:
        "Oystersteel 41mm dengan bezel Cerachrom hitam dan kaliber otomatis 3235 berpresisi tinggi.",
    },
    {
      id: 2,
      name: "Patek Philippe Nautilus 5711/1A",
      category: "Sports & Diver",
      price: 1850000000,
      stock: 1,
      image: "assets/images/catalog/patek philipe nautulius.jpg",
      description:
        "Siluet porthole ikonik dengan dial biru horizontal embossed dan rantai baja terintegrasi.",
    },
    {
      id: 3,
      name: "Audemars Piguet Royal Oak 15500ST",
      category: "Sports & Diver",
      price: 785000000,
      stock: 2,
      image: "assets/images/catalog/audemars piguet.jpg",
      description:
        "Bezel oktagonal ikonik dengan delapan sekrup heksagonal dan dial Grande Tapisserie biru.",
    },
    {
      id: 4,
      name: "Rolex Cosmograph Daytona 126500LN",
      category: "Chronograph",
      price: 540000000,
      stock: 2,
      image: "assets/images/catalog/rolex cosmograph daytona.jpg",
      description:
        "Kronograf balap legendaris dengan dial putih kontras, bezel Cerachrom, dan kaliber 4131.",
    },
    {
      id: 5,
      name: "Patek Philippe Calatrava 6119R",
      category: "Dress Watch",
      price: 590000000,
      stock: 2,
      image: "assets/images/catalog/patek philipe calatrava.jpg",
      description:
        "Rose gold 18k ultra-tipis dengan motif Clous de Paris dan tali kulit buaya cokelat gelap.",
    },
    {
      id: 6,
      name: "Rolex GMT-Master II 126710BLNR",
      category: "GMT & Travel",
      price: 295000000,
      stock: 4,
      image: "assets/images/catalog/rolex gmt master II.jpg",
      description:
        "Penunjuk dua zona waktu dengan bezel keramik dua warna biru-hitam dan rantai Jubilee.",
    },
    {
      id: 7,
      name: "Richard Mille RM 011 Titanium",
      category: "Complications & RM",
      price: 3450000000,
      stock: 1,
      image: "assets/images/catalog/richard mile rm.jpg",
      description:
        "Casing tonneau titanium grade 5 dengan arsitektur kaliber skeletonized dan flyback chronograph.",
    },
    {
      id: 8,
      name: "A. Lange & Söhne Lange 1 Platinum",
      category: "Dress Watch",
      price: 760000000,
      stock: 2,
      image: "assets/images/catalog/a.lange & sohne lange.jpg",
      description:
        "Desain dial asimetris khas Glashütte dalam platinum 950 dengan jendela tanggal ganda.",
    },
    {
      id: 9,
      name: "Omega Speedmaster Moonwatch",
      category: "Chronograph",
      price: 128000000,
      stock: 5,
      image: "assets/images/catalog/omega speedmaster.jpg",
      description:
        "Kronograf mekanis manual-winding Co-Axial Master Chronometer dengan warisan eksplorasi klasik.",
    },
  ];

  const FALLBACK_SVG =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">' +
        '<rect width="800" height="600" fill="#142A40"/>' +
        '<text x="50%" y="50%" fill="#B99A62" font-family="Georgia, serif" font-size="28" text-anchor="middle" dominant-baseline="middle">Cihuy Timepieces</text>' +
        "</svg>",
    );

  const ITEMS_PER_PAGE = 6;
  let currentPage = 1;
  let activeModalProduct = null;
  let cart = [];

  try {
    const saved = localStorage.getItem("cihuy_cart");
    if (saved) cart = JSON.parse(saved);
  } catch (e) {
    cart = [];
  }

  const productGrid = document.getElementById("productGrid");
  const emptyState = document.getElementById("emptyState");
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const categoryFilter = document.getElementById("categoryFilter");
  const sortSelect = document.getElementById("sortSelect");
  const resetAllBtn = document.getElementById("resetAllBtn");
  const pageStatus = document.getElementById("pageStatus");
  const pagination = document.getElementById("pagination");
  const productCount = document.getElementById("productCount");
  const cartCount = document.getElementById("cartCount");
  const cartCountMobile = document.getElementById("cartCountMobile");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const cartTotal = document.getElementById("cartTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const checkoutFeedback = document.getElementById("checkoutFeedback");

  const detailModalEl = document.getElementById("detailModal");
  const detailModal = new bootstrap.Modal(detailModalEl);
  const cartOffcanvasEl = document.getElementById("cartOffcanvas");
  const cartOffcanvas = new bootstrap.Offcanvas(cartOffcanvasEl);

  function formatRupiah(amount) {
    return "Rp " + amount.toLocaleString("id-ID");
  }

  function saveCart() {
    try {
      localStorage.setItem("cihuy_cart", JSON.stringify(cart));
    } catch (e) {}
  }

  function getFilteredProducts() {
    const q = searchInput.value.trim().toLowerCase();
    const cat = categoryFilter.value;
    const sort = sortSelect.value;

    let list = PRODUCTS.filter(function (item) {
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      const matchesCat = cat === "Semua Kategori" || item.category === cat;
      return matchesQuery && matchesCat;
    });

    if (sort === "Harga: Murah ke Mahal") {
      list = list.slice().sort(function (a, b) {
        return a.price - b.price;
      });
    } else if (sort === "Harga: Mahal ke Murah") {
      list = list.slice().sort(function (a, b) {
        return b.price - a.price;
      });
    }
    return list;
  }

  function buildQtyOptions(stock) {
    let html = "";
    const maxOpt = Math.min(stock, 4);
    for (let i = 1; i <= maxOpt; i++) {
      const label = i === 4 && stock > 4 ? "4+" : String(i);
      html += '<option value="' + i + '">' + label + "</option>";
    }
    return html;
  }

  function renderProducts() {
    const filtered = getFilteredProducts();
    const totalItems = filtered.length;
    productCount.textContent = totalItems + " Koleksi";

    const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
    if (currentPage > totalPages) currentPage = 1;

    if (totalItems === 0) {
      productGrid.innerHTML = "";
      emptyState.classList.remove("d-none");
      pageStatus.textContent = "Menampilkan 0 dari 0 koleksi";
      pagination.innerHTML = "";
      return;
    }

    emptyState.classList.add("d-none");
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIdx = Math.min(startIdx + ITEMS_PER_PAGE, totalItems);
    const pageItems = filtered.slice(startIdx, endIdx);

    pageStatus.textContent =
      "Menampilkan " +
      (startIdx + 1) +
      "–" +
      endIdx +
      " dari " +
      totalItems +
      " koleksi";

    productGrid.innerHTML = pageItems
      .map(function (watch) {
        return (
          '<div class="col-12 col-md-6 col-lg-4">' +
          '<article class="watch-card">' +
          '<div class="watch-img-wrap">' +
          '<img src="' +
          watch.image +
          '" alt="' +
          watch.name +
          '" onerror="this.onerror=null;this.src=\'' +
          FALLBACK_SVG +
          "';\">" +
          "</div>" +
          '<div class="p-4 d-flex flex-column flex-grow-1">' +
          '<div class="d-flex justify-content-between align-items-center mb-2">' +
          '<span class="watch-category-badge">' +
          watch.category +
          "</span>" +
          '<span class="small tabular-nums" style="color: var(--ink-secondary);">Stok: ' +
          watch.stock +
          "</span>" +
          "</div>" +
          '<h3 class="h4 fw-semibold mb-2" style="color: var(--midnight-navy);">' +
          watch.name +
          "</h3>" +
          '<p class="watch-desc-clamp mb-3">' +
          watch.description +
          "</p>" +
          '<div class="mt-auto pt-3 border-top" style="border-color: var(--subtle-border) !important;">' +
          '<div class="d-flex align-items-center justify-content-between mb-3">' +
          '<div class="watch-price tabular-nums">' +
          formatRupiah(watch.price) +
          "</div>" +
          '<select class="form-select form-select-sm luxury-select w-auto card-qty-select" data-id="' +
          watch.id +
          '" aria-label="Jumlah untuk ' +
          watch.name +
          '">' +
          buildQtyOptions(watch.stock) +
          "</select>" +
          "</div>" +
          '<div class="d-flex gap-2">' +
          '<button type="button" class="btn btn-luxury-navy flex-grow-1 add-to-cart-btn" data-id="' +
          watch.id +
          '">Tambah</button>' +
          '<button type="button" class="btn btn-luxury-outline detail-btn" data-id="' +
          watch.id +
          '">Detail</button>' +
          "</div>" +
          "</div>" +
          "</div>" +
          "</article>" +
          "</div>"
        );
      })
      .join("");

    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    let html = "";
    html +=
      '<li class="page-item ' +
      (currentPage === 1 ? "disabled" : "") +
      '">' +
      '<button class="page-link" type="button" data-page="' +
      (currentPage - 1) +
      '" aria-label="Sebelumnya">&laquo;</button></li>';
    for (let p = 1; p <= totalPages; p++) {
      html +=
        '<li class="page-item ' +
        (p === currentPage ? "active" : "") +
        '">' +
        '<button class="page-link" type="button" data-page="' +
        p +
        '">' +
        p +
        "</button></li>";
    }
    html +=
      '<li class="page-item ' +
      (currentPage === totalPages ? "disabled" : "") +
      '">' +
      '<button class="page-link" type="button" data-page="' +
      (currentPage + 1) +
      '" aria-label="Berikutnya">&raquo;</button></li>';
    pagination.innerHTML = html;
  }

  function addToCart(productId, qty) {
    const product = PRODUCTS.find(function (p) {
      return p.id === productId;
    });
    if (!product) return;

    const existing = cart.find(function (c) {
      return c.id === productId;
    });
    if (existing) {
      existing.qty = Math.min(product.stock, existing.qty + qty);
    } else {
      cart.push({ id: product.id, qty: Math.min(product.stock, qty) });
    }
    saveCart();
    renderCart();
  }

  function renderCart() {
    const totalQty = cart.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
    cartCount.textContent = totalQty;
    if (cartCountMobile) cartCountMobile.textContent = totalQty;

    if (cart.length === 0) {
      cartItemsContainer.innerHTML =
        '<div class="text-center py-5">' +
        '<i class="bi bi-bag d-block mb-3" style="font-size: 2.25rem; color: var(--champagne-gold);" aria-hidden="true"></i>' +
        '<p class="mb-0" style="color: var(--ink-secondary);">Keranjang koleksi Anda masih kosong.</p>' +
        "</div>";
      cartTotal.textContent = formatRupiah(0);
      checkoutBtn.disabled = true;
      return;
    }

    checkoutBtn.disabled = false;
    let total = 0;

    cartItemsContainer.innerHTML = cart
      .map(function (entry) {
        const product = PRODUCTS.find(function (p) {
          return p.id === entry.id;
        });
        if (!product) return "";
        total += product.price * entry.qty;
        return (
          '<div class="d-flex gap-3 py-3 border-bottom" style="border-color: var(--subtle-border) !important;">' +
          '<img src="' +
          product.image +
          '" alt="' +
          product.name +
          '" onerror="this.onerror=null;this.src=\'' +
          FALLBACK_SVG +
          '\';" style="width: 76px; height: 58px; object-fit: cover; border: 1px solid var(--subtle-border);">' +
          '<div class="flex-grow-1">' +
          '<div class="fw-semibold small mb-1" style="color: var(--midnight-navy);">' +
          product.name +
          "</div>" +
          '<div class="small tabular-nums mb-2" style="color: var(--ink-secondary);">' +
          formatRupiah(product.price) +
          "</div>" +
          '<div class="d-flex align-items-center justify-content-between">' +
          '<div class="btn-group btn-group-sm" role="group" aria-label="Ubah jumlah">' +
          '<button type="button" class="btn btn-outline-secondary cart-dec" data-id="' +
          product.id +
          '">−</button>' +
          '<span class="btn btn-outline-secondary disabled text-dark tabular-nums">' +
          entry.qty +
          "</span>" +
          '<button type="button" class="btn btn-outline-secondary cart-inc" data-id="' +
          product.id +
          '"' +
          (entry.qty >= product.stock ? " disabled" : "") +
          ">+</button>" +
          "</div>" +
          '<button type="button" class="btn btn-link btn-sm text-decoration-none text-danger p-0 cart-remove" data-id="' +
          product.id +
          '">Hapus</button>' +
          "</div>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    cartTotal.textContent = formatRupiah(total);
  }

  function openDetailModal(productId) {
    const watch = PRODUCTS.find(function (p) {
      return p.id === productId;
    });
    if (!watch) return;
    activeModalProduct = watch;

    document.getElementById("modalTitle").textContent = watch.name;
    document.getElementById("modalCategory").textContent = watch.category;
    const modalImg = document.getElementById("modalImage");
    modalImg.onerror = function () {
      modalImg.onerror = null;
      modalImg.src = FALLBACK_SVG;
    };
    modalImg.src = watch.image;
    modalImg.alt = watch.name;
    document.getElementById("modalPrice").textContent = formatRupiah(
      watch.price,
    );
    document.getElementById("modalStock").textContent =
      "Tersedia: " + watch.stock + " Unit";
    document.getElementById("modalDescription").textContent = watch.description;
    document.getElementById("modalQtySelect").innerHTML = buildQtyOptions(
      watch.stock,
    );

    detailModal.show();
  }

  searchInput.addEventListener("input", function () {
    currentPage = 1;
    renderProducts();
  });

  clearSearchBtn.addEventListener("click", function () {
    searchInput.value = "";
    currentPage = 1;
    renderProducts();
  });

  categoryFilter.addEventListener("change", function () {
    currentPage = 1;
    renderProducts();
  });

  sortSelect.addEventListener("change", function () {
    currentPage = 1;
    renderProducts();
  });

  resetAllBtn.addEventListener("click", function () {
    searchInput.value = "";
    categoryFilter.value = "Semua Kategori";
    sortSelect.value = "Default";
    currentPage = 1;
    renderProducts();
  });

  productGrid.addEventListener("click", function (e) {
    const addBtn = e.target.closest(".add-to-cart-btn");
    if (addBtn) {
      const id = Number(addBtn.dataset.id);
      const qtySelect = productGrid.querySelector(
        '.card-qty-select[data-id="' + id + '"]',
      );
      const qty = qtySelect ? Number(qtySelect.value) : 1;
      addToCart(id, qty);
      checkoutFeedback.classList.add("d-none");
      cartOffcanvas.show();
      return;
    }
    const detailBtn = e.target.closest(".detail-btn");
    if (detailBtn) {
      openDetailModal(Number(detailBtn.dataset.id));
    }
  });

  pagination.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-page]");
    if (!btn) return;
    const next = Number(btn.dataset.page);
    if (next >= 1) {
      currentPage = next;
      renderProducts();
    }
  });

  document
    .getElementById("modalAddCartBtn")
    .addEventListener("click", function () {
      if (!activeModalProduct) return;
      const qty = Number(document.getElementById("modalQtySelect").value) || 1;
      addToCart(activeModalProduct.id, qty);
      detailModal.hide();
      cartOffcanvas.show();
    });

  document
    .getElementById("modalBuyNowBtn")
    .addEventListener("click", function () {
      if (!activeModalProduct) return;
      const qty = Number(document.getElementById("modalQtySelect").value) || 1;
      addToCart(activeModalProduct.id, qty);
      detailModal.hide();
      cartOffcanvas.show();
    });

  cartItemsContainer.addEventListener("click", function (e) {
    const inc = e.target.closest(".cart-inc");
    const dec = e.target.closest(".cart-dec");
    const rem = e.target.closest(".cart-remove");

    if (inc) {
      const id = Number(inc.dataset.id);
      const product = PRODUCTS.find(function (p) {
        return p.id === id;
      });
      const item = cart.find(function (c) {
        return c.id === id;
      });
      if (item && product && item.qty < product.stock) item.qty += 1;
    } else if (dec) {
      const id = Number(dec.dataset.id);
      const item = cart.find(function (c) {
        return c.id === id;
      });
      if (item) {
        item.qty -= 1;
        if (item.qty <= 0)
          cart = cart.filter(function (c) {
            return c.id !== id;
          });
      }
    } else if (rem) {
      const id = Number(rem.dataset.id);
      cart = cart.filter(function (c) {
        return c.id !== id;
      });
    } else {
      return;
    }
    saveCart();
    renderCart();
  });

  checkoutBtn.addEventListener("click", function () {
    if (cart.length === 0) return;
    cart = [];
    saveCart();
    renderCart();
    checkoutFeedback.classList.remove("d-none");
  });

  renderProducts();
  renderCart();
})();
