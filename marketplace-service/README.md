# Marketplace Service

[![wakatime](https://wakatime.com/badge/user/4e4263e1-46f1-41ba-b0d3-57c868e4cca9/project/7eaa1c7a-963f-45d1-af0a-1856b9c38081.svg)]()

## Acknowledgements

- [ExpressJS](https://expressjs.com/) (Server Framework).
- [MongoDB](https://mongodb.com/) (Database).

## Installation

Install [Nodejs](https://nodejs.org/).

Step 1: Clone respository from Github:

```bash
    git clone https://github.com/trdnghiaa/MarketPlaceWeb.git
```

Step 2: Go to project directory and install dependencies (the dependencies is install define in `package.json`):

```bash
    npm install
```

Step 3: Start up respository:

Development:

```bash
    npm run dev
```

Production:

```bash
    npm run start
```

## Documentation

### Router Model Core

- `Router Model Core` is a utility with functional quickly creates Restful APIs.
- `Router Model Core` is in `core` directory.

## API Reference `Router Model Core`

### How to use

`category.model.js`

``` Javascript
const mongoose = require("mongoose");
const { Schema } = mongoose;

const categorySchema = new Schema(
	{
		name: {
			type: String,
			default: "",
			required: true,
			validateFn: async ({ value, model, body }) => {
				const existed = await model.findOne({ name: value });

				if (existed && body._id != existed._id) {
					throw new Error("CATEGORY_NAME_EXISTED");
				}

				return !!value;
			},
			hasUpdate: true
		},
		parent: {
			type: String,
			ref: "CATEGORY",
			default: "ROOT",
			required: true,
			validateFn: async ({ value, model }) => {
				if (value == "ROOT") return true;
				else if (value.length == 24) {
					const data = await model.findOne({ _id: value });
					return !!data;
				}

				return false;
			},
			description: "ID of parent, default root",
			hasUpdate: true
		},
		icon: {
			type: String,
			default: "",
			required: true,
			description: "If create upload File.",
			hasUpdate: true
		},
		is_delete: { type: Boolean, default: false }
	}
);

const CATEGORY = mongoose.model("CATEGORY", categorySchema, "CATEGORY");

module.exports = CATEGORY;
```

```Javascript
const { Router } = require("express");

const { CATEGORY } = require("../../models");
const { createRoute } = require("../../core/index");

const router = Router();

createRoute(CATEGORY, {
	router,              // Current router base
	path: "/categories", // Path for Router Model Core mapped
	route: {
		list: true,      // enable route list `/`
		delete: true,    // enable route delete `/{id}`
		update: true,    // enable route update `/{id}`
		get: true,       // enable route list `/{id}`
		create: {        // enable and custom middlewares for route `/`
			middlewares: [
				upload("categories").single("icon"),
				async (req, res, next) => {
					if (req.file)
						req.body.icon =
							"/" + req.file.path.split("\\").join("/");
					next();
				}
			]
		}
	},
	softDeleteField: "is_delete", // delete soft field declare 
	sortOptions: { }, // sortOption is sort for list include field and value -1 (desc) or 1 (asc). Examnple: { name: 1 }
	projection: { is_delete: 0, created_at: 0, updated_at: 0 }, // projection display fields for get list, get by id
	pagination: false, // enabled or disabled paginantion
});

module.exports = router;
```

#### Get all items

```http
  GET {base}/
```

| Parameter | Type            | Description                              |
|:----------|:----------------|:-----------------------------------------|
| `page`    | `number`        | Page number of list, default: 0          |
| `size`    | `number`        | Size is a data size of page, default: 10 |
| `filters` | `Array<Filter>` | this is array of `Filter` Object         |


- Filter

| Parameter | Type     | Description                               |
|:----------|:---------|:------------------------------------------|
| `field`   | `string` | fields name                               |
| `type`    | `string` | this have `<=`, `>=`, `=`, `!=`, `<`, `>` |



#### Get item

```http
  GET {base}/${id}
```

| Parameter | Type     | Description                                          |
| :-------- | :------- |:-----------------------------------------------------|
| `id`      | `string` | **Required**. Id of item to fetch, id length is a 24 |

#### Create item

```http
  POST {base}/
```

| Parameter | Type     | Description                                          |
| :-------- | :------- |:-----------------------------------------------------|
| `id`      | `string` | **Required**. Id of item to fetch, id length is a 24 |

- This body will be checked `Nullable` and `validateFn` of fields declared in Model.

#### Update item

```http
  PUT {base}/${id}
```

| Parameter | Type     | Description                                          |
| :-------- | :------- |:-----------------------------------------------------|
| `id`      | `string` | **Required**. Id of item to fetch, id length is a 24 |

- This body will be checked `Nullable` and `validateFn` of fields declared in Model.

#### Delete Item

```http
  DELETE {base}/${id}
```
| Parameter | Type     | Description                                          |
| :-------- | :------- |:-----------------------------------------------------|
| `id`      | `string` | **Required**. Id of item to fetch, id length is a 24 |

- Delete Soft with fields addition in Options ``createRoute`` `deleteSoftField` value is a fields name control soft 
