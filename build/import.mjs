// Copies the translations the site shares with the app and the store listings into strings.json.
//   node build/import.mjs      (needs the app repo next to this one)
import {readFileSync, writeFileSync} from 'node:fs';
const APP = new URL('../../micro_macro_tracker/', import.meta.url);
const {LOCALES} = await import(new URL('store_screenshots/v3/locales.mjs', APP));
const KEYS = {monthly: 'paywallMonthly', sixMonth: 'paywallSixMonth', annual: 'paywallAnnual', billedSix: 'paywallBilledSixMonth', billedAnnual: 'paywallBilledAnnual',
    best: 'paywallBestValue', save: 'paywallSavePct', perMonth: 'pwPerMonth', terms: 'paywallTermsOfUse', privacy: 'paywallPrivacyPolicy', del: 'settingsDeleteAccount'};
const arb = l => JSON.parse(readFileSync(new URL(`lib/l10n/app_${l}.arb`, APP), 'utf8').replace(/^\uFEFF/, ''));
const out = {};
for (const lang of ['en', ...Object.keys(LOCALES)]) {
    const a = arb(lang), app = Object.fromEntries(Object.entries(KEYS).map(([k, id]) => { if (!a[id]) throw new Error(`${lang}: ${id} missing`); return [k, a[id]]; }));
    let title, short, sections, head = 'Go beyond *calories*';
    if (lang === 'en') {
        const l = readFileSync(new URL('store_screenshots/v3/listing_en-US.txt', APP), 'utf8').replaceAll('\r', '').trim().split('\n');
        [title, short] = l;
        const all = Object.fromEntries([...l.join('\n').matchAll(/^\p{Extended_Pictographic}\uFE0F? ([^\n]+)\n\n([^\n]+)/gmu)].map(m => [m[1], [m[1], m[2]]]));
        // same order as the translated listings
        sections = ['AI PHOTO FOOD LOGGING', 'TRACK 40+ NUTRIENTS', 'NUTRITION BEYOND FOOD', 'NUTRITION PERSONALIZED TO YOUR REGION', 'FILL YOUR NUTRIENT GAPS',
            'UNDERSTAND NUTRIENT ABSORPTION', 'PERSONALIZED MEAL PLANNING', 'FOOD DATABASE', 'TRACK YOUR PROGRESS', 'BACKUP & SYNC'].map(h => all[h]);
    } else {
        ({title, short} = LOCALES[lang]);
        head = LOCALES[lang].heads[0].replaceAll('/', ' ').replace(/ +/g, ' ');   // headline of the first screenshot
        sections = LOCALES[lang].full.split('\n\n').slice(1, 11).map(s => { const [h, t] = s.split('\n'); return [h.replace(/^\p{Extended_Pictographic}\uFE0F? /u, ''), t]; });
    }
    if (sections.length !== 10 || sections.some(s => !s?.[1])) throw new Error(`${lang}: sections`);
    out[lang] = {title, head, short, sections, app};
}
writeFileSync(new URL('strings.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).length, 'languages');
