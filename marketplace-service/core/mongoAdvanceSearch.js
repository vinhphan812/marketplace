const { SchemaTypes } = require("mongoose");

function type2Mongo(type) {
	switch (type) {
		case "=":
			return "$eq";
		case ">":
			return "$gt";
		case "<":
			return "$lt";
		case ">=":
			return "$gte";
		case "<=":
			return "$lte";
	}
}

/**
 * Filter Tabulator to Query use to $match
 * @param {Array} filters is a filters array in format of Tabulator
 * @param {Object} mapping object contain fields type or mapping to field model
 * @return {Object} $match query Object
 */
function filter2Query(filters, mapping = {}) {
	if (!filters.length) return {};

	const results = {};

	const fields = [...new Set(filters.map(e => e.field))];
	for (const field of fields) {
		let values = filters.filter(e => e.field == field);

		if (field == "_id") {
			values = values.filter(e => {
				if (e.value instanceof Array) {
					return e.value.every(e => e.length == 24);
				}
				return e.value.length == 24;
			});

			if (values.length == 0) {
				console.log("CTN");
				continue;
			}

			if (values.length > 1) {
				results.push({ [field]: values2MongoQuery(values) });
				continue;
			}
		}

		if (mapping[field]) {
			if (mapping[field] instanceof Object) {
				const $or = mapping[field].mapping.map(e => {
					return {
						[e]: values2MongoQuery(
							values,
							mapping[field].type
						)
					};
				});
				results.$or = $or;
			}
			// else if()
		} else {
			const value = values2MongoQuery(values);
			if (Object.keys(value).length) results[field] = value;
		}
	}
	return results;
}

function values2MongoQuery(values, valueType = "string") {
	let rValue = {};
	if (values instanceof Array) {
		let pValue = values.length > 1 ? [] : null;
		for (const data of values) {
			const type = type2Mongo(data.type);
			let value = data.value;

			if (value instanceof Array) {
				return value;
			}

			if (/ALL/i.test(value)) continue;

			if (!isNaN(+value)) value = +value;

			if (valueType == "date") {
				value = new Date(value);
			}

			if (/true|false/i.test(value)) {
				value = JSON.parse(value.toLowerCase());
			}

			if (valueType instanceof SchemaTypes.ObjectId) {
				value = SchemaTypes.ObjectId(value);
			}

			if (values.length > 1) {
				pValue.push(value);
			} else {
				rValue[type] = value;
			}
		}
		if (pValue) {
			rValue = pValue;
		}
	}
	return rValue;
}

function regexMaker(field) {
	if (typeof field == "object" && field.$regex) {
		field.$regex = new RegExp(field.$regex, "i");
	}
	return field;
}

function filterMaker(filter) {
	return Object.keys(filter).reduce((result, key) => {
		if (key === "$or" || key === "$and") {
			result[key] = filter[key].map((element, index) => {
				return Object.keys(element).reduce((subResult, subKey) => {
					subResult[subKey] = regexMaker(filter[key][index][subKey]);
					return subResult;
				}, {});
			});
		} else {
			result[key] = regexMaker(filter[key]);
		}
		return result;
	}, {});
}

function getPopulate(populateGrant, populateSelect) {
	populateGrant = typeof populateGrant == "string" ? populateGrant.split(",") : populateGrant;
	return populateGrant.map(e => {
		const [path, ...keys] = e.split(".");

		return {
			path,
			select: populateSelect,
			...(keys ? { populate: keys.join(".") } : {})
		};
	});
}

module.exports = {
	filter2Query, filterMaker, getPopulate
};
