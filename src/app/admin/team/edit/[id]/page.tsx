'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import { useAdminLocale } from '@/lib/i18n/LocaleProvider';
import { readToken } from '@/lib/auth';
import TeamMemberForm, { EMPTY_MEMBER, type TeamMember } from '@/components/team/TeamMemberForm';

const EditTeamMember = () => {
    const { t } = useAdminLocale();
    const { id } = useParams();
    const [member, setMember] = useState<TeamMember | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!id) return;
        axios
            .get(`${process.env.NEXT_PUBLIC_API_URL}/api/team/${id}`, {
                headers: { Authorization: `Bearer ${readToken()}` },
            })
            .then(({ data }) => {
                // NULL из базы — в пустые строки: поле ввода с value={null}
                // React считает неуправляемым.
                const clean: TeamMember = { ...EMPTY_MEMBER };
                for (const [key, value] of Object.entries(data)) {
                    clean[key] = value === null ? (key === 'photo' ? null : '') : (value as string | number);
                }
                setMember(clean);
            })
            .catch(() => setError(t('common.error')));
    }, [id, t]);

    if (error) return <p className="p-10 text-brick">{error}</p>;
    if (!member) return <p className="p-10">{t('common.loading')}</p>;
    return <TeamMemberForm initial={member} />;
};

export default EditTeamMember;
