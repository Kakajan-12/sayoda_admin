'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAdminLocale } from '@/lib/i18n/LocaleProvider';
import { optionLabel } from '@/components/form/optionLabel';

interface Region {
    id: number;
    destination_id: number;
}

/**
 * Регион статьи — список регионов выбранной страны.
 *
 * Регионы у каждой страны свои, поэтому список зависит от поля «Страна».
 * Страну сменили — выбранный регион принадлежит уже другой стране и
 * сбрасывается сам: иначе форма отправила бы чужой регион (бэкенд его всё
 * равно снимет, но редактор увидел бы одно, а сохранилось бы другое).
 *
 * У страны регионов нет — поле показывает подсказку, а не пустой список:
 * регионы заводятся в разделе «Регионы».
 */
export default function RegionSelect({
    destinationId,
    value,
    onChange,
}: {
    destinationId: string;
    value: string;
    onChange: (value: string) => void;
}) {
    const { t, locale } = useAdminLocale();
    const [regions, setRegions] = useState<Region[]>([]);

    useEffect(() => {
        axios
            .get(`${process.env.NEXT_PUBLIC_API_URL}/api/regions`)
            .then((r) => setRegions(Array.isArray(r.data) ? r.data : []))
            // Не прочитали регионы — поле остаётся пустым, статью это не
            // мешает сохранить: регион необязателен.
            .catch(() => setRegions([]));
    }, []);

    const own = regions.filter((r) => String(r.destination_id) === destinationId);

    // Пока список не загрузился, значение не трогаем: иначе регион статьи
    // сбрасывался бы при каждом открытии формы.
    useEffect(() => {
        if (!regions.length || !value) return;
        if (!own.some((r) => String(r.id) === value)) onChange('');
    }, [destinationId, regions]); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div>
            <label className="mb-1 block text-sm font-medium text-inkMuted">{t('blogs.region')}</label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={!destinationId || own.length === 0}
                className="w-full rounded-md border border-sand bg-white px-3 py-2 text-ink outline-none transition focus:border-tileLight disabled:bg-sandLight disabled:text-inkMuted"
            >
                <option value="">{t('form.notSet')}</option>
                {own.map((r) => (
                    <option key={r.id} value={r.id} title={optionLabel(r, 'name', locale)}>
                        {optionLabel(r, 'name', locale)}
                    </option>
                ))}
            </select>
            <p className="mt-1 text-xs text-gray-500">
                {destinationId ? t('blogs.regionHint') : t('blogs.regionNeedCountry')}
            </p>
        </div>
    );
}
