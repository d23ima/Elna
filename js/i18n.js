(function () {
    const supportedLanguages = ['en', 'am', 'om', 'ti'];
    const languageNames = {
        en: 'English',
        am: 'አማርኛ',
        om: 'Afaan Oromoo',
        ti: 'ትግርኛ'
    };
    const basePath = window.location.pathname.includes('/products/') ? '../' : '';
    const missingWarnings = new Set();
    let currentLang = 'en';
    let translations = {};
    let englishTranslations = {};
    let initialized = false;

    function translate(key) {
        const value = translations[key];
        if (typeof value === 'string') return value;
        if (typeof englishTranslations[key] === 'string') {
            const warning = `${currentLang}:${key}`;
            if (!missingWarnings.has(warning)) {
                console.warn(`[i18n] missing key: ${key} in ${currentLang}`);
                missingWarnings.add(warning);
            }
            return englishTranslations[key];
        }
        console.warn(`[i18n] unknown key: ${key}`);
        return key;
    }

    function setTranslatedText(element, value) {
        if (element.childElementCount === 0) {
            element.textContent = value;
            return;
        }

        const textNode = Array.from(element.childNodes).find((node) =>
            node.nodeType === Node.TEXT_NODE && node.textContent.trim()
        );
        if (textNode) {
            textNode.textContent = ` ${value}`;
        } else {
            element.append(document.createTextNode(value));
        }
    }

    function applyTranslations() {
        document.querySelectorAll('[data-i18n]').forEach((element) => {
            setTranslatedText(element, translate(element.getAttribute('data-i18n')));
        });
        document.querySelectorAll('[data-i18n-html]').forEach((element) => {
            element.innerHTML = translate(element.getAttribute('data-i18n-html'));
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
            element.placeholder = translate(element.getAttribute('data-i18n-placeholder'));
        });
        document.querySelectorAll('[data-i18n-title]').forEach((element) => {
            element.title = translate(element.getAttribute('data-i18n-title'));
        });
        document.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
            element.setAttribute('aria-label', translate(element.getAttribute('data-i18n-aria-label')));
        });
        document.querySelectorAll('[data-i18n-content]').forEach((element) => {
            element.setAttribute('content', translate(element.getAttribute('data-i18n-content')));
        });

        document.querySelectorAll('.language-switcher').forEach((switcher) => {
            const currentLabel = switcher.querySelector('.current-lang');
            if (currentLabel) currentLabel.textContent = translate(`lang.${currentLang}`);
            switcher.querySelectorAll('.lang-option').forEach((option) => {
                const isActive = option.dataset.lang === currentLang;
                option.classList.toggle('active', isActive);
                option.setAttribute('aria-current', isActive ? 'true' : 'false');
            });
        });
        document.documentElement.lang = currentLang;
        document.documentElement.dir = 'ltr';
    }

    async function fetchLocale(lang) {
        const response = await fetch(`${basePath}locales/${lang}.json`);
        if (!response.ok) throw new Error(`Could not load ${lang}.json (${response.status})`);
        return response.json();
    }

    function persistLanguage(lang) {
        document.cookie = `cotm_lang=${lang}; max-age=7776000; path=/; SameSite=Lax`;
        try {
            window.localStorage.setItem('cotm_lang', lang);
        } catch (error) {
            console.warn('[i18n] localStorage is unavailable; language saved in cookie only.', error);
        }
    }

    function readPreferredLanguage() {
        const queryLanguage = new URLSearchParams(window.location.search).get('lang');
        if (supportedLanguages.includes(queryLanguage)) return queryLanguage;

        const cookie = document.cookie.match(/(?:^|;\s*)cotm_lang=(en|am|om|ti)(?:;|$)/);
        if (cookie) return cookie[1];

        try {
            const storedLanguage = window.localStorage.getItem('cotm_lang');
            if (supportedLanguages.includes(storedLanguage)) return storedLanguage;
        } catch (error) {
            console.warn('[i18n] localStorage is unavailable; checking browser language.', error);
        }

        const browserLanguage = (navigator.language || '').slice(0, 2).toLowerCase();
        return supportedLanguages.includes(browserLanguage) ? browserLanguage : 'en';
    }

    async function setLang(lang) {
        if (!supportedLanguages.includes(lang)) {
            console.warn(`[i18n] unsupported language: ${lang}`);
            return false;
        }

        try {
            translations = lang === 'en' ? englishTranslations : await fetchLocale(lang);
            currentLang = lang;
        } catch (error) {
            console.error(`[i18n] failed to load ${lang}; falling back to English.`, error);
            translations = englishTranslations;
            currentLang = 'en';
            persistLanguage('en');
            applyTranslations();
            return false;
        }

        persistLanguage(currentLang);
        applyTranslations();
        document.dispatchEvent(new CustomEvent('languageChanged', {
            detail: { language: currentLang }
        }));
        return true;
    }

    function bindSwitcher() {
        document.addEventListener('click', (event) => {
            const option = event.target.closest('.lang-option');
            if (option) {
                event.preventDefault();
                setLang(option.dataset.lang);
                const switcher = option.closest('.language-switcher');
                if (switcher) {
                    switcher.querySelector('.lang-dropdown')?.classList.remove('show');
                    switcher.querySelector('.lang-btn')?.setAttribute('aria-expanded', 'false');
                }
                return;
            }

            const button = event.target.closest('.lang-btn');
            if (button) {
                event.preventDefault();
                const switcher = button.closest('.language-switcher');
                const dropdown = switcher?.querySelector('.lang-dropdown');
                if (dropdown) {
                    const isOpen = dropdown.classList.toggle('show');
                    button.setAttribute('aria-expanded', String(isOpen));
                }
                return;
            }

            document.querySelectorAll('.language-switcher .lang-dropdown.show').forEach((dropdown) => {
                dropdown.classList.remove('show');
                dropdown.closest('.language-switcher')?.querySelector('.lang-btn')?.setAttribute('aria-expanded', 'false');
            });
        });

        document.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape') return;
            document.querySelectorAll('.language-switcher .lang-dropdown.show').forEach((dropdown) => {
                dropdown.classList.remove('show');
                dropdown.closest('.language-switcher')?.querySelector('.lang-btn')?.setAttribute('aria-expanded', 'false');
            });
        });
    }

    async function init() {
        try {
            englishTranslations = await fetchLocale('en');
        } catch (error) {
            console.error('[i18n] failed to load the English locale.', error);
            return;
        }
        translations = englishTranslations;
        bindSwitcher();
        await setLang(readPreferredLanguage());
        initialized = true;
    }

    window.i18n = {
        init,
        setLang,
        t: translate,
        apply: applyTranslations,
        translatePage: applyTranslations
    };
    Object.defineProperty(window.i18n, 'isReady', {
        enumerable: true,
        get: () => initialized
    });
    Object.defineProperty(window.i18n, 'currentLang', {
        enumerable: true,
        get: () => currentLang
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
