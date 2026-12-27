(function () {
    "use strict";

    const garments = [
        {
            front: "images/rack-showcase/1darkblue.jpg",
            back: "images/rack-showcase/1darkbluevertical.jpg",
            title: "Navy Graphic Hoodie",
            subtitle: "Relaxed fit · Navy",
            link: "shop.html#shop-products"
        },
        {
            front: "images/rack-showcase/1graphityhoodie.jpg",
            back: "images/rack-showcase/1graphityhoodievertical.jpg",
            title: "Graphic Camo Zip Hoodie",
            subtitle: "Relaxed fit · Stone camo",
            link: "shop.html#shop-products"
        },
        {
            front: "images/rack-showcase/1green.jpg",
            back: "images/rack-showcase/1greenvertical.jpg",
            title: "Forest Green Half-Zip",
            subtitle: "Relaxed fit · Forest green",
            link: "shop.html#shop-products"
        },
        {
            front: "images/rack-showcase/1greyjumper.jpg",
            back: "images/rack-showcase/1greyjumpervertical.jpg",
            title: "Grey Logo Crewneck",
            subtitle: "Classic fit · Heather grey",
            link: "shop.html#shop-products"
        },
        {
            front: "images/rack-showcase/1greysoldier.jpg",
            back: "images/rack-showcase/1greysoldiervertical.jpg",
            title: "Grey Soldier Graphic Tee",
            subtitle: "Relaxed fit · Grey camo",
            link: "shop.html#shop-products"
        },
        {
            front: "images/rack-showcase/1t-shirtdark.jpg",
            back: "images/rack-showcase/1t-shirtdarkvertical.jpg",
            title: "Dark Check Overshirt",
            subtitle: "Relaxed fit · Charcoal",
            link: "shop.html#shop-products"
        }
    ];

    const showcase = document.querySelector(".rack-showcase");
    if (!showcase || garments.length === 0) return;

    const stage = showcase.querySelector(".rack-stage");
    const image = showcase.querySelector(".rack-garment");
    const counter = showcase.querySelector(".rack-counter");
    const title = showcase.querySelector(".rack-title");
    const subtitle = showcase.querySelector(".rack-subtitle");
    const productLink = showcase.querySelector(".rack-product-link");
    const viewButtons = Array.from(showcase.querySelectorAll(".rack-view-tab"));
    const previousButton = showcase.querySelector(".rack-arrow-previous");
    const nextButton = showcase.querySelector(".rack-arrow-next");
    let currentIndex = 2;
    let currentView = "front";
    let pointerStartX = null;

    function render(direction, animate) {
        const garment = garments[currentIndex];
        const imagePath = garment[currentView];

        image.classList.remove("rack-enter-next", "rack-enter-previous");
        image.classList.remove("rack-view-change");
        image.src = imagePath;
        image.alt = garment.title + (currentView === "front" ? " — front view" : " — alternate view");
        image.loading = currentIndex === 2 && currentView === "front" ? "eager" : "lazy";
        image.decoding = "async";
        if (animate && direction) {
            void image.offsetWidth;
            image.classList.add(direction > 0 ? "rack-enter-next" : "rack-enter-previous");
        } else if (animate) {
            void image.offsetWidth;
            image.classList.add("rack-view-change");
        }

        counter.textContent = String(currentIndex + 1).padStart(2, "0") + " / " + String(garments.length).padStart(2, "0");
        title.textContent = garment.title;
        subtitle.textContent = garment.subtitle;
        productLink.href = garment.link;
        productLink.textContent = "Explore this piece in the catalog ↗";

        viewButtons.forEach(function (button) {
            const selected = button.dataset.rackView === currentView;
            button.classList.toggle("rack-is-active", selected);
            button.setAttribute("aria-pressed", String(selected));
        });
    }

    function showItem(direction) {
        currentIndex = (currentIndex + direction + garments.length) % garments.length;
        currentView = "front";
        render(direction, true);
    }

    previousButton.addEventListener("click", function () { showItem(-1); });
    nextButton.addEventListener("click", function () { showItem(1); });

    viewButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            currentView = button.dataset.rackView;
            render(0, true);
        });
    });

    document.addEventListener("keydown", function (event) {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.target.closest("input, textarea, select, [contenteditable='true']")) return;

        const bounds = showcase.getBoundingClientRect();
        const showcaseIsVisible = bounds.bottom > 0 && bounds.top < window.innerHeight;
        if (!showcaseIsVisible && !showcase.contains(document.activeElement)) return;

        if (event.key === "ArrowLeft") {
            event.preventDefault();
            showItem(-1);
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            showItem(1);
        }
    });

    stage.addEventListener("pointerdown", function (event) {
        if (event.target.closest("button")) return;
        pointerStartX = event.clientX;
        stage.setPointerCapture(event.pointerId);
    });

    stage.addEventListener("pointerup", function (event) {
        if (pointerStartX === null) return;
        const distance = event.clientX - pointerStartX;
        pointerStartX = null;
        if (Math.abs(distance) < 42) return;
        showItem(distance < 0 ? 1 : -1);
    });

    stage.addEventListener("pointercancel", function () { pointerStartX = null; });

    render(0, false);
})();
