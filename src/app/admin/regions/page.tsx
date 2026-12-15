'use client'
/**
 * Регионы стран — велаяты, области. См. миграцию 027.
 *
 * Сделано по образцу городов: тот же список с раскрывающимися карточками,
 * страна обязательна. По регионам группируются статьи на вкладке
 * «Достопримечательности» страны; статья выбирает регион в своей форме.
 */
import { useT } from "@/lib/i18n/LocaleProvider";
import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { TrashIcon } from "@heroicons/react/16/solid";

/**
 * Всё на одной странице, как у городов: регион — это четыре поля, ради
 * них уходить на отдельную форму и возвращаться незачем.
 */

interface Region {
    id: number;
    destination_id: number | null;
    name_tk: string | null; name_en: string | null; name_ru: string | null;
    sort_order: number;
    /** Ещё не сохранён — id в базе нет. */
    isNew?: boolean;
}

interface Destination {
    id: number;
    name_tk: string | null; name_en: string | null; name_ru: string | null;
}

interface Article {
    id: number;
    region_id: number | null;
}

type Lang = 'tk' | 'en' | 'ru';

const LANGS: { code: Lang; label: string }[] = [
    { code: 'ru', label: 'Русский' },
    { code: 'en', label: 'English' },
    { code: 'tk', label: 'Türkmençe' },
];

const API = process.env.NEXT_PUBLIC_API_URL;

const emptyItem = (order: number): Region => ({
    id: -Date.now(), // временный ключ для React до первого сохранения
    destination_id: null,
    name_tk: '', name_en: '', name_ru: '',
    sort_order: order,
    isNew: true,
});

