
(function () {

    "use strict";

    var root = document.documentElement;

    // =========================
    // THEME SETTINGS
    // =========================

    try {
        var savedTheme = localStorage.getItem("theme");

        if (savedTheme) {
            root.setAttribute("data-theme", savedTheme);
        }
    } catch (e) {
        console.log("Theme storage is unavailable.");
    }

    // Dark and light mode button
    var themeButton = document.getElementById("theme");

    if (themeButton) {

        themeButton.addEventListener("click", function () {

            var currentTheme = root.getAttribute("data-theme");

            var dark = currentTheme === "dark" ||
                (
                    !currentTheme &&
                    window.matchMedia("(prefers-color-scheme: dark)").matches
                );

            var nextTheme = dark ? "light" : "dark";

            root.setAttribute("data-theme", nextTheme);

            try {
                localStorage.setItem("theme", nextTheme);
            } catch (e) {
                console.log("Unable to save theme.");
            }

        });

    }

    // =========================
    // MOBILE NAVIGATION
    // =========================

    var nav = document.getElementById("nav");
    var menu = document.getElementById("menu");

    if (nav && menu) {

        menu.addEventListener("click", function () {

            var isOpen = nav.classList.toggle("open");

            menu.setAttribute("aria-expanded", isOpen);

            menu.setAttribute(
                "aria-label",
                isOpen ? "Close menu" : "Open menu"
            );

        });

        // Close navigation after clicking a link
        nav.addEventListener("click", function (e) {

            if (e.target.closest("a")) {

                nav.classList.remove("open");

                menu.setAttribute("aria-expanded", "false");

                menu.setAttribute("aria-label", "Open menu");

            }

        });

    }

    // =========================
    // AUTOMATIC FOOTER YEAR
    // =========================

    var year = document.getElementById("yr");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    // =========================
    // GALLERY IMAGE HANDLING
    // =========================

    var galleryImages = document.querySelectorAll(".gallery img");

    galleryImages.forEach(function (img) {

        img.addEventListener("error", function () {

            console.warn("Unable to load image:", img.src);

            img.classList.add("image-error");

            img.alt = "Image could not be loaded";

        });

        img.addEventListener("load", function () {

            img.classList.remove("image-error");

        });

    });

    // =========================
    // NAME DECODING ANIMATION
    // =========================

    var nameHeading = document.getElementById("name");

    if (
        nameHeading &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {

        var originalName = nameHeading.textContent;

        var characters = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&";

        var index = 0;

        var animation = setInterval(function () {

            nameHeading.textContent = originalName
                .split("")
                .map(function (character, position) {

                    if (character === " " || position < index) {
                        return character;
                    }

                    return characters[
                        Math.floor(Math.random() * characters.length)
                    ];

                })
                .join("");

            index++;

            if (index > originalName.length) {

                clearInterval(animation);

                nameHeading.textContent = originalName;

            }

        }, 45);

    }

})();
