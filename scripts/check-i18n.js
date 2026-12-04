const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const pages = [
    'index.html',
    'about.html',
    'contact.html',
    'gallery.html',
    'privacy-policy.html',
    'terms-conditions.html',
    'products/steel.html',
    'products/distributor.html',
    'thank-you.html'
];
const englishPath = path.join(root, 'locales', 'en.json');
const english = JSON.parse(fs.readFileSync(englishPath, 'utf8'));
const localeCodes = ['am', 'om', 'ti'];
const locales = Object.fromEntries(localeCodes.map((code) => [
    code,
    JSON.parse(fs.readFileSync(path.join(root, 'locales', `${code}.json`), 'utf8'))
]));
const missing = [];
const localeMismatches = [];
let attributesChecked = 0;

for (const page of pages) {
    const source = fs.readFileSync(path.join(root, page), 'utf8');
    const attributePattern = /\bdata-i18n(?:-(?:placeholder|title|aria-label|html|content))?="([^"]+)"/g;
    for (const match of source.matchAll(attributePattern)) {
        attributesChecked += 1;
        if (!Object.hasOwn(english, match[1])) missing.push(`${page}: ${match[1]}`);
    }
}

const englishKeys = new Set(Object.keys(english).filter((key) => key !== '_meta'));
for (const [locale, translations] of Object.entries(locales)) {
    const localeKeys = new Set(Object.keys(translations).filter((key) => key !== '_meta'));
    for (const key of englishKeys) {
        if (!localeKeys.has(key)) localeMismatches.push(`${locale}: missing ${key}`);
    }
    for (const key of localeKeys) {
        if (!englishKeys.has(key)) localeMismatches.push(`${locale}: unknown ${key}`);
    }
}

if (missing.length || localeMismatches.length) {
    console.error(`Missing English locale keys (${missing.length}):`);
    missing.forEach((entry) => console.error(`  ${entry}`));
    console.error(`Locale key mismatches (${localeMismatches.length}):`);
    localeMismatches.forEach((entry) => console.error(`  ${entry}`));
    process.exitCode = 1;
} else {
    console.log(`i18n check passed: ${attributesChecked} translation attributes across ${pages.length} pages; all locales have matching keys.`);
}
