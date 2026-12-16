'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useT } from '@/lib/i18n/LocaleProvider';
import { readToken } from '@/lib/auth';
import { Field, LANGS, LangTabs, type Lang, inputClass } from '@/components/form/Field';
import { isExtraLang } from '@/lib/contentLangs';
import { plainMultiline } from '@/components/ui/ResourceList';

/**
 * Форма справочника с одним полем-названием на каждом языке.
 *
 * Типы туров, категории туров и статей, страны в контактах — у всех одно
 * поле, переведённое на языки сайта. Раньше у каждого справочника были две
 * свои страницы (добавление и правка), и в каждой три поля перечислены
 * вручную: добавление языка значило править восемь файлов. Теперь все они
 * открывают эту форму.
 *
 * Название на исходных трёх языках обязательно, как и было; на добавленных
 * — нет: пустое поле сайт заменяет английским.
 */
export default function DictionaryNameForm({
    base,
    endpoint,
    listHref,
    id,
    label,
}: {
    /** Основа поля: type → type_tk, type_en, … */
    base: string;
    /** Адрес API без id: /api/tour-types */
    endpoint: string;
    /** Куда вернуться после сохранения. */
    listHref: string;
    /** Есть — правка записи, нет — новая запись. */
    id?: string;
    /** Подпись поля; по умолчанию — «Название». */
    label?: string;
}) {
    const t = useT();
    const router = useRouter();
    const [lang, setLang] = useState<Lang>('ru');
    const [values, setValues] = useState<Record<string, string>>(() =>
        Object.fromEntries(LANGS.map((code) => [`${base}_${code}`, ''])),
    );
    const [loading, setLoading] = useState(Boolean(id));
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!id) return;
        (async () => {
            try {
                const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}/${id}`, {
                    headers: { Authorization: `Bearer ${readToken()}` },
                });
                // Эти эндпоинты отдают массив: один обработчик обслуживает
                // и выборку по id, и выборку списком.
                const row = Array.isArray(res.data) ? res.data[0] : res.data;
                if (!row) throw new Error('not found');
                // Часть названий набирали в редакторе, и в базе они лежат
                // как <p>Ашхабад</p>. В обычном поле теги видно буквально.
                setValues(Object.fromEntries(
                    LANGS.map((code) => [`${base}_${code}`, plainMultiline(row[`${base}_${code}`]).trim()]),
                ));
            } catch {
                setError(t('common.error'));
            } finally {
                setLoading(false);
            }
        })();
    }, [id, endpoint, base, t]);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        // Обязательные языки проверяем сами: браузерная проверка required
        // на поле в спрятанной вкладке молча блокирует отправку формы.
        const missing = LANGS.find((code) => !isExtraLang(code) && !values[`${base}_${code}`]?.trim());
        if (missing) {
            setLang(missing);
            setError(t('dict.needName', { lang: t(`lang.${missing}` as Parameters<typeof t>[0]) }));
            return;
        }
        setBusy(true);
        setError(null);
        try {
            const url = `${process.env.NEXT_PUBLIC_API_URL}${endpoint}${id ? `/${id}` : ''}`;
            const headers = { headers: { Authorization: `Bearer ${readToken()}` } };
            if (id) await axios.put(url, values, headers);
            else await axios.post(url, values, headers);
            router.push(listHref);
        } catch {
            setError(t('common.error'));
            setBusy(false);
        }
    };

    if (loading) return <p className="mt-8 text-inkMuted">{t('common.loading')}</p>;

    return (
        <div className="mt-8">
            <h1 className="mb-4 text-2xl font-bold">{t(id ? 'form.editTitle' : 'form.addTitle')}</h1>

            <form onSubmit={submit} className="space-y-6 rounded-lg border border-sand bg-white p-6">
                <LangTabs active={lang} onChange={setLang} />

                {LANGS.map((code) => (
                    <div key={code} className={lang === code ? '' : 'hidden'}>
                        <Field label={label ?? t('list.name')} htmlFor={`${base}_${code}`}>
                            <input
                                id={`${base}_${code}`}
                                type="text"
                                value={values[`${base}_${code}`] ?? ''}
                                onChange={(e) =>
                                    setValues((prev) => ({ ...prev, [`${base}_${code}`]: e.target.value }))}
                                className={inputClass}
                            />
                        </Field>
                    </div>
                ))}

                {error && <p className="rounded-md bg-brick/10 px-4 py-3 text-sm text-brick">{error}</p>}

                <button
                    type="submit"
                    disabled={busy}
                    className="rounded-md bg-tile px-5 py-2.5 font-semibold text-white transition-colors hover:bg-tileDark disabled:opacity-60"
                >
                    {t(id ? 'common.save' : 'common.add')}
                </button>
            </form>
        </div>
    );
}
