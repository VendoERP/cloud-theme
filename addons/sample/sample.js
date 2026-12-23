import { escapeHtml } from '../lib/controls/common.js';
import { createList } from '../lib/controls/list.js';
import { createPeriodPicker, describePeriod, getRange, toIso } from '../lib/controls/period-picker.js';
import { showDialog } from '../lib/controls/dialog.js';
import { createDocuments } from './data.js';

const app = document.getElementById('app');
const documents = createDocuments();
const statuses = { Paid: ['Zapłacony', 'success'], Open: ['W terminie', 'info'], Late: ['Po terminie', 'danger'] };
const money = value => `${value.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })} zł`;
const searchIcon = '<svg class="icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';

const tabs = {
    list: { caption: 'Lista', fill: true, count: documents.length, render: renderList },
    elements: { caption: 'Elementy', render: renderElements },
    card: { caption: 'Karta', render: renderCard }
};

app.innerHTML = `
    <div class="page">
        <nav class="page-tabs">${Object.entries(tabs).map(([id, x]) => `<button type="button" data-tab="${id}">${x.caption}${x.count ? `<span class="count">${x.count}</span>` : ''}</button>`).join('')}</nav>
        <div class="page-content"></div>
    </div>`;
app.querySelector('.page-tabs').addEventListener('click', e => {
    const button = e.target.closest('[data-tab]');
    if (button)
        show(button.dataset.tab);
});
show(new URLSearchParams(location.search).get('tab') ?? 'list');

function show(id) {
    const tab = tabs[id] ?? tabs.list;
    app.querySelector('.page').classList.toggle('fill', !!tab.fill);
    for (const button of app.querySelectorAll('[data-tab]'))
        button.classList.toggle('active', tabs[button.dataset.tab] === tab);
    tab.render(app.querySelector('.page-content'));
}

function renderList(root) {
    root.innerHTML = `
        <section class="panel">
            <div class="toolbar">
                <div class="search">${searchIcon}<input class="input" placeholder="Numer albo kontrahent" aria-label="Szukaj"></div>
                <div id="period"></div>
                <button type="button" class="button" data-action="refresh">Odśwież</button>
                <button type="button" class="button" data-action="print">Drukuj</button>
                <button type="button" class="button" data-action="export">Eksport</button>
            </div>
        </section>`;
    const search = root.querySelector('.search .input');
    const period = createPeriodPicker(root.querySelector('#period'), { value: { preset: 'year', offset: 0 }, onChange: update });
    const list = createList(root.querySelector('.panel'), {
        checkable: true, sort: { id: 'date', descending: true }, empty: 'Żaden dokument nie pasuje do filtrów.',
        open: x => vendo.ui.message(`Karta dokumentu ${x.number}`),
        columns: [
            { id: 'number', caption: 'Numer', value: x => x.number, html: x => `<span class="code">${escapeHtml(x.number)}</span>` },
            { id: 'date', caption: 'Data', value: x => x.date },
            { id: 'client', caption: 'Kontrahent', wide: true, value: x => x.client.name, related: x => ({ link: `client:${x.client.code}`, what: 'kartę kontrahenta' }) },
            { id: 'warehouse', caption: 'Magazyn', value: x => x.warehouse, hide: 'hide-md' },
            { id: 'status', caption: 'Stan', value: x => statuses[x.status][0], html: x => `<span class="badge ${statuses[x.status][1]}">${statuses[x.status][0]}</span>` },
            { id: 'net', caption: 'Netto', value: x => x.net, format: money, right: true, total: true, hide: 'hide-md' },
            { id: 'gross', caption: 'Brutto', value: x => x.gross, format: money, right: true, total: true }
        ]
    });

    search.addEventListener('input', update);
    root.querySelector('.toolbar').addEventListener('click', async e => {
        switch (e.target.dataset.action) {
            case 'refresh':
                list.setLoading(true);
                setTimeout(update, 800);
                break;
            case 'print':
                await list.print({ title: 'Dokumenty sprzedaży', range: describePeriod(period.getValue()) });
                break;
            case 'export':
                await list.exportToExcel({ fileName: 'Dokumenty sprzedaży', sheet: 'Dokumenty' });
                break;
        }
    });
    update();

    function update() {
        const text = search.value.trim().toLowerCase();
        const { from, to } = getRange(period.getValue());
        list.setRows(documents.filter(x => (!text || `${x.number} ${x.client.name}`.toLowerCase().includes(text)) && (!from || toIso(x.date) >= from) && (!to || toIso(x.date) <= to)));
    }
}

