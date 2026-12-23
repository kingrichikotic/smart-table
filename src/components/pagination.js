import {getPages} from "../lib/utils.js";

/** Создаёт управление серверной пагинацией и отображение её состояния. */
export const initPagination = ({pages, fromRow, toRow, totalRows}, createPage) => {
    const pageTemplate = pages.firstElementChild.cloneNode(true);
    const pageElements = new Map();
    pages.replaceChildren();

    let pageCount = 1;

    /** Формирует параметры страницы до получения ответа сервера. */
    const applyPagination = (query, state, action) => {
        const limit = state.rowsPerPage;
        const lastPage = Math.max(1, pageCount);
        let page = Math.max(1, state.page);
        if (action) switch (action.name) {
            case 'prev': page = Math.max(1, page - 1); break;
            case 'next': page = Math.min(lastPage, page + 1); break;
            case 'first': page = 1; break;
            case 'last': page = lastPage; break;
        }
        return {...query, limit, page};
    };

    /** Обновляет навигацию и счётчики только после получения данных. */
    const updatePagination = (total, {page, limit}) => {
        pageCount = Math.ceil(total / limit);
        const visiblePages = getPages(page, pageCount, 5);
        const restoreFocus = pages.contains(document.activeElement);
        // Сохраняем видимые кнопки: change при уходе из фильтра не должен
        // удалять элемент, по которому пользователь уже начал клик мышью.
        for (const [pageNumber, element] of pageElements) {
            if (!visiblePages.includes(pageNumber)) {
                element.remove();
                pageElements.delete(pageNumber);
            }
        }
        visiblePages.forEach((pageNumber, index) => {
            const element = createPage(
                pageElements.get(pageNumber) ?? pageTemplate.cloneNode(true),
                pageNumber,
                pageNumber === page
            );
            pageElements.set(pageNumber, element);
            if (pages.children[index] !== element) {
                pages.insertBefore(element, pages.children[index] ?? null);
            }
        });
        // Перерисовка не должна прерывать переходы между страницами стрелками.
        if (restoreFocus) pages.querySelector('input:checked')?.focus({preventScroll: true});

        const skip = (page - 1) * limit;
        fromRow.textContent = total ? skip + 1 : 0;
        toRow.textContent = Math.min(skip + limit, total);
        totalRows.textContent = total;
    };

    return {applyPagination, updatePagination};
}
