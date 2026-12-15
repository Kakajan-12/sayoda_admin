'use client';
import React from 'react';
import TeamMemberForm, { EMPTY_MEMBER } from '@/components/team/TeamMemberForm';

const AddTeamMember = () => <TeamMemberForm initial={EMPTY_MEMBER} />;

export default AddTeamMember;
