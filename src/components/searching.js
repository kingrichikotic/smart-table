/** Добавляет строку поиска к параметрам запроса. */
export function initSearching(searchField) {
    return (query, state) => state[searchField]
        ? {...query, search: state[searchField]}
        : query;
}
