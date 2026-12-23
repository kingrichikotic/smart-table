import {sortMap} from "../lib/sort.js";

/** Переключает направление сортировки и добавляет его к запросу. */
export function initSorting(columns) {
    return (query, state, action) => {
        let field = null;
        let order = null;

        if (action && action.name === 'sort') {
            action.dataset.value = sortMap[action.dataset.value];
            field = action.dataset.field;
            order = action.dataset.value;

            columns.forEach(column => {
                if (column !== action) column.dataset.value = 'none';
            });
        } else {
            columns.forEach(column => {
                if (column.dataset.value !== 'none') {
                    field = column.dataset.field;
                    order = column.dataset.value;
                }
            });
        }

        const sort = field && order !== 'none' ? `${field}:${order}` : null;
        return sort ? {...query, sort} : query;
    }
}