const Regions = () => {
    const t = useT();
    const [items, setItems] = useState<Region[]>([]);
    const [destinations, setDestinations] = useState<Destination[]>([]);
    const [articles, setArticles] = useState<Article[]>([]);
    const [lang, setLang] = useState<Lang>('ru');
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [message, setMessage] = useState<{ id: number; text: string; ok: boolean } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    const token = () => localStorage.getItem('auth_token');
    const authHeader = () => ({ headers: { Authorization: `Bearer ${token()}` } });

    const load = useCallback(async () => {
        try {
            if (!token()) { router.push('/'); return; }
            // Статьи нужны ради счётчика: сколько мест в регионе и сколько
            // статей останутся без региона, если его удалить.
            const [regions, dests, blogList] = await Promise.all([
                axios.get(`${API}/api/regions`),
                axios.get(`${API}/api/destinations`),
                axios.get(`${API}/api/blogs`),
            ]);
            setItems(Array.isArray(regions.data) ? regions.data : []);
            setDestinations(Array.isArray(dests.data) ? dests.data : []);
            setArticles(Array.isArray(blogList.data) ? blogList.data : []);
            setError(null);
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 401) { router.push('/'); return; }
            setError(t('regions.err.load'));
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => { load(); }, [load]);

    const patch = (id: number, p: Partial<Region>) =>
        setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...p } : it)));

    const articlesIn = (regionId: number) => articles.filter((h) => h.region_id === regionId).length;

    const save = async (item: Region) => {
        if (!item.destination_id) {
            setMessage({ id: item.id, text: t('regions.needCountry'), ok: false });
            return;
        }
        if (!item.name_ru && !item.name_en && !item.name_tk) {
            setMessage({ id: item.id, text: t('regions.needName'), ok: false });
            return;
        }
        setBusyId(item.id); setMessage(null);
        try {
            const payload = {
                destination_id: item.destination_id,
                sort_order: item.sort_order,
                name_tk: item.name_tk ?? '', name_en: item.name_en ?? '', name_ru: item.name_ru ?? '',
            };
            if (item.isNew) {
                const res = await axios.post(`${API}/api/regions`, payload, authHeader());
                // Подменяем временный id на настоящий, иначе повторное
                // сохранение завело бы второй такой же регион.
                patch(item.id, { id: res.data.id, isNew: false });
                setMessage({ id: res.data.id, text: t('regions.added'), ok: true });
            } else {
                await axios.put(`${API}/api/regions/${item.id}`, payload, authHeader());
                setMessage({ id: item.id, text: t('common.saved'), ok: true });
            }
        } catch (err) {
            const text = axios.isAxiosError(err) && err.response?.data?.error
                ? String(err.response.data.error)
                : t('regions.err.save');
            setMessage({ id: item.id, text, ok: false });
        } finally {
            setBusyId(null);
        }
    };

    const remove = async (item: Region) => {
        const name = item.name_ru || item.name_en || t('regions.newItem');
        // Статьи региона не удаляются вместе с ним, а теряют привязку —
        // предупреждаем, сколько их, до удаления, а не после.
        const used = item.isNew ? 0 : articlesIn(item.id);
        const question = used
            ? `${t('common.confirmDelete', { name })}\n\n${t('regions.confirmArticles', { count: used })}`
            : t('common.confirmDelete', { name });
        if (!item.isNew && !window.confirm(question)) return;
        if (!item.isNew) {
            try {
                await axios.delete(`${API}/api/regions/${item.id}`, authHeader());
            } catch (err) {
                // Текст ошибки сервера понятнее общего «не удалось».
                const text = axios.isAxiosError(err) && err.response?.data?.error
                    ? String(err.response.data.error)
                    : t('regions.err.delete');
                setMessage({ id: item.id, text, ok: false });
                return;
            }
        }
        setItems((prev) => prev.filter((it) => it.id !== item.id));
    };

    const countryName = (id: number | null) => {
        const d = destinations.find((item) => item.id === id);
        return d ? d[`name_${lang}`] || d.name_en || d.name_ru : '—';
    };

    if (loading) return <p className="p-10">{t('common.loading')}</p>;

    return (
        <div className="mt-8 max-w-5xl">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
                <div>
                    <h2 className="text-xl font-bold text-ink">{t('nav.regions')}</h2>
                    <p className="mt-1 text-sm text-inkMuted">{t('regions.intro')}</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-sm text-inkMuted">{t('faq.langLabel')}</span>
                    {LANGS.map((l) => (
                        <button
                            key={l.code}
                            type="button"
                            onClick={() => setLang(l.code)}
                            className={`px-3 py-1 rounded text-sm ${
                                lang === l.code ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-700'
                            }`}
                        >
                            {l.label}
                        </button>
                    ))}
                </div>
            </div>

            {error && <p className="text-brick mb-4">{error}</p>}

            <div className="space-y-4">
                {items.length === 0 && (
                    <p className="bg-white rounded-md p-6 text-gray-600">{t('regions.empty')}</p>
                )}

                {items.map((item) => (
                    <details
                        key={item.id}
                        open={item.isNew}
                        className="bg-white border border-gray-200 rounded-md"
                    >
                        <summary className="cursor-pointer px-4 py-3 font-semibold flex justify-between items-center gap-4">
                            <span>{item[`name_${lang}`] || t('regions.newItem')}</span>
                            <span className="text-sm font-normal text-gray-500 shrink-0">
                                {countryName(item.destination_id)}
                                {!item.isNew && ` · ${articlesIn(item.id)} ${t('regions.articlesCount')}`}
                                {` · № ${item.sort_order}`}
                            </span>
                        </summary>

                        <div className="p-4 border-t border-gray-200 space-y-4">
                            <div className="flex flex-wrap gap-4">
                                <div className="min-w-[16rem] flex-1">
                                    <label className="block text-sm font-semibold mb-1">{t('regions.country')}</label>
                                    <select
                                        value={item.destination_id ?? ''}
                                        onChange={(e) =>
                                            patch(item.id, {
                                                destination_id: e.target.value ? Number(e.target.value) : null,
                                            })}
                                        className="w-full rounded-md border border-sand px-3 py-2 outline-none transition focus:border-tileLight bg-white"
                                    >
                                        <option value="">—</option>
                                        {destinations.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                {d[`name_${lang}`] || d.name_en || d.name_ru}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="w-40">
                                    <label className="block text-sm font-semibold mb-1">{t('common.order')}</label>
                                    <input
                                        type="number"
                                        value={item.sort_order}
                                        onChange={(e) =>
                                            patch(item.id, { sort_order: Number(e.target.value) || 0 })}
                                        className="w-full rounded-md border border-sand px-3 py-2 outline-none transition focus:border-tileLight"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">{t('faq.orderHint')}</p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-1">{t('regions.name')}</label>
                                <input
                                    type="text"
                                    value={item[`name_${lang}`] ?? ''}
                                    onChange={(e) => patch(item.id, { [`name_${lang}`]: e.target.value })}
                                    className="w-full rounded-md border border-sand px-3 py-2 outline-none transition focus:border-tileLight"
                                />
                            </div>

                            <div className="flex items-center gap-4 border-t border-gray-200 pt-4">
                                <button
                                    type="button"
                                    onClick={() => save(item)}
                                    disabled={busyId === item.id}
                                    className="bg text-white px-4 py-2 rounded disabled:opacity-60"
                                >
                                    {busyId === item.id ? t('common.saving') : t('common.save')}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => remove(item)}
                                    className="text-brick flex items-center gap-1"
                                >
                                    <TrashIcon className="size-4"/> {t('common.delete')}
                                </button>
                                {message?.id === item.id && (
                                    <span className={`text-sm ${message.ok ? 'text-tileMid' : 'text-brick'}`}>
                                        {message.text}
                                    </span>
                                )}
                            </div>
                        </div>
                    </details>
                ))}
            </div>

            <button
                type="button"
                onClick={() => setItems((prev) => [...prev, emptyItem(prev.length)])}
                className="mt-4 border border-gray-400 px-4 py-2 rounded"
            >
                {t('regions.addItem')}
            </button>
        </div>
    );
};

export default Regions;
