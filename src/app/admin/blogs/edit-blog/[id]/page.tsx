'use client';
import { useT, useAdminLocale } from "@/lib/i18n/LocaleProvider";
import { optionLabel } from "@/components/form/optionLabel";
import React, { useEffect, useState } from 'react';
import SlugField from '@/components/form/SlugField';
import RegionSelect from '@/components/form/RegionSelect';
import TabsBar from '@/components/ui/TabsBar';
import GalleryPanel from '@/components/ui/GalleryPanel';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { DocumentIcon } from "@heroicons/react/16/solid";
import Image from "next/image";
import TipTapEditor from "@/components/form/TipTapEditor";
import { plainText } from "@/components/ui/ResourceList";

interface BlogData {
    slug: string;
    title_tk: string;
    text_tk: string;
    title_en: string;
    text_en: string;
    title_ru: string;
    text_ru: string;
    /**
     * Необязательный заголовок для поисковой выдачи, по одному на язык.
     * Пусто — сайт берёт в заголовок обычное название статьи.
     */
    seo_title_tk: string;
    seo_title_en: string;
    seo_title_ru: string;
    /**
     * Путь к картинке. Именно image — так называется колонка в базе.
     *
     * Здесь стояло main_image, поля с таким именем не существует. Значение
     * всегда приходило undefined, блок «текущая картинка» не показывался
     * никогда, а при сохранении без выбора новой картинки в базу уходила
     * строка «undefined» — ссылка на файл терялась, и статья оставалась
     * без обложки. Ломалось у любого, кто просто правил текст.
     */
    image: string;
    /** Строкой, а не числом: значение приходит из select и уходит в FormData. */
    blog_cat_id: string;
    /** Страна статьи. Тоже строкой и по той же причине. */
    destination_id: string;
    /** Регион страны — велаят. Строкой по той же причине. */
    region_id: string;
}

