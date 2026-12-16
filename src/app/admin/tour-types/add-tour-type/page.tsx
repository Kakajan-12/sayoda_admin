'use client';

import DictionaryNameForm from '@/components/form/DictionaryNameForm';

/** Новая запись справочника — общая форма, см. DictionaryNameForm. */
const AddTourType = () => <DictionaryNameForm base="type" endpoint="/api/tour-types" listHref="/admin/tour-types" />;

export default AddTourType;
