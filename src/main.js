import './fonts/ys-display/fonts.css';
import './style.css';

import {initData} from './data.js';
import {processFormData} from './lib/utils.js';
import {initTable} from './components/table.js';
import {initPagination} from './components/pagination.js';
import {initSorting} from './components/sorting.js';
import {initFiltering} from './components/filtering.js';
import {initSearching} from './components/searching.js';

const api = initData();
let renderVersion = 0;
let lastCriteria;
let isInitialized = false;
let requestedPage = 1;

/** Собирает текущее состояние формы таблицы. */
function collectState() {
    const state = processFormData(new FormData(sampleTable.container));
    return {
        ...state,
        rowsPerPage: Number(state.rowsPerPage),
        page: Number(state.page ?? 1)
    };
}

/** Запрашивает данные и отображает только результат последнего действия. */
async function render(action) {
    const version = ++renderVersion;
    sampleTable.container.setAttribute('aria-busy', 'true');
    errorMessage.hidden = true;
    retryButton.hidden = true;
    loadingMessage.hidden = false;

    try {
        const state = collectState();
        let query = applySearching({}, state);
        query = applyFiltering(query, state, action);
        query = applySorting(query, state, action);
        const criteria = new URLSearchParams({...query, limit: state.rowsPerPage}).toString();
        if (criteria !== lastCriteria) {
            requestedPage = 1;
        } else if (action?.name === 'page') {
            // Выбрана конкретная страница, а не кнопка относительного перехода.
            requestedPage = state.page;
        }
        lastCriteria = criteria;
        state.page = requestedPage;
        query = applyPagination(query, state, action);
        requestedPage = query.page;

        // Состояние запроса меняется синхронно: новые действия не зависят
        // от того, успела ли отрисоваться предыдущая страница.
        await init();
        if (version !== renderVersion) return;

        let result = await api.getRecords(query);
        if (version !== renderVersion) return;
        // Набор записей мог уменьшиться между двумя запросами.
        const lastPage = Math.max(1, Math.ceil(result.total / query.limit));
        if (query.page > lastPage) {
            query = {...query, page: lastPage};
            result = await api.getRecords(query);
            if (version !== renderVersion) return;
        }
        requestedPage = query.page;
        updatePagination(result.total, query);
        sampleTable.render(result.items);
    } catch (error) {
        if (version !== renderVersion) return;
        errorMessage.textContent = `${error.message}. Попробуйте ещё раз.`;
        errorMessage.hidden = false;
        retryButton.hidden = false;
    } finally {
        if (version === renderVersion) {
            sampleTable.container.setAttribute('aria-busy', 'false');
            loadingMessage.hidden = true;
        }
    }
}

const sampleTable = initTable({
    tableTemplate: 'table',
    rowTemplate: 'row',
    before: ['search', 'header', 'filter'],
    after: ['pagination']
}, render);
const applySearching = initSearching('search');
const {applyFiltering, updateIndexes} = initFiltering(sampleTable.filter.elements);
const applySorting = initSorting([
    sampleTable.header.elements.sortByDate,
    sampleTable.header.elements.sortByTotal
]);
const {applyPagination, updatePagination} = initPagination(sampleTable.pagination.elements, (element, page, isCurrent) => {
    const input = element.querySelector('input');
    input.value = page;
    input.checked = isCurrent;
    element.querySelector('span').textContent = page;
    element.setAttribute('aria-label', `Goto page ${page}`);
    return element;
});

const appRoot = document.querySelector('#app');
const loadingMessage = document.createElement('p');
loadingMessage.textContent = 'Загрузка данных…';
loadingMessage.setAttribute('role', 'status');
const errorMessage = document.createElement('p');
errorMessage.setAttribute('role', 'alert');
errorMessage.hidden = true;
const retryButton = document.createElement('button');
retryButton.type = 'button';
retryButton.className = 'button';
retryButton.textContent = 'Повторить загрузку';
retryButton.addEventListener('click', () => render());
const errorContainer = document.createElement('div');
errorContainer.append(errorMessage, retryButton);
retryButton.hidden = true;
appRoot.append(loadingMessage, errorContainer, sampleTable.container);

/** Получает справочники и заполняет список продавцов. */
async function init() {
    if (isInitialized) return;
    const indexes = await api.getIndexes();
    updateIndexes(sampleTable.filter.elements, {searchBySeller: indexes.sellers});
    isInitialized = true;
}

render();
