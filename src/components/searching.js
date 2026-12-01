import {rules, createComparison} from "../lib/compare.js";


export function initSearching(searchField) {
    const compare = createComparison(['skipEmptyTargetValues'], [
        rules.searchMultipleFields(searchField, ['date', 'customer', 'seller'], false)
    ]);

    return (data, state, action) => {
        const query = {[searchField]: state[searchField]};
        return data.filter(row => compare(row, query));
    }
}
