'use client';

import DictionaryNameForm from '@/components/form/DictionaryNameForm';

/** Новая запись справочника — общая форма, см. DictionaryNameForm. */
const AddBlogCategory = () => <DictionaryNameForm base="cat" endpoint="/api/blog-category" listHref="/admin/blog-category" />;

export default AddBlogCategory;
