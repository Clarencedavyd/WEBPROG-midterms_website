
(function () {

    var root = document.documentElement;

    // Theme settings
    try {
        var savedTheme = localStorage.getItem('theme');

        if (savedTheme) {
            root.setAttribute('data-theme', savedTheme);
        }
    } catch (e) {}

    // Dark and light mode button
    document.getElementById('theme').addEventListener('click', function () {

        var dark =
            root.getAttribute('data-theme') === 'dark' ||
            (
                !root.getAttribute('data-theme') &&
                matchMedia('(prefers-color-scheme: dark)').matches
            );

        var next = dark ? 'light' : 'dark';

        root.setAttribute('data-theme', next);

        try {
            localStorage.setItem('theme', next);
        } catch (e) {}

    });

    // Mobile navigation
    var nav = document.getElementById('nav');
    var menu = document.getElementById('menu');

    menu.addEventListener('click', function () {

        var open = nav.classList.toggle('open');

        menu.setAttribute('aria-expanded', open);

    });

    // Close navigation after clicking a link
    nav.addEventListener('click', function (e) {

        if (e.target.tagName === 'A') {

            nav.classList.remove('open');

            menu.setAttribute('aria-expanded', 'false');

        }

    });

    // Automatically update the footer year
    document.getElementById('yr').textContent =
        new Date().getFullYear();

    // Gallery image handling
    document.querySelectorAll('.gallery img').forEach(function (img) {

        img.addEventListener('error', function () {
            img.style.display = 'none';
        });

        img.addEventListener('load', function () {

            var placeholder = img.previousElementSibling;

            if (placeholder) {
                placeholder.style.display = 'none';
            }

        });

        // Handle images that have already loaded
        if (img.complete && img.naturalWidth > 0) {

            var placeholder = img.previousElementSibling;

            if (placeholder) {
                placeholder.style.display = 'none';
            }

        }

    });

    // Name decoding animation
    var h = document.getElementById('name');
    var t = h.textContent;

    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {

        var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&';

        var i = 0;

        var id = setInterval(function () {

            h.textContent = t.split('').map(function (c, k) {

                return c === ' ' || k < i
                    ? c
                    : chars[Math.floor(Math.random() * chars.length)];

            }).join('');

            i += 1;

            if (i > t.length) {

                clearInterval(id);

                h.textContent = t;

            }

        }, 45);

    }

})();
