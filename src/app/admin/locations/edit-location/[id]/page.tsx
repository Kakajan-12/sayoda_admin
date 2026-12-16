'use client';

import { useParams } from 'next/navigation';
import DictionaryNameForm from '@/components/form/DictionaryNameForm';

/** Правка записи справочника — общая форма, см. DictionaryNameForm. */
const EditLocation = () => {
    const { id } = useParams();
    return <DictionaryNameForm base="location" endpoint="/api/contact-location" listHref="/admin/locations" id={String(id)} />;
};

export default EditLocation;
