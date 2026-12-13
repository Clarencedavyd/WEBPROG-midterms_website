/* Shared by every page: theme toggle, broken-image fallback, name animation */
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

            // Dark is the default; only an explicit 'light' choice switches it off
            var dark = root.getAttribute('data-theme') !== 'light';

            var next = dark ? 'light' : 'dark';

            root.setAttribute('data-theme', next);

            try {
                localStorage.setItem('theme', next);
            } catch (e) {}
        });
    }

    // If a photo file is missing, hide the broken image so the gray shape shows instead
    document.querySelectorAll('.portrait img, .shot img').forEach(function (img) {
        img.addEventListener('error', function () {
            img.style.display = 'none';
        });
    });

    // Name decoding animation (home page only, plays once, skipped for reduced motion)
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

    // Floating particles, like the Moonchess game (skipped for reduced motion)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        var field = document.createElement('div');
        field.className = 'stars';
        field.setAttribute('aria-hidden', 'true');

        for (var n = 0; n < 40; n++) {
            var dot = document.createElement('div');
            dot.className = n % 5 === 0 ? 'particle pink' : 'particle';
            dot.style.left = Math.random() * 100 + '%';
            dot.style.animationDuration = (6 + Math.random() * 8) + 's';
            dot.style.animationDelay = '-' + (Math.random() * 12) + 's';
            field.appendChild(dot);
        }

        document.body.appendChild(field);
    }

    // Background music: the same track on every page. Off until the visitor turns it on;
    // then the on/off choice and the playback position are remembered between pages.
    var musicBtn = document.getElementById('music');

    if (musicBtn) {

        var bgm = new Audio('audio/columbina-theme.mp3');
        var TARGET = 0.4;
        var fadeId = null;
        var START = 13; // first play starts at 0:13, like the game

        bgm.loop = true;
        bgm.preload = 'auto';

        var read = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
        var store = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };

        var saved = parseFloat(read('music-time'));

        bgm.addEventListener('loadedmetadata', function () {
            bgm.currentTime = isFinite(saved) && saved < bgm.duration ? saved : START;
        });

        bgm.addEventListener('timeupdate', function () {
            if (!bgm.paused) { store('music-time', bgm.currentTime.toFixed(1)); }
        });

        var fadeIn = function () {
            var v = 0;
            clearInterval(fadeId);
            bgm.volume = 0;
            fadeId = setInterval(function () {
                v = Math.min(v + 0.05, TARGET);
                bgm.volume = v;
                if (v >= TARGET) { clearInterval(fadeId); }
            }, 150);
        };

        // Browsers block sound until the visitor interacts, so wait for the first tap or key
        var waitForTap = function () {
            var retry = function (e) {
                if (musicBtn.contains(e.target)) { return; }
                document.removeEventListener('pointerdown', retry);
                document.removeEventListener('keydown', retry);
                if (read('music') === 'on' && bgm.paused) { play(); }
            };
            document.addEventListener('pointerdown', retry);
            document.addEventListener('keydown', retry);
        };

        var play = function () {
            bgm.volume = 0;
            var p = bgm.play();
            if (p && p.then) { p.then(fadeIn).catch(waitForTap); } else { fadeIn(); }
        };

        musicBtn.addEventListener('click', function () {
            var on = musicBtn.getAttribute('aria-pressed') !== 'true';
            musicBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
            store('music', on ? 'on' : 'off');
            if (on) { play(); } else { clearInterval(fadeId); bgm.pause(); }
        });

        window.addEventListener('pagehide', function () {
            if (!bgm.paused) { store('music-time', bgm.currentTime.toFixed(1)); }
        });

        if (read('music') === 'on') {
            musicBtn.setAttribute('aria-pressed', 'true');
            play();
        }
    }

})();
