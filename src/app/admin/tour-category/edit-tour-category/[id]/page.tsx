'use client';

import { useParams } from 'next/navigation';
import DictionaryNameForm from '@/components/form/DictionaryNameForm';

/** Правка записи справочника — общая форма, см. DictionaryNameForm. */
const EditTourCategory = () => {
    const { id } = useParams();
    return <DictionaryNameForm base="cat" endpoint="/api/tour-category" listHref="/admin/tour-category" id={String(id)} />;
};

export default EditTourCategory;
