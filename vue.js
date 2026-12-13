// Vue.js 3 components for the picture gallery and the guestbook.
// Vue is loaded from the CDN in index.html, so there is no build step.

(function () {

    // If Vue could not load, the plain HTML in index.html stays as the fallback.
    if (typeof Vue === 'undefined') {
        return;
    }

    /* ---------- Component 1: photo-gallery ---------- */

    // The viewer is teleported to <body> so no section can paint over it.
    var PhotoGallery = {
        data: function () {
            return {
                current: null,
                lastFocus: null,
                photos: [
                    { src: 'photo1.jpg', shape: 's-arch', broken: false,
                      alt: 'Clarence photographed on his sister’s digicam in China',
                      caption: 'Me, on my sister’s digicam when we went to China' },
                    { src: 'photo2.jpg', shape: 's-circle', broken: false,
                      alt: 'Clarence before graduation',
                      caption: 'Before graduation' },
                    { src: 'photo3.jpg', shape: 's-hex', broken: false,
                      alt: 'A view Clarence enjoyed',
                      caption: 'I really enjoyed the view here' },
                    { src: 'photo4.jpg', shape: 's-blob', broken: false,
                      alt: 'Clarence with his sister',
                      caption: 'Me with my sister' }
                ]
            };
        },
        computed: {
            photo: function () {
                return this.current === null ? null : this.photos[this.current];
            }
        },
        methods: {
            open: function (index) {
                this.lastFocus = document.activeElement;
                this.current = index;
            },
            close: function () {
                this.current = null;
            },
            next: function () {
                this.current = (this.current + 1) % this.photos.length;
            },
            prev: function () {
                this.current = (this.current - 1 + this.photos.length) % this.photos.length;
            },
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
                        var btn = self.$refs.closeBtn;
                        if (btn) { btn.focus(); }
                    });
                } else if (this.lastFocus && this.lastFocus.focus) {
                    this.lastFocus.focus();
                }
            }
        },
        mounted: function () {
            document.addEventListener('keydown', this.onKey);
        },
        unmounted: function () {
            document.removeEventListener('keydown', this.onKey);
        },
        template: `
            <div>
                <div class="gallery">
                    <figure class="shot" v-for="(p, i) in photos" :key="p.src">
                        <button type="button" class="pic" :class="p.shape"
                                :aria-label="'View larger: ' + p.caption" @click="open(i)">
                            <img :src="p.src" :alt="p.alt" loading="lazy"
                                 v-show="!p.broken" @error="p.broken = true">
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
                            <span>{{ current + 1 }} of {{ photos.length }}</span>
                            <button type="button" @click="next">Next</button>
                            <button type="button" ref="closeBtn" @click="close">Close</button>
                        </div>
                    </div>
                </div>
                </teleport>
            </div>
        `
    };

    /* ---------- Component 2: guest-book (form + saved entries) ---------- */

    var STORE_KEY = 'guestbook-entries';

    var GuestBook = {
        data: function () {
            return {
                name: '',
                role: 'Classmate',
                message: '',
                status: '',
                entries: [],
                roles: ['Classmate', 'Instructor', 'Friend or family', 'Recruiter', 'Just visiting']
            };
        },
        created: function () {
            try {
                var saved = JSON.parse(localStorage.getItem(STORE_KEY));
                if (Array.isArray(saved)) {
                    this.entries = saved;
                }
            } catch (e) {}
        },
        methods: {
            save: function () {
                try {
                    localStorage.setItem(STORE_KEY, JSON.stringify(this.entries));
                } catch (e) {}
            },
            add: function () {
                if (!this.name || !this.message) {
                    this.status = 'Please fill in your name and a message.';
                    return;
                }

                this.entries.unshift({
                    id: Date.now(),
                    name: this.name,
                    role: this.role,
                    message: this.message,
                    date: new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
                });

                this.save();
                this.status = 'Thanks for signing, ' + this.name + '!';
                this.message = '';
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

                    <label for="gb-msg">Message</label>
                    <textarea id="gb-msg" v-model.trim="message" rows="4" maxlength="280" required></textarea>
                    <p class="gb-count">{{ message.length }} of 280 characters</p>

                    <button type="submit">Sign the guestbook</button>
                    <p class="gb-status" role="status">{{ status }}</p>
                </form>

                <h3>Entries ({{ entries.length }})</h3>

                <p v-if="entries.length === 0">No entries yet. Be the first to sign.</p>

                <ul class="gb-list" v-else>
                    <li v-for="e in entries" :key="e.id">
                        <p class="gb-text">{{ e.message }}</p>
                        <p class="gb-meta">{{ e.name }}, {{ e.role }}, {{ e.date }}</p>
                        <button type="button" class="gb-del" @click="remove(e.id)">Delete</button>
                    </li>
                </ul>

                <p class="gb-note">Entries are saved in this browser only, so each visitor sees their own.</p>
            </div>
        `
    };

    /* ---------- Mount each component in its section ---------- */

    function mount(selector, tag, component) {
        var el = document.querySelector(selector);
        if (!el) { return; }

        var app = Vue.createApp({ template: '<' + tag + '></' + tag + '>' });
        app.component(tag, component);
        app.mount(el);
    }

    mount('#gallery-app', 'photo-gallery', PhotoGallery);
    mount('#guestbook-app', 'guest-book', GuestBook);

})();
