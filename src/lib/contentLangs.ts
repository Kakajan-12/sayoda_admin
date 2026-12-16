/**
 * Языки контента сайта — один список на всю админку.
 *
 * Раньше в каждой форме был свой массив из трёх языков, и, чтобы добавить
 * язык, пришлось бы обойти два десятка файлов. Теперь формы берут список
 * отсюда.
 *
 * Порядок — порядок вкладок. Первые три языка сайт показывает с самого
 * запуска; немецкий, итальянский, китайский и японский добавлены в
 * декабре 2026. Их поля необязательны: пустой перевод сайт заменяет
 * английским, а бэкенд сохраняет пустое поле как «перевода нет».
 */
export const CONTENT_LANGS = [
    { code: 'ru', label: 'Русский' },
    { code: 'en', label: 'English' },
    { code: 'tk', label: 'Türkmençe' },
    { code: 'de', label: 'Deutsch' },
    { code: 'it', label: 'Italiano' },
    { code: 'zh', label: '中文' },
    { code: 'ja', label: '日本語' },
] as const;

export type ContentLang = (typeof CONTENT_LANGS)[number]['code'];

/** Поля перевода записи: Localized<'name'> → name_ru, name_en, … name_ja. */
export type Localized<B extends string, V = string | null> = { [K in `${B}_${ContentLang}`]: V };

export const CONTENT_LANG_CODES: ContentLang[]= CONTENT_LANGS.map((l) => l.code);

/** Добавленные языки — без них запись сохранить можно. */
export const EXTRA_LANGS: ContentLang[] = ['de', 'it', 'zh', 'ja'];

export const isExtraLang = (code: string) => (EXTRA_LANGS as string[]).includes(code);

/** title → { title_ru: '', title_en: '', … } для начального состояния формы. */
export function emptyLocalized(...bases: string[]): Record<string, string> {
    const out: Record<string, string> = {};
    for (const b of bases) for (const l of CONTENT_LANG_CODES) out[`${b}_${l}`] = '';
    return out;
}

/**
 * Значения переводов из записи API: null → ''.
 * Поля, которых в записи нет совсем, тоже становятся пустой строкой —
 * чтобы поле ввода было управляемым с первого рендера.
 */
export function pickLocalized(
    row: Record<string, unknown> | null | undefined,
    ...bases: string[]
): Record<string, string> {
    const out: Record<string, string> = {};
    for (const b of bases)
        for (const l of CONTENT_LANG_CODES) out[`${b}_${l}`] = String(row?.[`${b}_${l}`] ?? '');
    return out;
}

/** Все ключи переводов: title → title_ru, title_en, … */
export const localizedKeys = (...bases: string[]) =>
    bases.flatMap((b) => CONTENT_LANG_CODES.map((l) => `${b}_${l}`));
