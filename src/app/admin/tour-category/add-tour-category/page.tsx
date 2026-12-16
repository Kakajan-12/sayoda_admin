'use client';

import DictionaryNameForm from '@/components/form/DictionaryNameForm';

/** Новая запись справочника — общая форма, см. DictionaryNameForm. */
const AddTourCategory = () => <DictionaryNameForm base="cat" endpoint="/api/tour-category" listHref="/admin/tour-category" />;

export default AddTourCategory;
