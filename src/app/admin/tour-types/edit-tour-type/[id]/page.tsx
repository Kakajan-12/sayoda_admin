'use client';

import { useParams } from 'next/navigation';
import DictionaryNameForm from '@/components/form/DictionaryNameForm';

/** Правка записи справочника — общая форма, см. DictionaryNameForm. */
const EditTourType = () => {
    const { id } = useParams();
    return <DictionaryNameForm base="type" endpoint="/api/tour-types" listHref="/admin/tour-types" id={String(id)} />;
};

export default EditTourType;
