const { POST, select, CATEGORY } = require("../models");
const { ignoreModel, DEFAULT_SHIPPING_FEE } = require("../utils/constaints");


function URLMaker(params) {
     const url = new URLSearchParams(params)
     return `/search?${url.toString()}`
}
function categorySuggestMaker(category, regex, params) {
     const suggestions = [];

     for (let { name, advancedSchemaInfo, id } of category) {
          for (const schema of advancedSchemaInfo) {
               for (const field of schema.fields) {
                    const { option } = field;

                    if (option.Enum) {
                         const matchingEnum = option.Enum.filter(e => regex.test(e));

                         for (const item of matchingEnum) {
                              console.log(id);
                              suggestions.push({
                                   title: `<b>${item}</b> trong mục <b style='color: red'>${name}</b>`,
                                   url: URLMaker({ [field.fieldName]: item, category: id, ...params })
                              });
                         }
                    }

                    if (option.isReference) {
                         const referenceField = schema.fields.find(e => e.fieldName === option.referenceName);

                         for (const referenceOption of option.reference) {
                              const matchingOption = referenceOption.option.filter(e => regex.test(e));

                              for (const item of matchingOption) {
                                   suggestions.push({
                                        title: `<i style='color: blue'>${referenceOption.name}</i> <b>${item}</b> trong mục <b style='color: red'>${name}</b>`,
                                        url: URLMaker({ [field.fieldName]: item, [referenceField.fieldName]: referenceOption.name, category: id, ...params })
                                   });
                              }
                         }
                    }
               }
          }
     }

     return suggestions;
}



module.exports = {
     getSuggestions: async (req, res, next) => {
          try {
               const { query, category } = req.body;

               let data = [];

               if (!query || query.length < 2) {
                    return res.json({ success: true, data });
               }

               $regex = new RegExp(query.trim(), "i");

               const filter = {
                    title: { $regex },
                    status: "APPROVED"
               };

               const params = {};

               if (category) {
                    if (typeof category == "string") {
                         filter.category = category;
                         params.category = category;
                    }
                    else { throw new Error("CATEGORY_INVALID"); }
               }

               const postData = await POST.find(filter, select.post.suggestion).limit(5).sort({ created_at: -1 });

               data.push(...postData.map(({ title, _id }) => ({ title, url: `/posts/${_id}` })))


               const categoryQuery = { $or: [{ name: $regex }, { "advancedSchemaInfo.fields.option.Enum": { $regex } }, { "advancedSchemaInfo.fields.option.reference.option": { $regex } }] };

               const categoryData = await CATEGORY.find({ ...(category ? { _id: category } : {}), ...categoryQuery }, select.category.suggestion);

               const categoryPusher = categorySuggestMaker(categoryData, $regex, params);

               data.push(...categoryPusher)

               res.json({ success: true, data });
          } catch (error) {
               res.json({ success: false, message: error.message });
          }
     },
     getSimilar: async (req, res, next) => {
          const { _id } = req.body;

          const post = await POST.findOne({ _id });

          const $or = Object.keys(post.advanceInfo).map(e => ({ [e]: post.advanceInfo[e] }));

          // $or.push({ category: post.category });

          const query = {
               category: post.category,
               status: "APPROVED",
               _id: { $ne: post._id },
               $or
          };

          const data = await POST.find(query, { images: { $slice: 1 } }).populate({ path: "images" }).limit(5);

          res.json({ success: true, data })
     },
};
