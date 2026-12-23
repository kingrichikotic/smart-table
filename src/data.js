const BASE_URL = 'https://webinars.webdev.education-services.ru/sp7-api';

/** Создаёт API таблицы с кешем справочников и последнего результата. */
export function initData(baseUrl = BASE_URL) {
    let indexesPromise;
    let lastQuery;
    let lastResult;

    /** Запрашивает JSON и проверяет HTTP-статус ответа. */
    const request = async (path) => {
        const response = await fetch(`${baseUrl}${path}`);
        if (!response.ok) throw new Error(`Ошибка загрузки данных: ${response.status}`);
        return response.json();
    };

    /** Загружает справочники параллельно; не сохраняет неудачную попытку. */
    const getIndexes = async () => {
        if (!indexesPromise) {
            indexesPromise = Promise.all([request('/sellers'), request('/customers')])
                .then(([sellers, customers]) => ({sellers, customers}))
                .catch(error => {
                    indexesPromise = undefined;
                    throw error;
                });
        }
        return indexesPromise;
    };

    /** Получает страницу записей; isUpdated позволяет обойти кеш. */
    const getRecords = async (query = {}, isUpdated = false) => {
        const nextQuery = new URLSearchParams(query).toString();
        if (lastQuery === nextQuery && !isUpdated) return lastResult;

        const {sellers, customers} = await getIndexes();
        const records = await request(`/records?${nextQuery}`);
        const result = {
            total: records.total,
            items: records.items.map(item => ({
                id: item.receipt_id,
                date: item.date,
                seller: sellers[item.seller_id],
                customer: customers[item.customer_id],
                total: item.total_amount
            }))
        };
        lastQuery = nextQuery;
        lastResult = result;
        return result;
    };

    return {getIndexes, getRecords};
}
