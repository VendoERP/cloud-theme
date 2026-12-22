// Export of a list to an xlsx file. The library loads with the first export.
const XLSX_SCRIPT = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
let library;

/**
 * @param {object} options
 * @param {string} options.fileName name without the extension
 * @param {string} [options.sheet] name of the sheet
 * @param {{ caption: string, value: (row) => * }[]} options.columns numbers and dates stay numbers and dates in Excel
 * @param {object[]} options.rows
 */
export async function exportToExcel({ fileName, sheet = 'Lista', columns, rows }) {
    library ??= loadScript(XLSX_SCRIPT).catch(error => {
        library = null;
        throw error;
    });
    await library;

    const page = XLSX.utils.aoa_to_sheet([columns.map(x => x.caption), ...rows.map(row => columns.map(x => cellOf(x.value(row))))]);
    page['!cols'] = columns.map(x => ({ wch: Math.min(50, Math.max(x.caption.length, ...rows.slice(0, 200).map(row => textLength(x.value(row)))) + 2) }));
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, page, sheet.slice(0, 31));
    const bytes = XLSX.write(book, { bookType: 'xlsx', type: 'array' });

    const link = Object.assign(document.createElement('a'), {
        href: URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })),
        download: `${fileName}.xlsx`.replace(/[\\/:*?"<>|]/g, '-'), target: '_blank'
    });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

// A day as the day number of Excel, because a Date loses a day around a time change
const cellOf = value => value instanceof Date
    ? { t: 'n', v: (Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()) - Date.UTC(1899, 11, 30)) / 86400000, z: 'dd/mm/yyyy' }
    : value ?? '';

const textLength = value => value instanceof Date ? 10 : String(value ?? '').length;

function loadScript(src) {
    return new Promise((resolve, reject) => document.head.append(Object.assign(document.createElement('script'), {
        src, crossOrigin: 'anonymous', onload: resolve, onerror: () => reject(new Error('Nie udało się wczytać biblioteki Excela.'))
    })));
}
