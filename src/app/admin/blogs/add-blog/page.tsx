'use client';
import { useT, useAdminLocale } from "@/lib/i18n/LocaleProvider";
import { LANGS, LangTabs, type Lang } from "@/components/form/Field";
import { emptyLocalized } from "@/lib/contentLangs";
import { optionLabel } from "@/components/form/optionLabel";
import axios from "axios";

import { useState, useEffect } from 'react';
import SlugField from '@/components/form/SlugField';
import RegionSelect from '@/components/form/RegionSelect';
import { useRouter } from 'next/navigation';
import TipTapEditor from '@/components/form/TipTapEditor';

const AddBlog = () => {
    const t = useT();
    const { locale } = useAdminLocale();
    const [isClient, setIsClient] = useState(false);
    const [image, setImage] = useState<File | null>(null);
    // Заголовок, текст и необязательный заголовок для выдачи — на всех
    // языках сайта: title_ru, text_ru, seo_title_ru, … title_ja.
    const [data, setData] = useState<Record<string, string>>(() => emptyLocalized('title', 'text', 'seo_title'));
    const [lang, setLang] = useState<Lang>('ru');
    const handleEditorChange = (name: string, value: string) =>
        setData((prev) => ({ ...prev, [name]: value }));
    const [date, setDate] = useState('');
    const [slug, setSlug] = useState('');
    const [catId, setCatId] = useState('');
    const [cats, setCats] = useState<{ id: number }[]>([]);
    const [destId, setDestId] = useState('');
    const [regionId, setRegionId] = useState('');
    const [dests, setDests] = useState<{ id: number }[]>([]);

    const router = useRouter();

    useEffect(() => {
        setIsClient(true);
    }, []);

    // Списки для выбора: категории и страны. Ошибку глотаем: не сумев их
    // прочитать, форма должна дать сохранить статью без них, а не встать
    // колом — оба поля необязательные.
    useEffect(() => {
        axios
            .get(`${process.env.NEXT_PUBLIC_API_URL}/api/blog-category`)
            .then((r) => setCats(Array.isArray(r.data) ? r.data : []))
            .catch(() => setCats([]));
        axios
            .get(`${process.env.NEXT_PUBLIC_API_URL}/api/destinations`)
            .then((r) => setDests(Array.isArray(r.data) ? r.data : []))
            .catch(() => setDests([]));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const token = localStorage.getItem('auth_token');
        if (!token) {
            console.error('No token. User is not authenticated.');
            return;
        }

        const formData = new FormData();
        if (image) {
            formData.append('image', image);
        } else {
            console.error('No image selected.');
            return;
        }
        for (const [key, value] of Object.entries(data)) formData.append(key, value);
        formData.append('date', date);
        formData.append('slug', slug);
        formData.append('blog_cat_id', catId);
        formData.append('destination_id', destId);
        formData.append('region_id', regionId);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/blogs`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            if (response.ok) {
                const data = await response.json();
                console.log('data added successfully!', data);
                setImage(null);
                setData(emptyLocalized('title', 'text', 'seo_title'));
                setDate('');
                router.push('/admin/blogs');
            } else {
                const errorText = await response.text();
                console.error('Error adding blog:', errorText);
            }
        } catch (error) {
            console.error('Request error:', error);
        }
    };

    return (
        <>
        <div className="mt-8">
            <form
                onSubmit={handleSubmit}
                className="w-full rounded-lg border border-sand bg-white p-6 shadow-sm"
            >
                <h2 className="text-2xl font-bold mb-4 text-left">{t('form.addTitle')}</h2>

                <div className="mb-4 grid gap-4 sm:grid-cols-2">
                    <div className="w-full">
                        <label htmlFor="image" className="mb-1 block text-sm font-medium text-inkMuted">
                            {t('form.image')}
                        </label>
                        <input
                            type="file"
                            id="image"
                            accept="image/*"
                            onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                    setImage(e.target.files[0]);
                                }
                            }}
                            required
                            className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                        />
                    </div>
                    <SlugField value={slug} onChange={setSlug} section="blog" />
                    <div>
                        <label className="mb-1 block text-sm font-medium text-inkMuted">
                            {t('nav.blogCategory')}
                        </label>
                        {/*
                            Категория необязательна: статья без неё просто
                            попадает в общий список. Требовать выбор значило бы
                            останавливать публикацию из-за того, что подходящей
                            категории ещё не завели.
                        */}
                        <select
                            value={catId}
                            onChange={(e) => setCatId(e.target.value)}
                            className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                        >
                            <option value="">{t('form.notSet')}</option>
                            {cats.map((c) => (
                                <option key={c.id} value={c.id} title={optionLabel(c, 'cat', locale)}>
                                    {optionLabel(c, 'cat', locale)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-inkMuted">
                            {t('blogs.country')}
                        </label>
                        {/*
                            Страна тоже необязательна. Статья без неё видна в
                            общем блоге, но не попадает на вкладку
                            «Достопримечательности» ни одного направления — и
                            это верно для статей вроде «что взять в дорогу»,
                            которые не про конкретную страну.
                        */}
                        <select
                            value={destId}
                            onChange={(e) => setDestId(e.target.value)}
                            className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                        >
                            <option value="">{t('form.notSet')}</option>
                            {dests.map((d) => (
                                <option key={d.id} value={d.id} title={optionLabel(d, 'name', locale)}>
                                    {optionLabel(d, 'name', locale)}
                                </option>
                            ))}
                        </select>
                        <p className="mt-1 text-xs text-gray-500">{t('blogs.countryHint')}</p>
                    </div>

                    <RegionSelect destinationId={destId} value={regionId} onChange={setRegionId} />

                    <div>
                        <label className="mb-1 block text-sm font-medium text-inkMuted">
                            {t('form.date')}
                        </label>
                        <input
                            type="date"
                            id="date"
                            name="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                            /* Пустое поле даты браузер заполняет своим
                               «mm/dd/yyyy»; отметку читает правило в
                               globals.css и приглушает подсказку. */
                            data-empty={!date}
                            className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                        />
                    </div>
                </div>

                {isClient && (
                    <>
                        <div className="space-y-4">
                            <LangTabs active={lang} onChange={setLang} />
                            {LANGS.map((code) => (
                                <div key={code} className={lang === code ? '' : 'hidden'}>
                                    <div className="mb-4">
                                        <label className="mb-1 block text-sm font-medium text-inkMuted">{t('form.title')}</label>
                                        <input
                                            type="text"
                                            value={data[`title_${code}`] ?? ''}
                                            onChange={(e) => handleEditorChange(`title_${code}`, e.target.value)}
                                            className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label className="mb-1 block text-sm font-medium text-inkMuted">{t('form.seoTitle')}</label>
                                        <input
                                            type="text"
                                            value={data[`seo_title_${code}`] ?? ''}
                                            onChange={(e) => handleEditorChange(`seo_title_${code}`, e.target.value)}
                                            className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                                        />
                                        <p className="mt-1 text-xs text-gray-500">{t('form.seoTitleHint')}</p>
                                    </div>
                                    <div className="mb-4">
                                        <label className="mb-1 block text-sm font-medium text-inkMuted">{t('form.text')}</label>
                                        <TipTapEditor
                                            content={data[`text_${code}`] ?? ''}
                                            onChange={(content) => handleEditorChange(`text_${code}`, content)}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                <button
                    type="submit"
                    className="w-full rounded-md bg-tile py-2.5 px-4 font-semibold text-white transition-colors hover:bg-tileDark"
                >
                    {t('common.add')}
                </button>
            </form>
        </div>
        </>
    );
};

export default AddBlog;
