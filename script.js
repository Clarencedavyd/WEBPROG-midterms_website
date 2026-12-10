(function () {

    var root = document.documentElement;

    // Remember the chosen theme
    try {
        var savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            root.setAttribute('data-theme', savedTheme);
        }
    } catch (e) {}

    // Light / dark button
    var themeBtn = document.getElementById('theme');

    if (themeBtn) {
        themeBtn.addEventListener('click', function () {

            var dark =
                root.getAttribute('data-theme') === 'dark' ||
                (!root.getAttribute('data-theme') &&
                    matchMedia('(prefers-color-scheme: dark)').matches);

            var next = dark ? 'light' : 'dark';

            root.setAttribute('data-theme', next);

            try {
                localStorage.setItem('theme', next);
            } catch (e) {}
        });
    }

    // Footer year
    var yr = document.getElementById('yr');

    if (yr) {
        yr.textContent = new Date().getFullYear();
    }

    // If a photo file is missing, hide the broken image so the gray frame shows instead
    document.querySelectorAll('.shot img').forEach(function (img) {
        img.addEventListener('error', function () {
            img.style.display = 'none';
        });
    });

    // Name decoding animation (plays once on page load)
    var h = document.getElementById('name');

    if (h && !matchMedia('(prefers-reduced-motion: reduce)').matches) {

        var t = h.textContent;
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
