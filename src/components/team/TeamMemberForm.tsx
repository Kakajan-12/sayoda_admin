'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useAdminLocale } from '@/lib/i18n/LocaleProvider';
import { readToken } from '@/lib/auth';
import {
    Checkbox,
    Field,
    FieldRow,
    FormSection,
    LangTabs,
    LANGS,
    inputClass,
    type Lang,
} from '@/components/form/Field';

const API = process.env.NEXT_PUBLIC_API_URL;

/** Поля, у которых по значению на каждый язык. */
const BASES = ['name', 'role', 'bio'] as const;

export interface TeamMember {
    id?: number;
    sort_order: number;
    is_published: number;
    photo: string | null;
    languages: string;
    experience_years: string;
    email: string;
    phone: string;
    [key: string]: string | number | null | undefined;
}

export const EMPTY_MEMBER: TeamMember = (() => {
    const out: TeamMember = {
        sort_order: 0,
        is_published: 1,
        photo: null,
        languages: '',
        experience_years: '',
        email: '',
        phone: '',
    };
    for (const base of BASES) for (const code of LANGS) out[`${base}_${code}`] = '';
    return out;
})();

/** Путь к файлу из базы — в адрес на сервере API. */
const photoUrl = (stored: string | null) => {
    if (!stored) return '';
    if (/^https?:\/\//.test(stored)) return stored;
    const clean = stored.replace(/\\/g, '/').replace(/^\/+/, '').replace(/^app\//, '');
    return `${String(API).replace(/\/+$/, '')}/${clean}`;
};

/**
 * Форма сотрудника — одна на добавление и правку, чтобы поля и проверки
 * двух страниц не разошлись. Отличие одно: без id запись создаётся, с id —
 * сохраняется поверх.
 */
export default function TeamMemberForm({ initial }: { initial: TeamMember }) {
    const { t } = useAdminLocale();
    const router = useRouter();
    const [data, setData] = useState<TeamMember>(initial);
    const [lang, setLang] = useState<Lang>('ru');
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState('');
    const [removePhoto, setRemovePhoto] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // Превью выбранного файла — через blob-ссылку, которую надо освобождать,
    // иначе каждая смена файла оставляла бы картинку в памяти вкладки.
    useEffect(() => {
        if (!file) { setPreview(''); return; }
        const url = URL.createObjectURL(file);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    const set = (patch: Partial<TeamMember>) => setData((prev) => ({ ...prev, ...patch }));

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!data.name_ru && !data.name_en && !data.name_tk) {
            setError(t('team.needName'));
            return;
        }
        setSaving(true);
        setError('');
        try {
            const body = new FormData();
            for (const base of BASES) {
                for (const code of LANGS) body.append(`${base}_${code}`, String(data[`${base}_${code}`] ?? ''));
            }
            body.append('sort_order', String(data.sort_order || 0));
            body.append('is_published', data.is_published ? '1' : '0');
            body.append('languages', data.languages ?? '');
            body.append('experience_years', String(data.experience_years ?? ''));
            body.append('email', data.email ?? '');
            body.append('phone', data.phone ?? '');
            if (file) body.append('photo', file);
            else if (removePhoto) body.append('remove_photo', '1');

            const headers = { Authorization: `Bearer ${readToken()}` };
            if (data.id) await axios.put(`${API}/api/team/${data.id}`, body, { headers });
            else await axios.post(`${API}/api/team`, body, { headers });
            router.push('/admin/team');
        } catch (err) {
            setError(
                axios.isAxiosError(err) && err.response?.data?.error
                    ? String(err.response.data.error)
                    : t('team.err.save'),
            );
        } finally {
            setSaving(false);
        }
    };

    const shownPhoto = preview || (!removePhoto ? photoUrl(data.photo) : '');

    return (
        <form onSubmit={submit} className="mt-8 max-w-4xl space-y-6">
            <h2 className="text-2xl font-bold text-ink">
                {data.id ? t('team.editTitle') : t('team.addTitle')}
            </h2>

            <FormSection title={t('team.sectionPhoto')} hint={t('team.photoHint')}>
                <div className="flex items-start gap-4">
                    <div className="size-28 shrink-0 overflow-hidden rounded-full bg-sand ring-1 ring-sand">
                        {shownPhoto && (
                            // blob-ссылки next/image не принимает, поэтому обычный img.
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={shownPhoto} alt="" className="size-full object-cover" />
                        )}
                    </div>
                    <div className="flex-1 space-y-2">
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => { setFile(e.target.files?.[0] ?? null); setRemovePhoto(false); }}
                            className={inputClass}
                        />
                        {data.photo && !file && (
                            <Checkbox
                                label={t('team.removePhoto')}
                                checked={removePhoto}
                                onChange={setRemovePhoto}
                            />
                        )}
                    </div>
                </div>
            </FormSection>

            <FormSection title={t('form.sectionTexts')} hint={t('form.sectionTextsHint')}>
                <LangTabs active={lang} onChange={setLang} />
                {/* Все три языка остаются в разметке и просто прячутся:
                    набранное не теряется при переключении. */}
                {LANGS.map((code) => (
                    <div key={code} className={`space-y-4 ${code === lang ? '' : 'hidden'}`}>
                        <FieldRow>
                            <Field label={t('team.name')}>
                                <input
                                    type="text"
                                    maxLength={160}
                                    value={String(data[`name_${code}`] ?? '')}
                                    onChange={(e) => set({ [`name_${code}`]: e.target.value })}
                                    className={inputClass}
                                />
                            </Field>
                            <Field label={t('team.role')} hint={t('team.roleHint')}>
                                <input
                                    type="text"
                                    maxLength={160}
                                    value={String(data[`role_${code}`] ?? '')}
                                    onChange={(e) => set({ [`role_${code}`]: e.target.value })}
                                    className={inputClass}
                                />
                            </Field>
                        </FieldRow>
                        <Field label={t('team.bio')} hint={t('team.bioHint')}>
                            <textarea
                                rows={5}
                                value={String(data[`bio_${code}`] ?? '')}
                                onChange={(e) => set({ [`bio_${code}`]: e.target.value })}
                                className={inputClass}
                            />
                        </Field>
                    </div>
                ))}
            </FormSection>

            <FormSection title={t('team.sectionDetails')}>
                <FieldRow>
                    <Field label={t('team.languages')} hint={t('team.languagesHint')}>
                        <input
                            type="text"
                            maxLength={255}
                            value={data.languages}
                            onChange={(e) => set({ languages: e.target.value })}
                            placeholder="English, Русский, Türkmen"
                            className={inputClass}
                        />
                    </Field>
                    <Field label={t('team.experience')} hint={t('team.experienceHint')}>
                        <input
                            type="number"
                            min={0}
                            max={80}
                            value={data.experience_years}
                            onChange={(e) => set({ experience_years: e.target.value })}
                            className={inputClass}
                        />
                    </Field>
                    <Field label={t('team.email')}>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => set({ email: e.target.value })}
                            className={inputClass}
                        />
                    </Field>
                    <Field label={t('team.phone')}>
                        <input
                            type="tel"
                            value={data.phone}
                            onChange={(e) => set({ phone: e.target.value })}
                            className={inputClass}
                        />
                    </Field>
                </FieldRow>
                <p className="text-xs text-inkMuted">{t('team.contactsHint')}</p>
                <FieldRow>
                    <Field label={t('common.order')} hint={t('team.orderHint')}>
                        <input
                            type="number"
                            value={data.sort_order}
                            onChange={(e) => set({ sort_order: Number(e.target.value) || 0 })}
                            className={inputClass}
                        />
                    </Field>
                    <Checkbox
                        label={t('team.published')}
                        hint={t('team.publishedHint')}
                        checked={Boolean(data.is_published)}
                        onChange={(on) => set({ is_published: on ? 1 : 0 })}
                    />
                </FieldRow>
            </FormSection>

            {error && <p className="text-brick">{error}</p>}

            <div className="flex gap-3">
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-tile px-6 py-2.5 font-semibold text-white transition hover:bg-tileDark disabled:opacity-60"
                >
                    {saving ? t('common.saving') : t('common.save')}
                </button>
                <button
                    type="button"
                    onClick={() => router.push('/admin/team')}
                    className="rounded-lg border border-sand px-6 py-2.5 text-ink transition hover:border-tileLight"
                >
                    {t('common.cancel')}
                </button>
            </div>
        </form>
    );
}
