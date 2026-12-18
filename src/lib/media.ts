const API = String(process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

/**
 * Путь к загруженному файлу в том виде, в каком его отдаёт сервер:
 * «uploads/имя.webp».
 *
 * В базе он лежит по-разному. Multer после оптимизации пишет абсолютный
 * путь внутри контейнера — «/app/uploads/x.webp»; старые записи хранят
 * «uploads/x.jpg», иногда с обратными слэшами от Windows. Сервер раздаёт
 * файлы только по «/uploads/…», поэтому «/app/uploads/…» как есть даёт 404 —
 * из-за этого в админке и пропадали картинки.
 *
 * Строки «undefined» и «null» — тоже пустота: FormData превращает
 * отсутствующее поле в такую строку, и она оседает в базе.
 */
export function mediaPath(stored: unknown): string {
    const raw = String(stored ?? '').trim();
    if (!raw || raw === 'undefined' || raw === 'null') return '';
    return raw
        .replace(/\\/g, '/')
        .replace(/^(\.\.\/)+/, '')
        .replace(/^\/+/, '')
        .replace(/^app\//, '');
}

/** Полный адрес загруженного файла для <img>. Готовые http(s)-адреса не трогаем. */
export function mediaUrl(stored: unknown): string {
    const raw = String(stored ?? '').trim();
    if (/^(https?:|blob:|data:)/.test(raw)) return raw;
    const clean = mediaPath(raw);
    return clean ? `${API}/${clean}` : '';
}
