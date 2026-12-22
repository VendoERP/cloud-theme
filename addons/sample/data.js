// Invented documents of the last 15 months, always the same for a given day
const clients = [
    ['MEB-KOW', 'Meble Kowalczyk sp. z o.o.'], ['DRE-SOS', 'Drewno Sosnowski S.A.'], ['TAP-ZIE', 'Tapicernia Zielińscy'], ['STO-LAS', 'Stolarnia Las i Syn'],
    ['SAL-NOW', 'Salon Mebli Nowoczesnych'], ['BIU-ART', 'Biuro Art-Design'], ['HUR-PLY', 'Hurtownia Płyt Meblowych'], ['KUC-MAR', 'Kuchnie Marciniak']
].map(([code, name]) => ({ code, name }));

export function createDocuments(count = 240, today = new Date()) {
    return Array.from({ length: count }, (_, i) => {
        const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - Math.floor(i * 1.9), 12);
        const net = Math.round(18000 + 17500 * Math.sin(i * 12.9898)) + (i % 4) * 0.25;
        return {
            id: count - i, date, client: clients[(i * 7 + (i >> 3)) % clients.length], warehouse: i % 3 ? 'MG1 Kraków' : 'MG2 Radom',
            number: `FV/${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(count - i).padStart(4, '0')}`,
            net, gross: Math.round(net * 123) / 100, status: i % 9 === 4 ? 'Late' : i < 16 ? 'Open' : 'Paid'
        };
    });
}
