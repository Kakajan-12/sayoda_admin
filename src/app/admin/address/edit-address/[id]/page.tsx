'use client';
import { useAdminLocale } from "@/lib/i18n/LocaleProvider";
import { LANGS, LangTabs, type Lang } from "@/components/form/Field";
import { emptyLocalized } from "@/lib/contentLangs";
import { optionLabel } from "@/components/form/optionLabel";
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { plainMultiline } from '@/components/ui/ResourceList';
import { DocumentIcon } from "@heroicons/react/16/solid";

const EditAddress = () => {
    const { locale, t } = useAdminLocale();
    const { id } = useParams();
    const router = useRouter();

    const [data, setData] = useState<Record<string, string>>({ ...emptyLocalized('address'), iframe: '', location_id: '' });
    const [lang, setLang] = useState<Lang>('ru');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [locations, setLocations] = useState<{ id: number, location_tk: string, location_en: string, location_ru: string }[]>([]);

    useEffect(() => {
        const fetchLocations = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/contact-location`);
                const data = await res.json();
                setLocations(data);
            } catch (err) {
                console.error('Ошибка при загрузке категорий:', err);
            }
        };

        fetchLocations();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/contact-address/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (response.data && response.data.length > 0) {
                    const rawData = response.data[0]; // <-- берём первый элемент массива
                    // Адрес раньше набирали в редакторе и в базе он лежит
                    // как HTML. Снимаем теги при открытии, сохраняя переводы
                    // строк: улица, город и индекс должны остаться на своих
                    // строках. Остальные поля записи — iframe карты и
                    // выбранный город — трогать нельзя, поэтому раскрываем
                    // rawData и перекрываем только три адресных.
                    setData({
                        ...rawData,
                        ...Object.fromEntries(
                            LANGS.map((code) => [`address_${code}`, plainMultiline(rawData[`address_${code}`])]),
                        ),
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

    const handleEditorChange = (name: string, content: string) => {
        setData((prev) => ({ ...prev, [name]: content }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('auth_token');

            await axios.put(
                `${process.env.NEXT_PUBLIC_API_URL}/api/contact-address/${id}`,
                {
                    ...Object.fromEntries(LANGS.map((code) => [`address_${code}`, data[`address_${code}`] ?? ''])),
                    iframe: data.iframe,
                    location_id: data.location_id,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );


            router.push('/admin/address');
        } catch (err) {
            console.error(err);
            setError('Ошибка при сохранении');
        }
    };

    if (loading) return <p className="mt-8 text-inkMuted">{t('common.loading')}</p>;
    if (error) return <p>{error}</p>;

    return (
        <>
        <div className="mt-8">
            <h1 className="text-2xl font-bold mb-4">{t('form.editTitle')}</h1>
            <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-sand bg-white p-6">
                <div className="w-full">
                    <label className="mb-1 block text-sm font-medium text-inkMuted">
                        {t('form.selectLocation')}
                    </label>
                    <select
                        id="location"
                        name="location_id"
                        value={String(data.location_id)}
                        onChange={(e) => setData((prev) => ({...prev, location_id: e.target.value}))}
                        required
                        className="w-full rounded-md border border-sand px-3 py-2 outline-none transition focus:border-tileLight"
                    >
                        <option value="">{t('form.selectTour')}</option>
                        {locations.map((location) => (
                            <option key={location.id} value={location.id} title={optionLabel(location, 'location', locale)}>
                                {optionLabel(location, 'location', locale)}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="mb-4 w-full">
                    <label
                        className="mb-1 block text-sm font-medium text-inkMuted">{t('form.map')}</label>
                    <textarea value={data.iframe}
                              onChange={(e) => setData((prev) => ({...prev, iframe: e.target.value}))}
                              rows={10}
                              required
                              className="w-full rounded-md border border-sand px-3 py-2 outline-none transition focus:border-tileLight">

                    </textarea>
                </div>

                <div className="space-y-4">
                    <LangTabs active={lang} onChange={setLang} />
                    {LANGS.map((code) => (
                        <div key={code} className={lang === code ? '' : 'hidden'}>
                            <label className="mb-1 block text-sm font-medium text-inkMuted">{t('nav.address')}</label>
                            <textarea
                                rows={3}
                                className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight"
                                value={data[`address_${code}`] ?? ''}
                                onChange={(e) => handleEditorChange(`address_${code}`, e.target.value)}
                            />
                        </div>
                    ))}
                </div>

                <button
                    type="submit"
                    className="flex items-center rounded-md bg-tile px-5 py-2.5 text-white transition-colors hover:bg-tileDark"
                >
                    <DocumentIcon className="size-5 mr-2"/>
                    {t('common.save')}
                </button>
            </form>
        </div>
        </>
    );
};

export default EditAddress;
