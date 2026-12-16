'use client'
import React from "react";
import { CONTENT_LANGS, type Localized, emptyLocalized } from "@/lib/contentLangs";
import TipTapEditor from "@/components/form/TipTapEditor";

/**
 * Поля страны — общая часть форм добавления и редактирования.
 *
 * Название и заголовок обложки идут обычными input: они попадают в h1 и в
 * title страницы, разметка там не нужна. Описание и виза — редактор: в них
 * списки и таблицы, ради которых раздел и существует.
 */

type DestinationTexts = Localized<'name', string> & Localized<'hero_title', string>
    & Localized<'intro', string> & Localized<'visa', string>;

export type DestinationForm = DestinationTexts & {
    slug: string;
    sort_order: string;
};

export const EMPTY_DESTINATION: DestinationForm = {
    slug: '', sort_order: '0',
    ...(emptyLocalized('name', 'hero_title', 'intro', 'visa') as DestinationTexts),
};

// Языки — из общего списка админки, см. lib/contentLangs.
export const DESTINATION_LANGS = CONTENT_LANGS;

interface Props {
    value: DestinationForm;
    onChange: (patch: Partial<DestinationForm>) => void;
    /** Адрес страницы менять после публикации опасно — ломает ссылки. */
    slugLocked?: boolean;
}

const DestinationFields = ({ value, onChange, slugLocked }: Props) => (
    <>
        <div className="flex gap-4">
            <div className="w-full">
                <label className="block font-semibold mb-2">Адрес страницы</label>
                <input
                    type="text"
                    value={value.slug}
                    onChange={(e) => onChange({ slug: e.target.value })}
                    readOnly={slugLocked}
                    required
                    placeholder="uzbekistan"
                    className={`w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight ${slugLocked ? 'bg-gray-100 text-gray-600' : ''}`}
                />
                <p className="text-xs text-gray-500 mt-1">
                    {slugLocked
                        ? 'Менять нельзя: по этому адресу уже есть ссылки и он в поиске.'
                        : 'Латиницей, без пробелов. Получится /destinations/…'}
                </p>
            </div>
            <div className="w-64 shrink-0">
                <label className="block font-semibold mb-2">Порядок</label>
                <input
                    type="number"
                    value={value.sort_order}
                    onChange={(e) => onChange({ sort_order: e.target.value })}
                    className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                />
                <p className="text-xs text-gray-500 mt-1">Меньше — выше в списке.</p>
            </div>
        </div>

        <div className="tabs tabs-lift">
            {DESTINATION_LANGS.map((lang, i) => (
                <React.Fragment key={lang.code}>
                    <input
                        type="radio"
                        name="destination_langs"
                        className="tab"
                        aria-label={lang.label}
                        defaultChecked={i === 0}
                    />
                    <div className="tab-content bg-base-100 border-base-300 p-6">
                        <div className="mb-4">
                            <label className="block font-semibold mb-2">Название страны</label>
                            <input
                                type="text"
                                value={value[`name_${lang.code}`]}
                                onChange={(e) => onChange({ [`name_${lang.code}`]: e.target.value })}
                                className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block font-semibold mb-2">Заголовок на обложке</label>
                            <input
                                type="text"
                                value={value[`hero_title_${lang.code}`]}
                                onChange={(e) => onChange({ [`hero_title_${lang.code}`]: e.target.value })}
                                className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block font-semibold mb-2">Описание</label>
                            <TipTapEditor
                                content={value[`intro_${lang.code}`]}
                                onChange={(content) => onChange({ [`intro_${lang.code}`]: content })}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block font-semibold mb-2">Виза</label>
                            <TipTapEditor
                                content={value[`visa_${lang.code}`]}
                                onChange={(content) => onChange({ [`visa_${lang.code}`]: content })}
                            />
                        </div>
                    </div>
                </React.Fragment>
            ))}
        </div>
    </>
);

export default DestinationFields;