function renderElements(root) {
    const tones = ['success', 'warning', 'danger', 'info', 'primary', 'muted', 'neutral'];
    root.innerHTML = `
        <div class="stack">
            <section class="panel summary">
                ${[['Sprzedaż netto', '2407 tys. zł', '<span class="delta up">+11,4%</span> r/r'], ['Marża', '22,1%', '<span class="delta down">-0,8 p.p.</span> r/r'], ['Po terminie', '22 150,00 zł', '2 faktury']].map(([caption, value, note]) => `
                <div class="figure"><span class="figure-caption">${caption}</span><span class="figure-value">${value}</span><span class="figure-note">${note}</span></div>`).join('')}
                <div class="figure"><span class="figure-caption">Wykonanie planu</span><span class="figure-value">96,3%</span><div class="meter full primary"><div class="track"><span style="width: 96%"></span></div></div></div>
            </section>
            <div class="row wide-left">
                <section class="panel">
                    <div class="panel-head"><h2>Tabela bez paska</h2><span class="legend"><span>2026</span><span>2025</span></span><span class="meta">tys. zł</span></div>
                    <div class="table-scroll">
                        <table class="data rows">
                            <thead><tr><th>Grupa</th><th class="right">Wartość</th><th>Udział</th><th class="center">Trend</th></tr></thead>
                            <tbody>
                                <tr class="selected"><td>Hurt<span class="sub">3 klientów</span></td><td class="right num">1124</td><td><div class="meter"><div class="track"><span style="width: 47%"></span></div><b>47%</b></div></td><td class="center up">+8,9%</td></tr>
                                <tr><td>Detal</td><td class="right num">431</td><td><div class="meter warning"><div class="track"><span style="width: 18%"></span></div><b>18%</b></div></td><td class="center down">-2,1%</td></tr>
                            </tbody>
                            <tfoot><tr><td>Razem</td><td class="right num">1555</td><td></td><td></td></tr></tfoot>
                        </table>
                    </div>
                </section>
                <section class="panel">
                    <div class="panel-head"><h2>Zadania</h2><span class="count danger">2</span></div>
                    <div class="panel-body">
                        <ul class="list">
                            <li><span class="mark">AW</span><div class="grow"><b>Oferta dla hurtowni</b><span class="sub">Anna Wiśniewska</span></div><div class="end nowrap">dziś</div></li>
                            <li><span class="mark">PN</span><div class="grow"><b>Zwrot towaru</b><span class="sub">Piotr Nowak</span></div><div class="end nowrap">jutro</div></li>
                        </ul>
                    </div>
                </section>
            </div>
            <div class="row cols-3">
                <section class="panel">
                    <div class="panel-head"><h2>Plakietki</h2></div>
                    <div class="panel-body"><span class="badge">bez tonu</span> ${tones.map(x => `<span class="badge ${x}">${x}</span>`).join(' ')}</div>
                </section>
                <section class="panel">
                    <div class="panel-head"><h2>Zdarzenia</h2></div>
                    <ol class="timeline">
                        <li class="success"><time>8:10</time><div><b>Start zlecenia</b><span class="sub">ZP/26/0412</span></div></li>
                        <li class="danger"><time>9:45</time><div><b>Postój okleiniarki</b><span class="sub">wymiana rolki</span></div></li>
                    </ol>
                </section>
                <section class="panel">
                    <div class="panel-head"><h2>Kontrola danych</h2></div>
                    <div class="panel-body"><ul class="checks"><li class="ok">NIP jest poprawny</li><li class="warning">Brak adresu e-mail</li><li class="error">Brak terminu płatności</li></ul></div>
                </section>
            </div>
            <div class="row cols-4">
                <section class="panel"><h3 class="sub-title">Ładowanie</h3><div class="with-action"><span class="spinner"></span><span class="spinner small"></span></div></section>
                <section class="panel"><h3 class="sub-title">Przełącznik</h3><div><div class="segmented"><button type="button" class="active">Rok</button><button type="button">Kwartał</button></div></div></section>
                <section class="panel"><h3 class="sub-title">Przyciski</h3><div class="with-action"><button type="button" class="button main" id="dialog">Okno</button><button type="button" class="button">Zwykły</button><button type="button" class="icon-button" aria-label="Zamknij">×</button></div></section>
                <section class="panel"><h3 class="sub-title">Odsyłacz</h3><div><button type="button" class="link">Pokaż wszystkie</button></div></section>
            </div>
            <div class="row wide-right">
                <section class="panel"><div class="panel-head"><h2>Pusta lista</h2></div><div class="empty">Brak pozycji.</div></section>
                <section class="panel"><div class="banner">Ostrzeżenie bez tonu</div><br><div class="banner info">Informacja</div><br><div class="banner success">Powodzenie</div><br><div class="banner danger">Błąd</div></section>
            </div>
        </div>`;
    root.querySelector('#dialog').addEventListener('click', () => showDialog({
        title: 'Powód korekty', submit: 'Zapisz', body: '<div class="field"><label for="reason">Powód</label><textarea class="input" id="reason" rows="3"></textarea></div>'
    }));
}

