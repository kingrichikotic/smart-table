/** Создаёт фильтры, работающие с параметрами запроса. */
export function initFiltering(elements) {
    /** Заполняет списки значениями справочников, сохраняя пустую опцию. */
    const updateIndexes = (fields, indexes) => {
        Object.entries(indexes).forEach(([elementName, index]) => {
            const select = fields[elementName];
            const selectedValue = select.value;
            const emptyOption = select.querySelector('option[value=""]').cloneNode(true);
            const options = Object.values(index).map(name => {
                const option = document.createElement('option');
                option.value = name;
                option.textContent = name;
                return option;
            });
            select.replaceChildren(emptyOption, ...options);
            select.value = selectedValue;
        });
    };

    /** Очищает выбранное поле и добавляет только непустые фильтры. */
    const applyFiltering = (query, state, action) => {
        if (action?.name === 'clear') {
            const input = action.parentElement.querySelector('input');
            input.value = '';
            state[input.name] = '';
        }
        const filter = {};
        Object.values(elements).forEach(element => {
            if (element.matches('input, select') && element.value.trim() !== '') {
                filter[`filter[${element.name}]`] = element.value;
            }
        });
        return {...query, ...filter};
    };

    return {updateIndexes, applyFiltering};
}
