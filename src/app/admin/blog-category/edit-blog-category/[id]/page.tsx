'use client';

import { useParams } from 'next/navigation';
import DictionaryNameForm from '@/components/form/DictionaryNameForm';

/** Правка записи справочника — общая форма, см. DictionaryNameForm. */
const EditBlogCategory = () => {
    const { id } = useParams();
    return <DictionaryNameForm base="cat" endpoint="/api/blog-category" listHref="/admin/blog-category" id={String(id)} />;
};

export default EditBlogCategory;
