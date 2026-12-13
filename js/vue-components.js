// Vue.js 3 components: photo gallery + memory collection (gallery.html) and survey + guestbook (guestbook.html).
// Vue is loaded from cdnjs in each page, so there is no build step.

(function () {

    // If Vue could not load, the plain HTML inside each mount point stays as the fallback.
    if (typeof Vue === 'undefined') { return; }

    /* ---------- Component 1: photo-gallery (category filter + lightbox) ---------- */

    var PhotoGallery = {
        data: function () {
            return {
                filter: 'all',
                current: null,
                lastFocus: null,
                categories: [
                    { id: 'all', label: 'All photos' },
                    { id: 'travel', label: 'Travel' },
                    { id: 'people', label: 'School and family' }
                ],
                photos: [
                    { src: 'images/photo1.jpg', shape: 's-arch', cat: 'travel',
                      alt: 'Clarence in sunglasses on a boardwalk, with a city skyline and bridge behind him',
                      caption: 'Me, on my sister’s digicam when we went to China' },
                    { src: 'images/photo2.jpg', shape: 's-circle', cat: 'people',
                      alt: 'Clarence in his school uniform, sitting on a curb before graduation',
                      caption: 'Before graduation' },
                    { src: 'images/photo3.jpg', shape: 's-hex', cat: 'travel',
                      alt: 'A rainy night on a lit walkway by the water, with a person holding an umbrella and a tall building ahead',
                      caption: 'I really enjoyed the view here' },
                    { src: 'images/photo4.jpg', shape: 's-blob', cat: 'people',
                      alt: 'Clarence with his sister, taking a selfie',
                      caption: 'Me with my sister' }
                ]
            };
        },
        computed: {
            shown: function () {
                var f = this.filter;
                return this.photos.filter(function (p) { return f === 'all' || p.cat === f; });
            },
            photo: function () {
                return this.current === null ? null : this.shown[this.current];
            }
        },
        methods: {
            open: function (index) {
                this.lastFocus = document.activeElement;
                this.current = index;
            },
            close: function () { this.current = null; },
            next: function () { this.current = (this.current + 1) % this.shown.length; },
            prev: function () { this.current = (this.current - 1 + this.shown.length) % this.shown.length; },
            onKey: function (event) {
                if (this.current === null) { return; }
                if (event.key === 'Escape') { this.close(); }
                if (event.key === 'ArrowRight') { this.next(); }
                if (event.key === 'ArrowLeft') { this.prev(); }
            }
        },
        watch: {
            current: function (value) {
                var self = this;
                document.body.style.overflow = value === null ? '' : 'hidden';

                if (value !== null) {
                    this.$nextTick(function () {
                        if (self.$refs.closeBtn) { self.$refs.closeBtn.focus(); }
                    });
                } else if (this.lastFocus && this.lastFocus.focus) {
                    this.lastFocus.focus();
                }
            }
        },
        mounted: function () { document.addEventListener('keydown', this.onKey); },
        unmounted: function () { document.removeEventListener('keydown', this.onKey); },
        template: `
            <div>
                <div class="filters" role="group" aria-label="Filter photos by category">
                    <button type="button" v-for="c in categories" :key="c.id"
                            :aria-pressed="filter === c.id" @click="filter = c.id">{{ c.label }}</button>
                </div>
                <p class="gallery-count" role="status">Showing {{ shown.length }} of {{ photos.length }} photos</p>

                <div class="gallery">
                    <figure class="shot" v-for="(p, i) in shown" :key="p.src">
                        <button type="button" class="pic" :class="p.shape"
                                :aria-label="'View larger: ' + p.caption" @click="open(i)">
                            <img :src="p.src" :alt="p.alt" loading="lazy">
                        </button>
                        <figcaption>{{ p.caption }}</figcaption>
                    </figure>
                </div>

                <teleport to="body">
                    <div class="lightbox" v-if="photo" role="dialog" aria-modal="true"
                         aria-label="Photo viewer" @click.self="close">
                        <div class="lightbox-inner">
                            <img :src="photo.src" :alt="photo.alt">
                            <p class="lightbox-caption">{{ photo.caption }}</p>
                            <div class="lightbox-controls">
                                <button type="button" @click="prev">Previous</button>
                                <span>{{ current + 1 }} of {{ shown.length }}</span>
                                <button type="button" @click="next">Next</button>
                                <button type="button" ref="closeBtn" @click="close">Close</button>
                            </div>
                        </div>
                    </div>
                </teleport>
            </div>
        `
    };

    /* ---------- Component 2: guest-book (survey + comment form + saved entries) ---------- */

    var STORE_KEY = 'guestbook-entries';

    var GuestBook = {
        data: function () {
            return {
                name: '',
                role: 'Classmate',
                rating: '',
                liked: 'Home',
                message: '',
                status: '',
                entries: [],
                roles: ['Classmate', 'Instructor', 'Friend or family', 'Recruiter', 'Just visiting'],
                parts: ['Home', 'Gallery', 'Guestbook', 'Resources']
            };
        },
        computed: {
            rated: function () {
                return this.entries.filter(function (e) { return e.rating; });
            },
            average: function () {
                var total = this.rated.reduce(function (sum, e) { return sum + e.rating; }, 0);
                return (total / this.rated.length).toFixed(1);
            }
        },
        created: function () {
            try {
                var saved = JSON.parse(localStorage.getItem(STORE_KEY));
                if (Array.isArray(saved)) { this.entries = saved; }
            } catch (e) {}
        },
        methods: {
            save: function () {
                try { localStorage.setItem(STORE_KEY, JSON.stringify(this.entries)); } catch (e) {}
            },
            add: function () {
                if (!this.name || !this.message || !this.rating) {
                    this.status = 'Please add your name, a rating and a message.';
                    return;
                }

                this.entries.unshift({
                    id: Date.now(),
                    name: this.name,
                    role: this.role,
                    rating: this.rating,
                    liked: this.liked,
                    message: this.message,
                    date: new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
                });

                this.save();
                this.status = 'Thanks for signing, ' + this.name + '!';
                this.message = '';
                this.rating = '';
            },
            remove: function (id) {
                this.entries = this.entries.filter(function (e) { return e.id !== id; });
                this.save();
                this.status = 'Entry deleted.';
            }
        },
        template: `
            <div class="guestbook">
                <form class="gb-form" @submit.prevent="add">
                    <label for="gb-name">Your name</label>
                    <input id="gb-name" type="text" v-model.trim="name" maxlength="40" required autocomplete="name">

                    <label for="gb-role">How do you know me?</label>
                    <select id="gb-role" v-model="role">
                        <option v-for="r in roles" :key="r">{{ r }}</option>
                    </select>

                    <fieldset class="gb-rate">
                        <legend>How would you rate this website?</legend>
                        <p class="gb-hint">1 is poor, 5 is great.</p>
                        <span class="gb-star" v-for="n in 5" :key="n">
                            <input type="radio" name="gb-rate" :id="'gb-rate-' + n" :value="n" v-model.number="rating" required>
                            <label :for="'gb-rate-' + n">{{ n }}</label>
                        </span>
                    </fieldset>

                    <label for="gb-liked">Which part did you like most?</label>
                    <select id="gb-liked" v-model="liked">
                        <option v-for="p in parts" :key="p">{{ p }}</option>
                    </select>

                    <label for="gb-msg">Comment</label>
                    <textarea id="gb-msg" v-model.trim="message" rows="4" maxlength="280" required></textarea>
                    <p class="gb-count">{{ message.length }} of 280 characters</p>

                    <button type="submit">Sign the guestbook</button>
                    <p class="gb-status" role="status">{{ status }}</p>
                </form>

                <h3>Entries ({{ entries.length }})</h3>
                <p class="gb-summary" v-if="rated.length">Average rating: {{ average }} of 5 from {{ rated.length }} {{ rated.length === 1 ? 'rating' : 'ratings' }}</p>

                <p v-if="entries.length === 0">No entries yet. Be the first to sign.</p>

                <ul class="gb-list" v-else>
                    <li v-for="e in entries" :key="e.id">
                        <p class="gb-text">{{ e.message }}</p>
                        <p class="gb-meta">{{ e.name }}, {{ e.role }}, {{ e.date }}</p>
                        <p class="gb-meta" v-if="e.rating">Rated {{ e.rating }} of 5. Favorite part: {{ e.liked }}.</p>
                        <button type="button" class="gb-del" @click="remove(e.id)">Delete</button>
                    </li>
                </ul>

                <p class="gb-note">Entries are saved in this browser only, so each visitor sees their own.</p>
            </div>
        `
    };

    /* ---------- Component 3: world-gallery (scrollable collage, photos 5-23) ---------- */

    var WorldGallery = {
        data: function () {
            // Edit the title and description for each photo here.
            // Keys are the photo numbers (5 to 23). Any photo you leave out gets a placeholder.
            var info = {
                5:  { title: 'turtle pan',  description: 'sponti trip on Manila' },
                6:  { title: 'im sorry for being lifeless',  description: 'my bad gang' },
                7:  { title: 'italian foodies',  description: 'nothing to say ' },
                8:  { title: 'casino practice',  description: 'blackjack and poker practice' },
                9:  { title: 'no classes',  description: 'rassel tigil hinay sa bisyo' },
                10: { title: 'jed busog', description: 'random roadtrip moment' },
                11: { title: 'sleepover in DH', description: 'breakfast (akala mo may trabaho na eh)' },
                12: { title: 'bouldering', description: 'lowkey larping' },
                13: { title: 'Bwisita', description: 'random sleepover moment' },
                14: { title: 'clean up', description: 'almost fell in the murky water' },
                15: { title: 'hk moment', description: '那次季候風 吹得那樣空 彷彿世上一切 也將消失所蹤' },
                16: { title: 'hangover in sala', description: 'yet another day of regret' },
                17: { title: 'drink?', description: 'he vommited on my room :<' },
                18: { title: 'Taipei 101', description: 'i aint bougie enough' },
                19: { title: 'vortex', description: 'changi airport' },
                20: { title: 'sweet tooth cravings', description: 'i like sweets' },
                21: { title: 'noisy seatmate', description: 'lock in for research' },
                22: { title: 'that aint me', description: 'whoa' },
                23: { title: 'capybara', description: 'taipei capybara' }
            };

            var list = [];
            for (var n = 5; n <= 23; n++) {
                var d = info[n] || {};
                list.push({
                    num: n,
                    src: 'images/photo' + n + '.jpg',
                    alt: d.alt || ('Photo ' + n),
                    title: d.title || ('Photo ' + n),
                    description: d.description || ('Write the story, memory or location for photo ' + n + ' here.')
                });
            }
            return { photos: list };
        },
        methods: {
            hide: function (event) { event.target.style.visibility = 'hidden'; }
        },
        template: `
            <div class="world-collage-scroll" tabindex="0" role="region" aria-label="Scrollable photo collage, photos 5 to 23">
                <figure class="world-item" v-for="p in photos" :key="p.num">
                    <img :src="p.src" :alt="p.alt" loading="lazy" @error="hide">
                    <figcaption>
                        <h4>{{ p.title }}</h4>
                        <p>{{ p.description }}</p>
                    </figcaption>
                </figure>
            </div>
        `
    };

    /* ---------- Mount each component where its page has a mount point ---------- */

    function mount(selector, tag, component) {
        var el = document.querySelector(selector);
        if (!el) { return; }

        var app = Vue.createApp({ template: '<' + tag + '></' + tag + '>' });
        app.component(tag, component);
        app.mount(el);
    }

    mount('#gallery-app', 'photo-gallery', PhotoGallery);
    mount('#guestbook-app', 'guest-book', GuestBook);
    mount('#world-app', 'world-gallery', WorldGallery);

})();