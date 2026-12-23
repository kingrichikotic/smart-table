import {cloneTemplate} from "../lib/utils.js";

/**
 * Инициализирует таблицу и вызывает коллбэк при любых изменениях и нажатиях на кнопки
 *
 * @param {Object} settings
 * @param {(action: HTMLElement | undefined) => void} onAction
 * @returns {{container: Node, elements: *, render: render}}
 */
export function initTable(settings, onAction) {
    const {tableTemplate, rowTemplate, before, after} = settings;
    const root = cloneTemplate(tableTemplate);

    [...before].reverse().forEach(name => {
        root[name] = cloneTemplate(name);
        root.container.prepend(root[name].container);
    });
    after.forEach(name => {
        root[name] = cloneTemplate(name);
        root.container.append(root[name].container);
    });

    root.container.addEventListener('change', event => onAction(event.target));
    root.container.addEventListener('reset', () => {
        // Событие reset возникает до того, как браузер сбросит значения полей.
        setTimeout(() => onAction());
    });
    root.container.addEventListener('submit', event => {
        event.preventDefault();
        onAction(event.submitter);
    });

    const render = (data) => {
        const nextRows = data.map(item => {
            const row = cloneTemplate(rowTemplate);
            Object.keys(item).forEach(key => {
                const element = row.elements[key];
                if (!element) return;

                if (element.matches('input, select, textarea')) {
                    element.value = item[key];
                } else {
                    element.textContent = item[key];
                }
            });
            return row.container;
        });
        root.elements.rows.replaceChildren(...nextRows);
    }

    return {...root, render};
}
