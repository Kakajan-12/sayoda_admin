'use client';

import DictionaryNameForm from '@/components/form/DictionaryNameForm';

/** Новая запись справочника — общая форма, см. DictionaryNameForm. */
const AddLocation = () => <DictionaryNameForm base="location" endpoint="/api/contact-location" listHref="/admin/locations" />;

export default AddLocation;
