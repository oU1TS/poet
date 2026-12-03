/**
 * UITS Poets Society — Literary Bulletin Board, Login-Gated Multi-Author CMS & PDF Export
 * Adapts authentication, draft auto-save, and stacked author writeups patterns
 * from the UITS Event Raiders codebase.
 */

(function () {
    'use strict';

    /* ==========================================================================
       1. Storage Adapter & Initial Seed Bulletins
       ========================================================================== */
    const memoryStorage = {};
    const safeStorage = {
        getItem(key) {
            try { return window.localStorage.getItem(key); } catch (e) { return memoryStorage[key] || null; }
        },
        setItem(key, value) {
            try { window.localStorage.setItem(key, value); } catch (e) { memoryStorage[key] = value; }
        },
        removeItem(key) {
            try { window.localStorage.removeItem(key); } catch (e) { delete memoryStorage[key]; }
        }
    };

    const ENTRIES_STORAGE_KEY = 'ups_bulletin_entries_v1';
    const DEMO_USER_STORAGE_KEY = 'ups_demo_member_v1';
    const DRAFT_STORAGE_PREFIX = 'ups_cms_draft_';

    // Seed bulletins demonstrating Weekly, Monthly, and Semester-wise sections,
    // latest-to-oldest horizontal ordering, and multi-author stacked entries.
    const SEED_ENTRIES = [
        // --- WEEKLY (Latest -> Oldest) ---
        {
            id: 'seed-w3-a1',
            cadence: 'weekly',
            issue_slug: 'week-49-dec-2026',
            issue_title: 'Autumn Ink & Open Mic Night',
            period_label: 'Week 49 • Dec 2026',
            issue_date: '2026-12-03',
            user_id: 'demo-nadia-karim',
            author_name: 'Nadia Karim',
            author_email: 'nadia.karim@uits.edu.bd',
            author_department: 'English',
            entry_title: 'Lanterns Over Baridhara',
            content:
                'When evening settles on the courtyard wall,\n' +
                'we trade our lecture notes for measured rhyme;\n' +
                'a single candle keeps the verses tall\n' +
                'against the hurried ticking of our time.\n\n' +
                'Recited at Thursday’s Open Mic session on the 4th floor terrace.',
            tags: ['Poem', 'Open Mic', 'Campus'],
            created_at: '2026-12-03T17:10:00Z'
        },
        {
            id: 'seed-w3-a2',
            cadence: 'weekly',
            issue_slug: 'week-49-dec-2026',
            issue_title: 'Autumn Ink & Open Mic Night',
            period_label: 'Week 49 • Dec 2026',
            issue_date: '2026-12-03',
            user_id: 'demo-tariq-hasan',
            author_name: 'Tariq Hasan',
            author_email: 'tariq.hasan@uits.edu.bd',
            author_department: 'CSE',
            entry_title: 'Compilers & Couplets (Recap Note)',
            content:
                'Between debugging lab assignments and rehearsing sonnets, twelve new members shared original stanzas in Bangla and English.\n\n' +
                'Next week’s prompt: "First Rain on the Library Steps". Submit through the Bulletin CMS before Wednesday evening.',
            tags: ['Recap', 'Prompt', 'Notice'],
            created_at: '2026-12-03T18:45:00Z'
        },
        {
            id: 'seed-w2-a1',
            cadence: 'weekly',
            issue_slug: 'week-48-nov-2026',
            issue_title: 'Golden Leaves & Ghazals',
            period_label: 'Week 48 • Nov 2026',
            issue_date: '2026-11-26',
            user_id: 'demo-farhana-ahmed',
            author_name: 'Farhana Ahmed',
            author_email: 'farhana.ahmed@uits.edu.bd',
            author_department: 'BBA',
            entry_title: 'Margins of a Borrowed Book',
            content:
                'Someone penciled a star beside stanza four,\n' +
                'and left a folded tram ticket between pages eighty and eighty-one.\n' +
                'In every library copy lives an invisible chorus of readers.',
            tags: ['Prose Poem', 'Library'],
            created_at: '2026-11-26T14:20:00Z'
        },
        {
            id: 'seed-w1-a1',
            cadence: 'weekly',
            issue_slug: 'week-47-nov-2026',
            issue_title: 'Chai Stall Metaphors',
            period_label: 'Week 47 • Nov 2026',
            issue_date: '2026-11-19',
            user_id: 'demo-nadia-karim',
            author_name: 'Nadia Karim',
            author_email: 'nadia.karim@uits.edu.bd',
            author_department: 'English',
            entry_title: 'Steam & Notebook Paper',
            content:
                'At the corner tea bench after the 3 PM bell, metaphors travel faster than headlines.\n' +
                'Three freshmen brought translated Nazrul verses for group critique.',
            tags: ['Translation', 'Workshop'],
            created_at: '2026-11-19T16:00:00Z'
        },
        {
            id: 'seed-w0-a1',
            cadence: 'weekly',
            issue_slug: 'week-46-nov-2026',
            issue_title: 'First Meeting of November',
            period_label: 'Week 46 • Nov 2026',
            issue_date: '2026-11-12',
            user_id: 'demo-tariq-hasan',
            author_name: 'Tariq Hasan',
            author_email: 'tariq.hasan@uits.edu.bd',
            author_department: 'CSE',
            entry_title: 'Call for Winter Anthology Submissions',
            content:
                'We are opening submissions for our December anthology. Maximum 40 lines per poem or 600 words for flash fiction.',
            tags: ['Announcement'],
            created_at: '2026-11-12T11:30:00Z'
        },

        // --- MONTHLY (Latest -> Oldest) ---
        {
            id: 'seed-m2-a1',
            cadence: 'monthly',
            issue_slug: 'dec-2026-anthology',
            issue_title: 'December Folio: O Captain, My Verse',
            period_label: 'December 2026',
            issue_date: '2026-12-01',
            user_id: 'demo-nadia-karim',
            author_name: 'Nadia Karim',
            author_email: 'nadia.karim@uits.edu.bd',
            author_department: 'English',
            entry_title: 'Editorial: Why We Still Gather Around Paper',
            content:
                'In an era of fleeting feeds, a society bulletin slows the clock down. When multiple voices stack onto a single issue, a poem answers an essay and a campus memory echoes a lyric.\n\n' +
                'Thank you to every mentor who stood on the desk of imagination and reminded us that words can carry weight.',
            tags: ['Editorial', 'December'],
            created_at: '2026-12-01T10:00:00Z'
        },
        {
            id: 'seed-m2-a2',
            cadence: 'monthly',
            issue_slug: 'dec-2026-anthology',
            issue_title: 'December Folio: O Captain, My Verse',
            period_label: 'December 2026',
            issue_date: '2026-12-01',
            user_id: 'demo-farhana-ahmed',
            author_name: 'Farhana Ahmed',
            author_email: 'farhana.ahmed@uits.edu.bd',
            author_department: 'BBA',
            entry_title: 'December Spotlight: Bilingual Sonnets',
            content:
                'This month’s workshop explored how Bangla rhythmic cadences shape English free verse among UITS writers. Four standout pieces are archived in this folio.',
            tags: ['Spotlight', 'Bilingual'],
            created_at: '2026-12-01T13:15:00Z'
        },
        {
            id: 'seed-m1-a1',
            cadence: 'monthly',
            issue_slug: 'nov-2026-anthology',
            issue_title: 'November Folio: Autumn Courtyard',
            period_label: 'November 2026',
            issue_date: '2026-11-01',
            user_id: 'demo-tariq-hasan',
            author_name: 'Tariq Hasan',
            author_email: 'tariq.hasan@uits.edu.bd',
            author_department: 'CSE',
            entry_title: 'November Reading List & Critique Circle',
            content:
                'Highlights from our November reading circle: Tagore’s Gitanjali selections, Robert Frost’s autumn pieces, and seven student debuts.',
            tags: ['Reading List', 'Critique'],
            created_at: '2026-11-02T09:30:00Z'
        },
        {
            id: 'seed-m0-a1',
            cadence: 'monthly',
            issue_slug: 'oct-2026-anthology',
            issue_title: 'October Folio: Monsoon Echoes',
            period_label: 'October 2026',
            issue_date: '2026-10-01',
            user_id: 'demo-nadia-karim',
            author_name: 'Nadia Karim',
            author_email: 'nadia.karim@uits.edu.bd',
            author_department: 'English',
            entry_title: 'Rain on Tin Roofs',
            content:
                'A collection of five short poems written during the late October downpour outside Campus Gate 2.',
            tags: ['Poetry', 'Monsoon'],
            created_at: '2026-10-04T15:40:00Z'
        },

        // --- SEMESTER-WISE (Latest -> Oldest) ---
        {
            id: 'seed-s2-a1',
            cadence: 'semester',
            issue_slug: 'fall-2026-chronicle',
            issue_title: 'Fall 2026 Literary Chronicle',
            period_label: 'Fall 2026',
            issue_date: '2026-11-30',
            user_id: 'demo-nadia-karim',
            author_name: 'Nadia Karim',
            author_email: 'nadia.karim@uits.edu.bd',
            author_department: 'English',
            entry_title: 'President’s Semester Address',
            content:
                'Fall 2026 marked our largest semester turnout yet: 14 weekly gatherings, 2 inter-departmental poetry slams, and 38 archived student works.\n\n' +
                'Our crimson-and-gold crest stands for every student who dared to read their first line aloud.',
            tags: ['Chronicle', 'Address', 'Fall 2026'],
            created_at: '2026-11-30T12:00:00Z'
        },
        {
            id: 'seed-s2-a2',
            cadence: 'semester',
            issue_slug: 'fall-2026-chronicle',
            issue_title: 'Fall 2026 Literary Chronicle',
            period_label: 'Fall 2026',
            issue_date: '2026-11-30',
            user_id: 'demo-tariq-hasan',
            author_name: 'Tariq Hasan',
            author_email: 'tariq.hasan@uits.edu.bd',
            author_department: 'CSE',
            entry_title: 'Treasurer & Editorial Archive Report',
            content:
                'All Fall 2026 bulletins have been digitized so incoming Spring 2027 members can export the full anthology as a single PDF booklet.',
            tags: ['Archive', 'Report'],
            created_at: '2026-11-30T16:20:00Z'
        },
        {
            id: 'seed-s1-a1',
            cadence: 'semester',
            issue_slug: 'summer-2026-chronicle',
            issue_title: 'Summer 2026 Literary Chronicle',
            period_label: 'Summer 2026',
            issue_date: '2026-07-25',
            user_id: 'demo-farhana-ahmed',
            author_name: 'Farhana Ahmed',
            author_email: 'farhana.ahmed@uits.edu.bd',
            author_department: 'BBA',
            entry_title: 'Summer Solstice Verse Showcase',
            content:
                'Retrospective from the Summer 2026 Auditorium showcase featuring twenty-two student poets and acoustic accompaniment.',
            tags: ['Showcase', 'Summer 2026'],
            created_at: '2026-07-25T17:00:00Z'
        }
    ];

    /* ==========================================================================
       2. Application State
       ========================================================================== */
    let supabaseClient = null;
    let usingSupabaseTable = false;
    let currentUser = null; // { id, full_name, email, department, student_id, mode: 'supabase'|'demo' }
    let allEntries = [];
    let activeReaderSlug = null;
    let activeReaderAuthorKey = 'all';
    let expandedEntryId = null;
    let draftSaveTimer = null;
    let activeDraftScope = 'new';

    /* ==========================================================================
       3. Utilities
       ========================================================================== */
    function escapeHTML(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function formatBodyWithSafeLinks(text) {
        return escapeHTML(text || '').replace(
            /(https?:\/\/[^\s<]+)/g,
            (url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`
        );
    }

    function slugify(text) {
        return String(text || '')
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || `issue-${Date.now()}`;
    }

    function getInitials(name) {
        if (!name) return 'P';
        return String(name)
            .trim()
            .split(/\s+/)
            .map(p => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase() || 'P';
    }

    function getAuthorKey(entry) {
        return entry.user_id || entry.author_email || entry.author_name || 'unknown';
    }

    function formatDateShort(dateStr) {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    }

    function cadenceLabel(cadence) {
        if (cadence === 'weekly') return 'Weekly';
        if (cadence === 'monthly') return 'Monthly';
        if (cadence === 'semester') return 'Semester-wise';
        return 'Bulletin';
    }

    function showToast(message) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const item = document.createElement('div');
        item.className = 'toast-item';
        item.textContent = message;
        container.appendChild(item);
        setTimeout(() => {
            item.remove();
        }, 3600);
    }

    function showModalAlert(id, message, type = 'error') {
        const el = document.getElementById(id);
        if (!el) return;
        el.className = `modal-alert ${type}`;
        el.textContent = message;
        el.style.display = 'block';
    }

    function clearModalAlert(id) {
        const el = document.getElementById(id);
        if (!el) return;
        el.style.display = 'none';
        el.textContent = '';
    }

    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeModal(modalId) {
        if (modalId === 'bulletin-cms-modal') {
            flushDraftSave();
        }
        const modal = document.getElementById(modalId);
        if (!modal) return;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        if (!document.querySelector('.custom-modal.open')) {
            document.body.style.overflow = '';
        }
    }

    /* ==========================================================================
       4. Theme Switcher
       ========================================================================== */
    function initTheme() {
        const toggleBtn = document.getElementById('theme-toggle');
        const stored = safeStorage.getItem('theme');
        const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
        const isLight = stored === 'light' || (!stored && prefersLight);
        document.body.classList.toggle('light-theme', isLight);

        if (toggleBtn) {
            toggleBtn.setAttribute('aria-label', isLight ? 'Switch to Dark Theme' : 'Switch to Light Theme');
            toggleBtn.addEventListener('click', () => {
                const nowLight = document.body.classList.toggle('light-theme');
                safeStorage.setItem('theme', nowLight ? 'light' : 'dark');
                toggleBtn.setAttribute('aria-label', nowLight ? 'Switch to Dark Theme' : 'Switch to Light Theme');
            });
        }
    }

    /* ==========================================================================
       5. Authentication (Supabase + Local Demo Member Support)
       ========================================================================== */
    function initSupabase() {
        const env = window.__ENV || {};
        if (window.supabase && window.supabase.createClient && env.SUPABASE_URL && env.SUPABASE_ANON_KEY) {
            try {
                supabaseClient = window.supabase.createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
                    auth: { storage: safeStorage, persistSession: true, autoRefreshToken: true }
                });
            } catch (err) {
                console.warn('Supabase client init warning:', err);
            }
        }
    }

    function mapSupabaseUser(user) {
        if (!user) return null;
        const meta = user.user_metadata || {};
        return {
            id: user.id,
            email: user.email || '',
            full_name: meta.full_name || meta.name || user.email || 'Poet Member',
            department: meta.department || '',
            student_id: meta.student_id || '',
            mode: 'supabase'
        };
    }

    function loadDemoSession() {
        try {
            const raw = safeStorage.getItem(DEMO_USER_STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    async function refreshAuthSession() {
        if (supabaseClient) {
            try {
                const { data } = await supabaseClient.auth.getSession();
                if (data && data.session && data.session.user) {
                    currentUser = mapSupabaseUser(data.session.user);
                    updateAuthUI();
                    return;
                }
            } catch (err) {
                console.warn('Supabase session check failed:', err);
            }
        }
        currentUser = loadDemoSession();
        updateAuthUI();
    }

    function updateAuthUI() {
        const navLabel = document.getElementById('auth-nav-label');
        const statusDot = document.getElementById('auth-status-dot');
        const cmsIcon = document.getElementById('cms-btn-icon');
        const cmsLabel = document.getElementById('cms-btn-label');
        const signedInAs = document.getElementById('cms-signed-in-as');

        if (currentUser) {
            if (navLabel) navLabel.textContent = currentUser.full_name.split(' ')[0];
            if (statusDot) statusDot.classList.add('online');
            if (cmsIcon) cmsIcon.textContent = '✍️';
            if (cmsLabel) cmsLabel.textContent = 'Bulletin CMS';
            if (signedInAs) {
                const deptStr = currentUser.department ? ` (${currentUser.department})` : '';
                signedInAs.textContent = `Signed in as ${currentUser.full_name}${deptStr} • Stack onto an existing issue or start a new one`;
            }
        } else {
            if (navLabel) navLabel.textContent = 'Sign In';
            if (statusDot) statusDot.classList.remove('online');
            if (cmsIcon) cmsIcon.textContent = '🔒';
            if (cmsLabel) cmsLabel.textContent = 'Bulletin CMS';
            if (signedInAs) signedInAs.textContent = 'Sign in required';
        }
    }

    async function signOut() {
        if (supabaseClient && currentUser && currentUser.mode === 'supabase') {
            try {
                await supabaseClient.auth.signOut();
            } catch (e) { /* ignore */ }
        }
        safeStorage.removeItem(DEMO_USER_STORAGE_KEY);
        currentUser = null;
        updateAuthUI();
        closeModal('bulletin-cms-modal');
        showToast('Signed out.');
    }

    function initAuthModal() {
        const tabs = document.querySelectorAll('.auth-tab-btn');
        const forms = {
            login: document.getElementById('login-form'),
            register: document.getElementById('register-form'),
            forgot: document.getElementById('forgot-form'),
            demo: document.getElementById('demo-login-form')
        };
        const oauthDivider = document.getElementById('oauth-divider');
        const googleBtn = document.getElementById('google-login-btn');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const target = tab.getAttribute('data-auth-tab');
                tabs.forEach(t => t.classList.toggle('active', t === tab));
                clearModalAlert('auth-alert');
                Object.keys(forms).forEach(k => {
                    if (forms[k]) forms[k].style.display = k === target ? 'flex' : 'none';
                });
                const showOAuth = target === 'login' || target === 'register';
                if (oauthDivider) oauthDivider.style.display = showOAuth ? 'flex' : 'none';
                if (googleBtn) googleBtn.style.display = showOAuth ? 'flex' : 'none';
            });
        });

        // Demo preset chips
        document.querySelectorAll('.demo-preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById('demo-name').value = btn.dataset.demoName || '';
                document.getElementById('demo-dept').value = btn.dataset.demoDept || '';
                document.getElementById('demo-email').value = btn.dataset.demoEmail || '';
            });
        });

        // Demo login submit
        if (forms.demo) {
            forms.demo.addEventListener('submit', (e) => {
                e.preventDefault();
                clearModalAlert('auth-alert');
                const name = document.getElementById('demo-name').value.trim();
                const dept = document.getElementById('demo-dept').value.trim();
                const email = document.getElementById('demo-email').value.trim();
                if (!name || !email) {
                    showModalAlert('auth-alert', 'Please provide both author name and email.');
                    return;
                }
                const demoUser = {
                    id: `demo-${slugify(email)}`,
                    full_name: name,
                    department: dept,
                    email,
                    student_id: '',
                    mode: 'demo'
                };
                safeStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(demoUser));
                currentUser = demoUser;
                updateAuthUI();
                closeModal('auth-modal');
                showToast(`Signed in as ${name}`);
                if (pendingCmsOpen) {
                    const opts = pendingCmsOpen;
                    pendingCmsOpen = null;
                    openCmsModal(opts);
                }
            });
        }

        // Supabase Email Login
        if (forms.login) {
            forms.login.addEventListener('submit', async (e) => {
                e.preventDefault();
                clearModalAlert('auth-alert');
                if (!supabaseClient) {
                    showModalAlert('auth-alert', 'Supabase is unavailable offline. Use the "Demo Member" tab to sign in locally.');
                    return;
                }
                const email = document.getElementById('login-email').value.trim();
                const password = document.getElementById('login-password').value;
                const btn = document.getElementById('login-submit-btn');
                btn.disabled = true;
                try {
                    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
                    if (error) throw error;
                    currentUser = mapSupabaseUser(data.user);
                    safeStorage.removeItem(DEMO_USER_STORAGE_KEY);
                    updateAuthUI();
                    closeModal('auth-modal');
                    showToast(`Welcome back, ${currentUser.full_name}`);
                    if (pendingCmsOpen) {
                        const opts = pendingCmsOpen;
                        pendingCmsOpen = null;
                        openCmsModal(opts);
                    }
                } catch (err) {
                    showModalAlert('auth-alert', err.message || 'Sign in failed.');
                } finally {
                    btn.disabled = false;
                }
            });
        }

        // Supabase Register
        if (forms.register) {
            forms.register.addEventListener('submit', async (e) => {
                e.preventDefault();
                clearModalAlert('auth-alert');
                if (!supabaseClient) {
                    showModalAlert('auth-alert', 'Supabase is unavailable offline. Use the "Demo Member" tab.');
                    return;
                }
                const fullName = document.getElementById('reg-name').value.trim();
                const studentId = document.getElementById('reg-student-id').value.trim();
                const dept = document.getElementById('reg-dept').value;
                const email = document.getElementById('reg-email').value.trim();
                const password = document.getElementById('reg-password').value;
                const btn = document.getElementById('reg-submit-btn');
                btn.disabled = true;
                try {
                    const { data, error } = await supabaseClient.auth.signUp({
                        email,
                        password,
                        options: {
                            data: { full_name: fullName, student_id: studentId, department: dept }
                        }
                    });
                    if (error) throw error;
                    if (data.session && data.user) {
                        currentUser = mapSupabaseUser(data.user);
                        updateAuthUI();
                        closeModal('auth-modal');
                        showToast(`Account created for ${fullName}`);
                    } else {
                        showModalAlert('auth-alert', 'Check your email to confirm your account before signing in.', 'success');
                    }
                } catch (err) {
                    showModalAlert('auth-alert', err.message || 'Registration failed.');
                } finally {
                    btn.disabled = false;
                }
            });
        }

        // Supabase Forgot Password
        if (forms.forgot) {
            forms.forgot.addEventListener('submit', async (e) => {
                e.preventDefault();
                clearModalAlert('auth-alert');
                if (!supabaseClient) {
                    showModalAlert('auth-alert', 'Database connection not available.');
                    return;
                }
                const email = document.getElementById('forgot-email').value.trim();
                try {
                    const { error } = await supabaseClient.auth.resetPasswordForEmail(email);
                    if (error) throw error;
                    showModalAlert('auth-alert', 'Password reset email sent if an account exists.', 'success');
                } catch (err) {
                    showModalAlert('auth-alert', err.message || 'Reset request failed.');
                }
            });
        }

        // Google OAuth
        if (googleBtn) {
            googleBtn.addEventListener('click', async () => {
                clearModalAlert('auth-alert');
                if (window.location.protocol === 'file:') {
                    showModalAlert('auth-alert', 'Google Sign-In requires http:// or https://. Use Demo Member or Email Login on file://.');
                    return;
                }
                if (!supabaseClient) {
                    showModalAlert('auth-alert', 'Supabase connection unavailable.');
                    return;
                }
                try {
                    const { error } = await supabaseClient.auth.signInWithOAuth({
                        provider: 'google',
                        options: { redirectTo: window.location.origin + window.location.pathname }
                    });
                    if (error) throw error;
                } catch (err) {
                    showModalAlert('auth-alert', err.message || 'Google Sign-In failed.');
                }
            });
        }
    }

    /* ==========================================================================
       6. Bulletin Data Layer & Multi-Author Grouping
       ========================================================================== */
    function readLocalEntries() {
        try {
            const raw = safeStorage.getItem(ENTRIES_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (e) { /* ignore */ }
        // First load: persist seed entries locally
        safeStorage.setItem(ENTRIES_STORAGE_KEY, JSON.stringify(SEED_ENTRIES));
        return [...SEED_ENTRIES];
    }

    function writeLocalEntries(entries) {
        safeStorage.setItem(ENTRIES_STORAGE_KEY, JSON.stringify(entries));
    }

    async function loadBulletinEntries() {
        const modePill = document.getElementById('storage-mode-pill');
        if (supabaseClient) {
            try {
                const { data, error } = await supabaseClient
                    .from('poets_bulletin_entries')
                    .select('*')
                    .order('issue_date', { ascending: false })
                    .order('created_at', { ascending: false });

                if (!error && Array.isArray(data)) {
                    usingSupabaseTable = true;
                    allEntries = data.length > 0 ? data : readLocalEntries();
                    if (modePill) modePill.textContent = data.length > 0 ? 'Live Supabase Sync' : 'Supabase Ready (Seeded)';
                    renderBoard();
                    return;
                }
            } catch (err) {
                console.warn('Supabase bulletin fetch fallback to local:', err);
            }
        }

        usingSupabaseTable = false;
        allEntries = readLocalEntries();
        if (modePill) modePill.textContent = 'Local Preview Storage';
        renderBoard();
    }

    /**
     * Groups flat author entries into Bulletin Issues per cadence,
     * ordering Bulletins strictly Latest -> Oldest (left to right),
     * and stacking each bulletin's author entries inside `issue.entries`.
     */
    function buildGroupedIssues(cadenceFilter = null) {
        const issueMap = new Map();
        allEntries.forEach(entry => {
            if (cadenceFilter && entry.cadence !== cadenceFilter) return;
            const key = `${entry.cadence}::${entry.issue_slug}`;
            if (!issueMap.has(key)) {
                issueMap.set(key, {
                    key,
                    cadence: entry.cadence,
                    issue_slug: entry.issue_slug,
                    issue_title: entry.issue_title,
                    period_label: entry.period_label,
                    issue_date: entry.issue_date || (entry.created_at ? entry.created_at.slice(0, 10) : ''),
                    entries: []
                });
            }
            const issue = issueMap.get(key);
            // Keep latest issue_date if an updated entry bumped it
            if (entry.issue_date && entry.issue_date > issue.issue_date) {
                issue.issue_date = entry.issue_date;
            }
            issue.entries.push(entry);
        });

        const issues = [...issueMap.values()];

        // Stack entries within each issue (newest contribution first)
        issues.forEach(issue => {
            issue.entries.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
        });

        // Order issues strictly Latest -> Oldest
        issues.sort((a, b) => {
            const dateDiff = new Date(b.issue_date || 0) - new Date(a.issue_date || 0);
            if (!isNaN(dateDiff) && dateDiff !== 0) return dateDiff;
            const latestA = a.entries[0] ? new Date(a.entries[0].created_at || 0).getTime() : 0;
            const latestB = b.entries[0] ? new Date(b.entries[0].created_at || 0).getTime() : 0;
            return latestB - latestA;
        });

        return issues;
    }

    function renderBoard() {
        const allIssues = buildGroupedIssues();
        const uniqueAuthors = new Set(allEntries.map(getAuthorKey));

        document.getElementById('stat-bulletins').textContent = String(allIssues.length);
        document.getElementById('stat-entries').textContent = String(allEntries.length);
        document.getElementById('stat-authors').textContent = String(uniqueAuthors.size);

        ['weekly', 'monthly', 'semester'].forEach(cadence => {
            const track = document.getElementById(`track-${cadence}`);
            const countEl = document.getElementById(`count-${cadence}`);
            const issues = buildGroupedIssues(cadence);

            if (countEl) {
                countEl.textContent = `${issues.length} bulletin${issues.length === 1 ? '' : 's'}`;
            }
            if (!track) return;
            track.innerHTML = '';

            if (issues.length === 0) {
                track.innerHTML = `<div class="track-empty-card">No ${cadenceLabel(cadence).toLowerCase()} bulletins published yet. Sign in to add the first one via the CMS.</div>`;
                return;
            }

            issues.forEach(issue => {
                const authorsMap = new Map();
                issue.entries.forEach(e => {
                    const k = getAuthorKey(e);
                    if (!authorsMap.has(k)) authorsMap.set(k, e.author_name || 'Poet');
                });
                const authorNames = [...authorsMap.values()];
                const latestEntry = issue.entries[0];

                const card = document.createElement('button');
                card.type = 'button';
                card.className = 'bulletin-card';
                card.innerHTML = `
                    <div>
                        <div class="bulletin-card-top">
                            <span class="bulletin-period-pill">${escapeHTML(issue.period_label)}</span>
                            <span class="bulletin-date-text">${escapeHTML(formatDateShort(issue.issue_date))}</span>
                        </div>
                        <h4 class="bulletin-card-title">${escapeHTML(issue.issue_title)}</h4>
                        <p class="bulletin-card-excerpt">${escapeHTML(latestEntry ? `${latestEntry.entry_title}: ${latestEntry.content}` : '')}</p>
                    </div>
                    <div class="bulletin-card-footer">
                        <div class="stacked-avatars" aria-hidden="true">
                            ${authorNames.slice(0, 4).map(n => `<span class="avatar-circle">${escapeHTML(getInitials(n))}</span>`).join('')}
                        </div>
                        <div class="stacked-meta">
                            <span class="stacked-count">${issue.entries.length} Author Entr${issue.entries.length === 1 ? 'y' : 'ies'}</span>
                            <span class="stacked-authors-names">${escapeHTML(authorNames.join(', '))}</span>
                        </div>
                    </div>
                `;
                card.addEventListener('click', () => openReaderModal(issue.cadence, issue.issue_slug));
                track.appendChild(card);
            });
        });
    }

    /* ==========================================================================
       7. Bulletin Reader & Stacked Author Entries Modal
       ========================================================================== */
    function openReaderModal(cadence, issueSlug) {
        activeReaderSlug = `${cadence}::${issueSlug}`;
        activeReaderAuthorKey = 'all';
        expandedEntryId = null;
        renderReaderModalContent();
        openModal('bulletin-reader-modal');
    }

    function renderReaderModalContent() {
        if (!activeReaderSlug) return;
        const [cadence, issueSlug] = activeReaderSlug.split('::');
        const issue = buildGroupedIssues(cadence).find(i => i.issue_slug === issueSlug);

        if (!issue) {
            closeModal('bulletin-reader-modal');
            return;
        }

        const badge = document.getElementById('reader-cadence-badge');
        badge.className = `cadence-badge ${issue.cadence}`;
        badge.textContent = cadenceLabel(issue.cadence);

        document.getElementById('reader-period-label').textContent = issue.period_label;
        document.getElementById('reader-date-label').textContent = formatDateShort(issue.issue_date);
        document.getElementById('reader-issue-title').textContent = issue.issue_title;

        const authorMap = new Map();
        issue.entries.forEach(e => {
            const key = getAuthorKey(e);
            if (!authorMap.has(key)) {
                authorMap.set(key, {
                    key,
                    name: e.author_name || e.author_email || 'Poet',
                    department: e.author_department || '',
                    count: 0
                });
            }
            authorMap.get(key).count += 1;
        });
        const authors = [...authorMap.values()];

        document.getElementById('reader-issue-summary').textContent =
            `${issue.entries.length} stacked entr${issue.entries.length === 1 ? 'y' : 'ies'} by ${authors.length} contributing author${authors.length === 1 ? '' : 's'}`;

        // Author strip (mirrors writeups.html)
        document.getElementById('reader-authors-count').textContent =
            `${authors.length} author${authors.length === 1 ? '' : 's'} • ${issue.entries.length} entr${issue.entries.length === 1 ? 'y' : 'ies'}`;

        const strip = document.getElementById('reader-authors-strip');
        strip.innerHTML = '';

        const allChip = document.createElement('button');
        allChip.type = 'button';
        allChip.className = `author-chip${activeReaderAuthorKey === 'all' ? ' active' : ''}`;
        allChip.innerHTML = `<span>All Authors</span><span class="author-chip-count">${issue.entries.length}</span>`;
        allChip.addEventListener('click', () => {
            activeReaderAuthorKey = 'all';
            renderReaderModalContent();
        });
        strip.appendChild(allChip);

        authors.forEach(a => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = `author-chip${activeReaderAuthorKey === a.key ? ' active' : ''}`;
            chip.innerHTML = `
                <span class="author-chip-avatar">${escapeHTML(getInitials(a.name))}</span>
                <span>${escapeHTML(a.name)}${a.department ? ` (${escapeHTML(a.department)})` : ''}</span>
                <span class="author-chip-count">${a.count}</span>
            `;
            chip.addEventListener('click', () => {
                activeReaderAuthorKey = activeReaderAuthorKey === a.key ? 'all' : a.key;
                renderReaderModalContent();
            });
            strip.appendChild(chip);
        });

        // Stacked Entries Feed
        const feed = document.getElementById('reader-entries-feed');
        feed.innerHTML = '';

        const visibleEntries = activeReaderAuthorKey === 'all'
            ? issue.entries
            : issue.entries.filter(e => getAuthorKey(e) === activeReaderAuthorKey);

        if (expandedEntryId === null && visibleEntries.length > 0) {
            expandedEntryId = visibleEntries[0].id;
        }

        visibleEntries.forEach(entry => {
            const isExpanded = String(entry.id) === String(expandedEntryId);
            const card = document.createElement('article');
            card.className = `stacked-entry-card${isExpanded ? ' expanded' : ''}`;

            const metaParts = [];
            if (entry.author_department) metaParts.push(`Dept: ${entry.author_department}`);
            if (entry.created_at) {
                metaParts.push(new Date(entry.created_at).toLocaleString(undefined, {
                    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                }));
            }

            const canManage = currentUser && currentUser.id === entry.user_id;
            const tagsHtml = Array.isArray(entry.tags) && entry.tags.length > 0
                ? entry.tags.map(t => `<span class="entry-tag-pill">${escapeHTML(t)}</span>`).join('')
                : '';

            card.innerHTML = `
                <button type="button" class="stacked-entry-summary" aria-expanded="${isExpanded ? 'true' : 'false'}">
                    <div class="stacked-entry-header">
                        <div class="stacked-author-block">
                            <span class="stacked-author-avatar">${escapeHTML(getInitials(entry.author_name))}</span>
                            <div>
                                <div class="stacked-author-name">${escapeHTML(entry.author_name)}</div>
                                <div class="stacked-author-meta">${escapeHTML(metaParts.join(' • '))}</div>
                            </div>
                        </div>
                        <span class="stacked-entry-chevron" aria-hidden="true">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                                <polyline points="6 9 12 15 18 9"></polyline>
                            </svg>
                        </span>
                    </div>
                    <h4 class="stacked-entry-title">${escapeHTML(entry.entry_title)}</h4>
                </button>
                <div class="stacked-entry-collapse">
                    <div class="stacked-entry-body">${formatBodyWithSafeLinks(entry.content)}</div>
                    <div class="stacked-entry-footer">
                        <div class="entry-tags-row">${tagsHtml}</div>
                        ${canManage ? `
                            <div class="entry-manage-actions">
                                <button type="button" class="btn btn-secondary btn-xs" data-reader-edit="${escapeHTML(entry.id)}">Edit</button>
                                <button type="button" class="btn-danger-outline" data-reader-delete="${escapeHTML(entry.id)}">Delete</button>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;

            const summaryBtn = card.querySelector('.stacked-entry-summary');
            summaryBtn.addEventListener('click', () => {
                expandedEntryId = isExpanded ? null : entry.id;
                renderReaderModalContent();
            });

            const editBtn = card.querySelector('[data-reader-edit]');
            if (editBtn) {
                editBtn.addEventListener('click', () => {
                    closeModal('bulletin-reader-modal');
                    openCmsModal({ editEntry: entry });
                });
            }

            const delBtn = card.querySelector('[data-reader-delete]');
            if (delBtn) {
                delBtn.addEventListener('click', async () => {
                    await deleteEntry(entry);
                    renderReaderModalContent();
                });
            }

            feed.appendChild(card);
        });

        // Contribute button inside reader modal (stacks onto THIS bulletin issue!)
        const contributeBtn = document.getElementById('reader-contribute-btn');
        if (contributeBtn) {
            contributeBtn.onclick = () => {
                closeModal('bulletin-reader-modal');
                openCmsModal({ cadence: issue.cadence, issueSlug: issue.issue_slug });
            };
        }
    }

    /* ==========================================================================
       8. Login-Gated Bulletin CMS (with Multi-Author Stacking & Draft Auto-Save)
       ========================================================================== */
    let pendingCmsOpen = null;

    function getDraftKey(scope) {
        const uid = currentUser ? currentUser.id : 'anon';
        return `${DRAFT_STORAGE_PREFIX}${uid}_${scope}`;
    }

    function setDraftStatus(mode, label) {
        const badge = document.getElementById('cms-draft-status');
        const discardBtn = document.getElementById('cms-discard-draft-btn');
        if (badge) {
            badge.className = mode === 'saved' ? 'draft-badge saved' : (mode === 'restored' ? 'draft-badge restored' : 'draft-badge');
            badge.textContent = label;
        }
        if (discardBtn) {
            discardBtn.style.display = (mode === 'saved' || mode === 'restored') ? 'inline-block' : 'none';
        }
    }

    function persistDraftNow() {
        if (!currentUser) return;
        const title = document.getElementById('cms-entry-title').value;
        const tags = document.getElementById('cms-entry-tags').value;
        const content = document.getElementById('cms-entry-content').value;
        if (!title.trim() && !tags.trim() && !content.trim()) {
            safeStorage.removeItem(getDraftKey(activeDraftScope));
            setDraftStatus('idle', 'Auto-save ready');
            return;
        }
        safeStorage.setItem(getDraftKey(activeDraftScope), JSON.stringify({ title, tags, content }));
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setDraftStatus('saved', `✓ Draft saved (${timeStr})`);
    }

    function scheduleDraftSave() {
        if (draftSaveTimer) clearTimeout(draftSaveTimer);
        draftSaveTimer = setTimeout(() => {
            draftSaveTimer = null;
            persistDraftNow();
        }, 300);
    }

    function flushDraftSave() {
        if (draftSaveTimer) {
            clearTimeout(draftSaveTimer);
            draftSaveTimer = null;
            persistDraftNow();
        }
    }

    function clearDraft(scope) {
        if (draftSaveTimer) {
            clearTimeout(draftSaveTimer);
            draftSaveTimer = null;
        }
        safeStorage.removeItem(getDraftKey(scope));
        setDraftStatus('idle', 'Auto-save ready');
    }

    function populateCmsIssueSelect(cadence, preselectedSlug = '__new__') {
        const select = document.getElementById('cms-issue-select');
        const newIssueBox = document.getElementById('cms-new-issue-fields');
        if (!select) return;

        const issues = buildGroupedIssues(cadence);
        select.innerHTML = '<option value="__new__">+ Create New Bulletin Issue</option>';
        issues.forEach(iss => {
            const opt = document.createElement('option');
            opt.value = iss.issue_slug;
            opt.textContent = `${iss.period_label} — ${iss.issue_title} (${iss.entries.length} entr${iss.entries.length === 1 ? 'y' : 'ies'})`;
            select.appendChild(opt);
        });

        const hasMatch = Array.from(select.options).some(o => o.value === preselectedSlug);
        select.value = hasMatch ? preselectedSlug : '__new__';
        if (newIssueBox) {
            newIssueBox.style.display = select.value === '__new__' ? 'block' : 'none';
        }
    }

    function resetCmsForm(cadence = 'weekly', issueSlug = '__new__') {
        document.getElementById('cms-edit-id').value = '';
        document.getElementById('cms-cadence').value = cadence;
        populateCmsIssueSelect(cadence, issueSlug);
        document.getElementById('cms-issue-title').value = '';
        document.getElementById('cms-period-label').value = '';
        document.getElementById('cms-issue-date').value = new Date().toISOString().slice(0, 10);
        document.getElementById('cms-entry-title').value = '';
        document.getElementById('cms-entry-tags').value = '';
        document.getElementById('cms-entry-content').value = '';
        document.getElementById('cms-submit-btn').innerHTML = '<span>Publish Entry</span>';
        document.getElementById('cms-cancel-edit-btn').style.display = 'none';
        activeDraftScope = issueSlug === '__new__' ? 'new' : issueSlug;
        setDraftStatus('idle', 'Auto-save ready');
    }

    function loadEntryIntoCmsForEdit(entry) {
        document.getElementById('cms-edit-id').value = entry.id;
        document.getElementById('cms-cadence').value = entry.cadence;
        populateCmsIssueSelect(entry.cadence, entry.issue_slug);
        document.getElementById('cms-entry-title').value = entry.entry_title || '';
        document.getElementById('cms-entry-tags').value = Array.isArray(entry.tags) ? entry.tags.join(', ') : '';
        document.getElementById('cms-entry-content').value = entry.content || '';
        document.getElementById('cms-submit-btn').innerHTML = '<span>Save Changes</span>';
        document.getElementById('cms-cancel-edit-btn').style.display = 'inline-flex';
        activeDraftScope = `edit_${entry.id}`;
        setDraftStatus('idle', 'Editing published entry');
        clearModalAlert('cms-alert');
    }

    function renderMyEntriesList() {
        const listEl = document.getElementById('my-entries-list');
        const countEl = document.getElementById('my-entries-count');
        if (!listEl) return;
        if (!currentUser) {
            listEl.innerHTML = '<p class="empty-list-text">Sign in to manage your entries.</p>';
            return;
        }
        const mine = allEntries.filter(e => e.user_id === currentUser.id);
        if (countEl) countEl.textContent = `${mine.length} entr${mine.length === 1 ? 'y' : 'ies'}`;

        if (mine.length === 0) {
            listEl.innerHTML = '<p class="empty-list-text">You have not published any bulletin entries yet.</p>';
            return;
        }

        listEl.innerHTML = '';
        mine.forEach(entry => {
            const row = document.createElement('div');
            row.className = 'my-entry-item';
            row.innerHTML = `
                <div class="my-entry-info">
                    <h5>${escapeHTML(entry.entry_title)}</h5>
                    <p class="my-entry-meta">${escapeHTML(cadenceLabel(entry.cadence))} • ${escapeHTML(entry.period_label)} — ${escapeHTML(entry.issue_title)}</p>
                </div>
                <div class="my-entry-actions">
                    <button type="button" class="btn btn-secondary btn-xs" data-cms-edit="${escapeHTML(entry.id)}">Edit</button>
                    <button type="button" class="btn-danger-outline" data-cms-delete="${escapeHTML(entry.id)}">Delete</button>
                </div>
            `;
            row.querySelector('[data-cms-edit]').addEventListener('click', () => loadEntryIntoCmsForEdit(entry));
            row.querySelector('[data-cms-delete]').addEventListener('click', () => deleteEntry(entry));
            listEl.appendChild(row);
        });
    }

    async function deleteEntry(entry) {
        if (!confirm(`Delete "${entry.entry_title}"?`)) return;
        try {
            if (usingSupabaseTable && supabaseClient && currentUser && currentUser.mode === 'supabase') {
                const { error } = await supabaseClient.from('poets_bulletin_entries').delete().eq('id', entry.id);
                if (error) throw error;
                await loadBulletinEntries();
            } else {
                allEntries = allEntries.filter(e => e.id !== entry.id);
                writeLocalEntries(allEntries);
                renderBoard();
            }
            renderMyEntriesList();
            showToast('Entry deleted.');
        } catch (err) {
            showModalAlert('cms-alert', err.message || 'Could not delete entry.');
        }
    }

    function openCmsModal(options = {}) {
        // Strict Login Gate: CMS is ONLY accessible after logging in
        if (!currentUser) {
            pendingCmsOpen = options;
            openModal('auth-modal');
            showModalAlert('auth-alert', 'Please sign in first to access the Bulletin CMS.', 'info');
            return;
        }

        clearModalAlert('cms-alert');
        if (options.editEntry) {
            loadEntryIntoCmsForEdit(options.editEntry);
        } else {
            const cadence = options.cadence || 'weekly';
            const issueSlug = options.issueSlug || '__new__';
            resetCmsForm(cadence, issueSlug);

            // Restore local draft if any
            try {
                const rawDraft = safeStorage.getItem(getDraftKey(activeDraftScope));
                if (rawDraft) {
                    const draft = JSON.parse(rawDraft);
                    if (draft && (draft.title || draft.tags || draft.content)) {
                        document.getElementById('cms-entry-title').value = draft.title || '';
                        document.getElementById('cms-entry-tags').value = draft.tags || '';
                        document.getElementById('cms-entry-content').value = draft.content || '';
                        setDraftStatus('restored', '✓ Restored saved draft');
                    }
                }
            } catch (e) { /* ignore */ }
        }

        renderMyEntriesList();
        openModal('bulletin-cms-modal');
    }

    function initCmsForm() {
        const cadenceEl = document.getElementById('cms-cadence');
        const issueSelectEl = document.getElementById('cms-issue-select');
        const newIssueBox = document.getElementById('cms-new-issue-fields');
        const form = document.getElementById('bulletin-cms-form');
        const cancelEditBtn = document.getElementById('cms-cancel-edit-btn');
        const discardDraftBtn = document.getElementById('cms-discard-draft-btn');

        if (cadenceEl) {
            cadenceEl.addEventListener('change', () => {
                populateCmsIssueSelect(cadenceEl.value, '__new__');
            });
        }

        if (issueSelectEl) {
            issueSelectEl.addEventListener('change', () => {
                if (newIssueBox) {
                    newIssueBox.style.display = issueSelectEl.value === '__new__' ? 'block' : 'none';
                }
            });
        }

        if (cancelEditBtn) {
            cancelEditBtn.addEventListener('click', () => {
                resetCmsForm(cadenceEl.value, '__new__');
                clearModalAlert('cms-alert');
            });
        }

        if (discardDraftBtn) {
            discardDraftBtn.addEventListener('click', () => {
                clearDraft(activeDraftScope);
                document.getElementById('cms-entry-title').value = '';
                document.getElementById('cms-entry-tags').value = '';
                document.getElementById('cms-entry-content').value = '';
            });
        }

        ['cms-entry-title', 'cms-entry-tags', 'cms-entry-content'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('input', scheduleDraftSave);
        });
        window.addEventListener('beforeunload', flushDraftSave);

        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                clearModalAlert('cms-alert');

                if (!currentUser) {
                    closeModal('bulletin-cms-modal');
                    openModal('auth-modal');
                    return;
                }

                const editId = document.getElementById('cms-edit-id').value.trim();
                const cadence = cadenceEl.value;
                const selectedSlug = issueSelectEl.value;
                const entryTitle = document.getElementById('cms-entry-title').value.trim();
                const rawTags = document.getElementById('cms-entry-tags').value.trim();
                const content = document.getElementById('cms-entry-content').value.trim();
                const tags = rawTags ? rawTags.split(',').map(t => t.trim()).filter(Boolean) : [];

                if (!entryTitle || !content) {
                    showModalAlert('cms-alert', 'Please enter both an entry title and content.');
                    return;
                }

                let issueSlug = selectedSlug;
                let issueTitle = '';
                let periodLabel = '';
                let issueDate = new Date().toISOString().slice(0, 10);

                if (selectedSlug === '__new__') {
                    issueTitle = document.getElementById('cms-issue-title').value.trim();
                    periodLabel = document.getElementById('cms-period-label').value.trim();
                    issueDate = document.getElementById('cms-issue-date').value || issueDate;

                    if (!issueTitle || !periodLabel) {
                        showModalAlert('cms-alert', 'Please provide both a Bulletin Issue Title and Period Label.');
                        return;
                    }
                    issueSlug = `${slugify(periodLabel)}-${slugify(issueTitle).slice(0, 24)}`;
                } else {
                    const existingIssue = buildGroupedIssues(cadence).find(i => i.issue_slug === selectedSlug);
                    if (!existingIssue) {
                        showModalAlert('cms-alert', 'Selected bulletin issue was not found.');
                        return;
                    }
                    issueTitle = existingIssue.issue_title;
                    periodLabel = existingIssue.period_label;
                    issueDate = existingIssue.issue_date;
                }

                const submitBtn = document.getElementById('cms-submit-btn');
                submitBtn.disabled = true;

                try {
                    const nowIso = new Date().toISOString();
                    if (editId) {
                        if (usingSupabaseTable && supabaseClient && currentUser.mode === 'supabase') {
                            const { error } = await supabaseClient
                                .from('poets_bulletin_entries')
                                .update({
                                    cadence,
                                    issue_slug: issueSlug,
                                    issue_title: issueTitle,
                                    period_label: periodLabel,
                                    issue_date: issueDate,
                                    entry_title: entryTitle,
                                    content,
                                    tags,
                                    updated_at: nowIso
                                })
                                .eq('id', editId);
                            if (error) throw error;
                            await loadBulletinEntries();
                        } else {
                            const idx = allEntries.findIndex(item => item.id === editId);
                            if (idx !== -1) {
                                allEntries[idx] = {
                                    ...allEntries[idx],
                                    cadence,
                                    issue_slug: issueSlug,
                                    issue_title: issueTitle,
                                    period_label: periodLabel,
                                    issue_date: issueDate,
                                    entry_title: entryTitle,
                                    content,
                                    tags,
                                    updated_at: nowIso
                                };
                                writeLocalEntries(allEntries);
                                renderBoard();
                            }
                        }
                        showModalAlert('cms-alert', 'Bulletin entry updated!', 'success');
                    } else {
                        const newRecord = {
                            cadence,
                            issue_slug: issueSlug,
                            issue_title: issueTitle,
                            period_label: periodLabel,
                            issue_date: issueDate,
                            user_id: currentUser.id,
                            author_name: currentUser.full_name,
                            author_email: currentUser.email,
                            author_student_id: currentUser.student_id || null,
                            author_department: currentUser.department || null,
                            entry_title: entryTitle,
                            content,
                            tags,
                            created_at: nowIso
                        };

                        if (usingSupabaseTable && supabaseClient && currentUser.mode === 'supabase') {
                            const { error } = await supabaseClient
                                .from('poets_bulletin_entries')
                                .insert([newRecord]);
                            if (error) throw error;
                            await loadBulletinEntries();
                        } else {
                            newRecord.id = `entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
                            allEntries.unshift(newRecord);
                            writeLocalEntries(allEntries);
                            renderBoard();
                        }
                        showModalAlert('cms-alert', 'Bulletin entry published and stacked on the board!', 'success');
                    }

                    clearDraft(activeDraftScope);
                    resetCmsForm(cadence, issueSlug);
                    renderMyEntriesList();
                } catch (err) {
                    showModalAlert('cms-alert', err.message || 'Failed to save bulletin entry.');
                } finally {
                    submitBtn.disabled = false;
                }
            });
        }
    }

    /* ==========================================================================
       9. Single-PDF Export Engine (jsPDF + Pure-JS PDF 1.4 Fallback)
       ========================================================================== */
    function loadImageAsDataUrl(src) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.naturalWidth || 256;
                    canvas.height = img.naturalHeight || 256;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    resolve(canvas.toDataURL('image/jpeg', 0.88));
                } catch (e) {
                    resolve(null);
                }
            };
            img.onerror = () => resolve(null);
            img.src = src;
        });
    }

    function toAsciiPdfText(str) {
        return String(str || '')
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/[\u201C\u201D]/g, '"')
            .replace(/[\u2013\u2014]/g, '-')
            .replace(/\u2022/g, '*')
            .replace(/[^\x20-\x7E\n]/g, ' ');
    }

    function wrapPlainLines(text, maxChars = 88) {
        const result = [];
        String(text || '').split('\n').forEach(paragraph => {
            const trimmed = paragraph.trimEnd();
            if (!trimmed) {
                result.push('');
                return;
            }
            const words = trimmed.split(/\s+/);
            let line = '';
            words.forEach(w => {
                if ((line + (line ? ' ' : '') + w).length > maxChars) {
                    if (line) result.push(line);
                    line = w;
                } else {
                    line = line ? `${line} ${w}` : w;
                }
            });
            if (line) result.push(line);
        });
        return result;
    }

    /**
     * Zero-dependency pure-JS PDF 1.4 binary fallback when jsPDF CDN is unavailable offline.
     */
    function generateFallbackPdfBlob(sectionsData) {
        const lines = [];
        lines.push('UITS POETS SOCIETY - COMPLETE BULLETIN ARCHIVE');
        lines.push(`Exported on ${new Date().toLocaleString()}`);
        lines.push('==============================================================================');
        lines.push('');

        sectionsData.forEach(sec => {
            lines.push(`### ${sec.heading.toUpperCase()} (${sec.issues.length} Bulletins) ###`);
            lines.push('');
            sec.issues.forEach(issue => {
                lines.push(`[${issue.period_label}] ${issue.issue_title} (${formatDateShort(issue.issue_date)})`);
                lines.push(`Stacked Author Entries: ${issue.entries.length}`);
                lines.push('------------------------------------------------------------------------------');
                issue.entries.forEach((entry, idx) => {
                    lines.push(`${idx + 1}. ${entry.entry_title}`);
                    const dept = entry.author_department ? ` (${entry.author_department})` : '';
                    lines.push(`   By ${entry.author_name}${dept} | ${formatDateShort(entry.created_at)}`);
                    if (Array.isArray(entry.tags) && entry.tags.length > 0) {
                        lines.push(`   Tags: ${entry.tags.join(', ')}`);
                    }
                    wrapPlainLines(entry.content, 84).forEach(wl => lines.push(`   ${wl}`));
                    lines.push('');
                });
                lines.push('');
            });
        });

        // Paginate 48 lines per US-Letter page
        const linesPerPage = 48;
        const pages = [];
        for (let i = 0; i < lines.length; i += linesPerPage) {
            pages.push(lines.slice(i, i + linesPerPage));
        }
        if (pages.length === 0) pages.push(['No bulletins available.']);

        const objects = [];
        const addObj = (body) => {
            objects.push(body);
            return objects.length;
        };

        const catalogId = addObj(''); // placeholder 1
        const pagesId = addObj('');   // placeholder 2
        const fontId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
        const pageIds = [];

        pages.forEach((pageLines, pageIndex) => {
            const streamParts = ['BT', '/F1 10 Tf', '50 748 Td', '14 TL'];
            pageLines.forEach((ln, idx) => {
                const esc = toAsciiPdfText(ln).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
                streamParts.push(idx === 0 ? `(${esc}) Tj` : `T* (${esc}) Tj`);
            });
            streamParts.push(`0 -24 Td (Page ${pageIndex + 1} of ${pages.length} - UITS Poets Society) Tj`);
            streamParts.push('ET');
            const streamContent = streamParts.join('\n');
            const contentId = addObj(`<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream`);
            const pageId = addObj(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`);
            pageIds.push(pageId);
        });

        objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
        objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

        let pdf = '%PDF-1.4\n';
        const offsets = [0];
        objects.forEach((obj, i) => {
            offsets.push(pdf.length);
            pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
        });
        const xrefStart = pdf.length;
        pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
        for (let i = 1; i < offsets.length; i++) {
            pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
        }
        pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
        return new Blob([pdf], { type: 'application/pdf' });
    }

    async function exportAllBulletinsToPdf() {
        if (allEntries.length === 0) {
            showToast('No bulletin entries to export yet.');
            return;
        }

        const sectionsData = [
            { cadence: 'weekly', heading: 'Weekly Bulletins', issues: buildGroupedIssues('weekly') },
            { cadence: 'monthly', heading: 'Monthly Bulletins', issues: buildGroupedIssues('monthly') },
            { cadence: 'semester', heading: 'Semester-wise Bulletins', issues: buildGroupedIssues('semester') }
        ].filter(s => s.issues.length > 0);

        const dateStamp = new Date().toISOString().slice(0, 10);
        const filename = `UITS-Poets-Society-Bulletins-${dateStamp}.pdf`;

        if (window.jspdf && window.jspdf.jsPDF) {
            try {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF({ unit: 'pt', format: 'a4' });
                const pageW = doc.internal.pageSize.getWidth();
                const pageH = doc.internal.pageSize.getHeight();
                const marginX = 44;
                const contentW = pageW - marginX * 2;
                let y = 44;

                const ensureSpace = (needed = 30) => {
                    if (y + needed > pageH - 52) {
                        doc.addPage();
                        y = 48;
                    }
                };

                // Cover Header Banner (Crimson & Gold)
                doc.setFillColor(122, 20, 20);
                doc.roundedRect(marginX, y, contentW, 84, 8, 8, 'F');
                doc.setDrawColor(226, 176, 36);
                doc.setLineWidth(1.5);
                doc.roundedRect(marginX, y, contentW, 84, 8, 8, 'S');

                const emblemDataUrl = await loadImageAsDataUrl('assets/emblem-square.webp');
                let textStartX = marginX + 18;
                if (emblemDataUrl) {
                    doc.addImage(emblemDataUrl, 'JPEG', marginX + 14, y + 12, 60, 60);
                    textStartX = marginX + 86;
                }

                doc.setTextColor(247, 211, 92);
                doc.setFont('times', 'bold');
                doc.setFontSize(20);
                doc.text('UITS POETS SOCIETY', textStartX, y + 32);

                doc.setTextColor(255, 246, 230);
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(10);
                doc.text('Students of UITS - Official Bulletin & Multi-Author Literary Archive', textStartX, y + 50);

                const totalBulletins = sectionsData.reduce((acc, s) => acc + s.issues.length, 0);
                const totalContributors = new Set(allEntries.map(getAuthorKey)).size;
                doc.setFontSize(8.5);
                doc.setTextColor(235, 215, 175);
                doc.text(
                    `Exported ${new Date().toLocaleDateString()}  |  ${totalBulletins} Bulletins  |  ${allEntries.length} Author Entries  |  ${totalContributors} Contributors`,
                    textStartX,
                    y + 68
                );

                y += 108;

                sectionsData.forEach(sec => {
                    ensureSpace(56);
                    doc.setFillColor(246, 240, 228);
                    doc.roundedRect(marginX, y, contentW, 26, 5, 5, 'F');
                    doc.setTextColor(139, 26, 26);
                    doc.setFont('times', 'bold');
                    doc.setFontSize(13);
                    doc.text(`${sec.heading.toUpperCase()} (${sec.issues.length})`, marginX + 12, y + 17);
                    y += 38;

                    sec.issues.forEach(issue => {
                        ensureSpace(64);
                        doc.setDrawColor(212, 175, 55);
                        doc.setLineWidth(1.2);
                        doc.line(marginX, y, marginX + contentW, y);
                        y += 16;

                        doc.setTextColor(33, 21, 21);
                        doc.setFont('helvetica', 'bold');
                        doc.setFontSize(12);
                        const titleLines = doc.splitTextToSize(toAsciiPdfText(issue.issue_title), contentW);
                        titleLines.forEach(tl => {
                            ensureSpace(16);
                            doc.text(tl, marginX, y);
                            y += 15;
                        });

                        doc.setFont('helvetica', 'normal');
                        doc.setFontSize(9);
                        doc.setTextColor(110, 90, 82);
                        doc.text(
                            toAsciiPdfText(`${issue.period_label}  •  ${formatDateShort(issue.issue_date)}  •  ${issue.entries.length} stacked author entr${issue.entries.length === 1 ? 'y' : 'ies'}`),
                            marginX,
                            y
                        );
                        y += 18;

                        issue.entries.forEach((entry, idx) => {
                            ensureSpace(54);
                            doc.setFillColor(251, 248, 242);
                            doc.setDrawColor(230, 218, 198);
                            doc.setLineWidth(0.6);

                            const dept = entry.author_department ? ` (${entry.author_department})` : '';
                            const authorLine = `Entry ${idx + 1}: ${entry.entry_title} — By ${entry.author_name}${dept}`;
                            doc.setFont('helvetica', 'bold');
                            doc.setFontSize(10);
                            doc.setTextColor(139, 26, 26);
                            const headLines = doc.splitTextToSize(toAsciiPdfText(authorLine), contentW - 16);
                            headLines.forEach(hl => {
                                ensureSpace(14);
                                doc.text(hl, marginX + 10, y);
                                y += 13;
                            });

                            doc.setFont('helvetica', 'normal');
                            doc.setFontSize(8.5);
                            doc.setTextColor(120, 108, 100);
                            const tagText = Array.isArray(entry.tags) && entry.tags.length > 0
                                ? `  |  Tags: ${entry.tags.join(', ')}`
                                : '';
                            doc.text(toAsciiPdfText(`${formatDateShort(entry.created_at)}${tagText}`), marginX + 10, y);
                            y += 14;

                            doc.setFont('times', 'normal');
                            doc.setFontSize(10.5);
                            doc.setTextColor(38, 30, 28);
                            const bodyParagraphs = toAsciiPdfText(entry.content).split('\n');
                            bodyParagraphs.forEach(p => {
                                if (!p.trim()) {
                                    y += 7;
                                    return;
                                }
                                const wrapped = doc.splitTextToSize(p, contentW - 18);
                                wrapped.forEach(wl => {
                                    ensureSpace(14);
                                    doc.text(wl, marginX + 10, y);
                                    y += 13.5;
                                });
                            });
                            y += 12;
                        });

                        y += 8;
                    });

                    y += 10;
                });

                // Add page footers
                const pageCount = doc.internal.getNumberOfPages();
                for (let p = 1; p <= pageCount; p++) {
                    doc.setPage(p);
                    doc.setFont('helvetica', 'normal');
                    doc.setFontSize(8);
                    doc.setTextColor(140, 128, 118);
                    doc.text('UITS Poets Society • Students of UITS', marginX, pageH - 24);
                    doc.text(`Page ${p} of ${pageCount}`, pageW - marginX, pageH - 24, { align: 'right' });
                }

                doc.save(filename);
                showToast(`Exported ${filename}`);
                return;
            } catch (err) {
                console.warn('jsPDF export error, switching to fallback PDF generator:', err);
            }
        }

        // Fallback binary PDF 1.4 download
        const blob = generateFallbackPdfBlob(sectionsData);
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast(`Exported ${filename}`);
    }

    /* ==========================================================================
       10. Event Wiring & Boot
       ========================================================================== */
    function initScrollArrows() {
        document.querySelectorAll('.scroll-arrow-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const track = document.getElementById(btn.dataset.scrollTarget);
                if (!track) return;
                const dir = parseInt(btn.dataset.dir || '1', 10);
                track.scrollBy({ left: dir * 350, behavior: 'smooth' });
            });
        });
    }

    function initModalsBackdropAndKeys() {
        document.querySelectorAll('[data-close-modal]').forEach(el => {
            el.addEventListener('click', () => closeModal(el.getAttribute('data-close-modal')));
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.custom-modal.open').forEach(m => closeModal(m.id));
            }
        });
    }

    document.addEventListener('DOMContentLoaded', async () => {
        initTheme();
        initSupabase();
        initAuthModal();
        initCmsForm();
        initScrollArrows();
        initModalsBackdropAndKeys();

        document.getElementById('auth-nav-btn')?.addEventListener('click', () => {
            if (currentUser) {
                openCmsModal();
            } else {
                clearModalAlert('auth-alert');
                openModal('auth-modal');
            }
        });

        document.getElementById('open-cms-btn')?.addEventListener('click', () => openCmsModal());
        document.getElementById('hero-cms-btn')?.addEventListener('click', () => openCmsModal());
        document.getElementById('cms-signout-btn')?.addEventListener('click', signOut);

        ['export-pdf-btn', 'hero-export-pdf-btn', 'board-export-pdf-btn'].forEach(id => {
            document.getElementById(id)?.addEventListener('click', exportAllBulletinsToPdf);
        });

        await refreshAuthSession();
        await loadBulletinEntries();
    });
})();