const EditBlog = () => {
    const t = useT();
    const { id } = useParams();
    const router = useRouter();

    const [data, setData] = useState<BlogData>({
        slug: '',
        title_tk: '',
        text_tk: '',
        title_en: '',
        text_en: '',
        title_ru: '',
        text_ru: '',
        seo_title_tk: '',
        seo_title_en: '',
        seo_title_ru: '',
        image: '',
        blog_cat_id: '',
        destination_id: '',
        region_id: ''
    });
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [tab, setTab] = useState<'main' | 'gallery'>('main');
    const { locale } = useAdminLocale();
    const [cats, setCats] = useState<{ id: number }[]>([]);
    const [dests, setDests] = useState<{ id: number }[]>([]);

    // Ошибку глотаем: не сумев прочитать справочники, форма должна дать
    // сохранить статью без категории и страны, а не встать колом.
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
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/blogs/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                console.log("Ответ от сервера:", response.data);

                if (Array.isArray(response.data) && response.data.length > 0) {
                    const rawData = response.data[0]; // Получаем первый элемент массива

                    /*
                     * Заголовок стал обычным полем, но в базе он лежит
                     * обёрнутым в «<p>…</p>» — его набирали в редакторе
                     * с панелью форматирования. В простое поле такое
                     * значение попало бы вместе с тегами.
                     *
                     * Сайт заголовок статьи и так выводит без разметки,
                     * так что сохранится уже чистый текст.
                     */
                    setData({
                        slug: rawData.slug,
                        title_tk: plainText(rawData.title_tk),
                        text_tk: rawData.text_tk,
                        title_en: plainText(rawData.title_en),
                        text_en: rawData.text_en,
                        title_ru: plainText(rawData.title_ru),
                        text_ru: rawData.text_ru,
                        // Поле необязательное, у старых статей в базе NULL.
                        seo_title_tk: rawData.seo_title_tk ?? '',
                        seo_title_en: rawData.seo_title_en ?? '',
                        seo_title_ru: rawData.seo_title_ru ?? '',
                        image: rawData.image ?? '',
                        // NULL из базы превращаем в пустую строку: select
                        // с value={null} React считает неуправляемым и
                        // ругается в консоль.
                        blog_cat_id: rawData.blog_cat_id == null ? '' : String(rawData.blog_cat_id),
                        destination_id: rawData.destination_id == null ? '' : String(rawData.destination_id),
                        region_id: rawData.region_id == null ? '' : String(rawData.region_id),
                    });

                    setLoading(false);
                } else {
                    throw new Error("Данные не найдены");
                }
            } catch (err) {
                console.error('Ошибка при загрузке данных:', err);
                setError('Ошибка при загрузке');
                setLoading(false);
            }
        };

        if (id) fetchData();
    }, [id]);

    const handleEditorChange = (name: keyof BlogData, content: string) => {
        setData((prev) => ({ ...prev, [name]: content }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('auth_token');
            if (!token) throw new Error("Токен не найден");

            const formData = new FormData();


            // См. комментарий в форме тура: слаг отправляем прежний явно.
            formData.append('slug', data.slug ?? '');
            formData.append('blog_cat_id', String(data.blog_cat_id ?? ''));
            formData.append('destination_id', String(data.destination_id ?? ''));
            formData.append('region_id', String(data.region_id ?? ''));
            formData.append('title_tk', data.title_tk);
            formData.append('text_tk', data.text_tk);
            formData.append('title_en', data.title_en);
            formData.append('text_en', data.text_en);
            formData.append('title_ru', data.title_ru);
            formData.append('seo_title_tk', data.seo_title_tk);
            formData.append('seo_title_en', data.seo_title_en);
            formData.append('seo_title_ru', data.seo_title_ru);
            formData.append('text_ru', data.text_ru);

            if (imageFile) {
                formData.append('image', imageFile);
            } else {
                formData.append('image', data.image);
            }

            await axios.put(
                `${process.env.NEXT_PUBLIC_API_URL}/api/blogs/${id}`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            router.push('/admin/blogs');
        } catch (err) {
            console.error('Ошибка при сохранении:', err);
            setError('Ошибка при сохранении');
        }
    };




    if (loading) return <p className="mt-8 text-inkMuted">{t('common.loading')}</p>;
    if (error) return <p>{error}</p>;

    return (
        <>
        <div className="mt-8">
            <h1 className="text-2xl font-bold mb-4">{t('form.editTitle')}</h1>

            <TabsBar
                active={tab}
                onChange={setTab}
                tabs={[
                    { key: 'main', label: t('tour.tabMain') },
                    { key: 'gallery', label: t('blog.tabGallery') },
                ]}
            />

            {tab === 'gallery' && (
                <GalleryPanel
                    endpoint="blog-gallery"
                    ownerKey="blog_id"
                    ownerPath="blog"
                    ownerId={Number(id)}
                    idKey="blog_gallery_id"
                    title={t('nav.blogsGallery')}
                    hint={t('blog.hintGallery')}
                />
            )}

            {/*
                Форма остаётся в дереве и прячется классом, а не размонтируется:
                уйдя на вкладку галереи и вернувшись, редактор должен застать
                свои несохранённые правки на месте.
            */}
            <form
                onSubmit={handleSubmit}
                className={`space-y-6 rounded-lg border border-sand bg-white p-6 ${tab === 'main' ? '' : 'hidden'}`}
            >
                <SlugField
                    value={data.slug}
                    onChange={(slug) => setData((prev) => ({ ...prev, slug }))}
                    section="blog"
                    existing
                />

                <div>
                    <label className="mb-1 block text-sm font-medium text-inkMuted">
                        {t('nav.blogCategory')}
                    </label>
                    {/* Категория необязательна: статья без неё просто попадает
                        в общий список. */}
                    <select
                        value={data.blog_cat_id ?? ''}
                        onChange={(e) => setData((prev) => ({ ...prev, blog_cat_id: e.target.value }))}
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
                    {/* Страна тоже необязательна: без неё статья видна в общем
                        блоге, но не попадает на вкладку «Достопримечательности»
                        ни одного направления. */}
                    <select
                        value={data.destination_id ?? ''}
                        onChange={(e) => setData((prev) => ({ ...prev, destination_id: e.target.value }))}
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

                <RegionSelect
                    destinationId={data.destination_id ?? ''}
                    value={data.region_id ?? ''}
                    onChange={(value) => setData((prev) => ({ ...prev, region_id: value }))}
                />
                {data.image && (
                    <div className="mb-4">
                        <label className="mb-1 block text-sm font-medium text-inkMuted">{t('form.currentImage')}</label>
                        <Image
                            src={`${process.env.NEXT_PUBLIC_API_URL}/${data.image.replace('\\', '/')}`}
                            alt="Service"
                            width={200}
                            height={200}
                            className="w-64 rounded"
                        />
                    </div>
                )}
                <div className="mb-4 flex space-x-4">
                    <div className="w-full">
                        <div className="mb-4">
                            <label htmlFor="image" className="mb-1 block text-sm font-medium text-inkMuted">{t('form.newImage')}</label>
                            <input
                                type="file"
                                id="image"
                                accept="image/*"
                                onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                        setImageFile(e.target.files[0]);
                                    }
                                }}
                                className="w-full rounded-md border border-sand px-3 py-2 outline-none transition focus:border-tileLight"
                            />
                        </div>
                    </div>
                </div>

                <div className="tabs tabs-lift">
                    <input type="radio" name="my_tabs_3" className="tab" aria-label={t('lang.tk')} defaultChecked />
                    <div className="tab-content bg-base-100 border-base-300 p-6">
                        <div className="mb-4">
                            <label className="mb-1 block text-sm font-medium text-inkMuted">{t('form.title')}</label>

                            <input
                                type="text"
                                value={data.title_tk}
                                onChange={(e) => handleEditorChange('title_tk', e.target.value)}
                                className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                            />

                        </div>
                        <div className="mb-4">
                            <label className="mb-1 block text-sm font-medium text-inkMuted">{t('form.seoTitle')}</label>
                            <input
                                type="text"
                                value={data.seo_title_tk}
                                onChange={(e) => handleEditorChange('seo_title_tk', e.target.value)}
                                className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                            />
                            <p className="mt-1 text-xs text-gray-500">{t('form.seoTitleHint')}</p>
                        </div>
                        <div className="mb-4">
                            <label className="mb-1 block text-sm font-medium text-inkMuted">{t('form.text')}</label>
                            <TipTapEditor
                                content={data.text_tk}
                                onChange={(content) => handleEditorChange('text_tk', content)}
                            />
                        </div>
                    </div>

                    <input type="radio" name="my_tabs_3" className="tab" aria-label={t('lang.en')} />
                    <div className="tab-content bg-base-100 border-base-300 p-6">
                        <div className="mb-4">
                            <label className="mb-1 block text-sm font-medium text-inkMuted">{t('form.title')}</label>
                            <input
                                type="text"
                                value={data.title_en}
                                onChange={(e) => handleEditorChange('title_en', e.target.value)}
                                className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                            />
                        </div>
                        <div className="mb-4">
                            <label className="mb-1 block text-sm font-medium text-inkMuted">{t('form.seoTitle')}</label>
                            <input
                                type="text"
                                value={data.seo_title_en}
                                onChange={(e) => handleEditorChange('seo_title_en', e.target.value)}
                                className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                            />
                            <p className="mt-1 text-xs text-gray-500">{t('form.seoTitleHint')}</p>
                        </div>
                        <div className="mb-4">
                            <label className="mb-1 block text-sm font-medium text-inkMuted">{t('form.text')}</label>
                            <TipTapEditor
                                content={data.text_en}
                                onChange={(content) => handleEditorChange('text_en', content)}

                            />
                        </div>
                    </div>

                    <input type="radio" name="my_tabs_3" className="tab" aria-label={t('lang.ru')} />
                    <div className="tab-content bg-base-100 border-base-300 p-6">
                        <div className="mb-4">
                            <label className="mb-1 block text-sm font-medium text-inkMuted">{t('form.title')}</label>
                            <input
                                type="text"
                                value={data.title_ru}
                                onChange={(e) => handleEditorChange('title_ru', e.target.value)}
                                className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                            />
                        </div>
                        <div className="mb-4">
                            <label className="mb-1 block text-sm font-medium text-inkMuted">{t('form.seoTitle')}</label>
                            <input
                                type="text"
                                value={data.seo_title_ru}
                                onChange={(e) => handleEditorChange('seo_title_ru', e.target.value)}
                                className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                            />
                            <p className="mt-1 text-xs text-gray-500">{t('form.seoTitleHint')}</p>
                        </div>
                        <div className="mb-4">
                            <label className="mb-1 block text-sm font-medium text-inkMuted">{t('form.text')}</label>
                            <TipTapEditor
                                content={data.text_ru}
                                onChange={(content) => handleEditorChange('text_ru', content)}

                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    className="flex items-center rounded-md bg-tile px-5 py-2.5 text-white transition-colors hover:bg-tileDark"
                >
                    <DocumentIcon className="size-5 mr-2" />
                    {t('common.save')}
                </button>
            </form>
        </div>
        </>
    );
};

export default EditBlog;
