export const Object2Filter = (obj: Record<string, unknown>): Record<string, unknown> => {
    const filter: Array<Record<string, unknown>> = [];

    for (const key of Object.keys(obj)) {
        filter.push({ field: key, type: "=", value: obj[key] });
    }

    return arrFilter2Obj(filter);
}

function arrFilter2Obj(filters: Array<Record<string, unknown>>): Record<string, unknown> {
    const obj: Record<string, unknown> = {};

    for (const index in filters) {
        for (const key in filters[index]) {
            obj[`filters[${index}][${key}]`] = filters[index][key];
        }
    }
    return obj;
}