function renderCard(root) {
    root.innerHTML = `
        <div class="stack">
            <header class="head">
                <div class="with-action"><span class="mark big">MK</span><div><h1>Meble Kowalczyk sp. z o.o.</h1><span class="sub">MEB-KOW · Kraków</span></div></div>
                <div><span class="badge success">Aktywny</span></div>
            </header>
            <div class="split">
                <section class="panel">
                    <div class="panel-head"><h2>Dane</h2></div>
                    <div class="panel-body">
                        <div class="form-grid">
                            <div class="field"><label for="code">Kod</label><input class="input" id="code" value="MEB-KOW"></div>
                            <div class="field span-3"><label for="name">Nazwa</label><input class="input" id="name" value="Meble Kowalczyk sp. z o.o."></div>
                            <div class="field span-2 invalid"><label for="nip">NIP</label><input class="input" id="nip" value="677-214-58-9"><span class="field-hint">10 cyfr</span><span class="field-error">NIP ma 9 cyfr.</span></div>
                            <div class="field span-2"><label for="group">Grupa</label><select class="input" id="group"><option>Hurt</option></select><span class="field-hint">Decyduje o cenniku</span></div>
                            <div class="field"><label for="keeper">Opiekun</label><div class="input-group"><input class="input" id="keeper" value="Anna Wiśniewska" readonly><button type="button" aria-label="Wyczyść">×</button><button type="button" aria-label="Wybierz">…</button></div></div>
                            <div class="field"><label for="discount">Rabat</label><div class="input-group"><input class="input" id="discount" value="5"><span>%</span></div></div>
                            <div class="field"><label for="year">Rok</label><div class="stepper" role="group" aria-label="Rok"><button type="button" aria-label="Poprzedni rok"></button><select class="input" id="year"><option>2026</option></select><button type="button" aria-label="Następny rok" disabled></button></div></div>
                            <div class="field"><label for="closed">Zablokowane</label><input class="input" id="closed" value="tylko odczyt" disabled></div>
                        </div>
                        <h2 class="form-section">Uwagi</h2>
                        <div class="field span-all"><label for="notes">Treść</label><textarea class="input" id="notes" rows="3"></textarea></div>
                    </div>
                </section>
                <section class="panel">
                    <div class="panel-head"><h2>Rozliczenia</h2></div>
                    <div class="panel-body"><dl class="pairs"><dt>Saldo</dt><dd class="num">12 480,50 zł</dd><dt>Termin</dt><dd>30 dni</dd></dl></div>
                    <div class="panel-foot"><span class="meta">stan na dziś</span><button type="button" class="link">Dokumenty</button></div>
                </section>
            </div>
        </div>`;
}
