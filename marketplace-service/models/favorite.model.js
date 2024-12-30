const { SCHEMA_OPTION, ignoreModel } = require("../utils/constaints");

const mongoose = require("mongoose");
const { select } = require("./select");
const { Schema } = mongoose;

const favoriteSchema = new Schema(
     {
          post: { type: Schema.Types.ObjectId, ref: "POST" },
          user: { type: Schema.Types.ObjectId, ref: "USER" },
          is_favorite: { type: Boolean, default: false },
          is_delete: { type: Boolean, default: false },
     },
     SCHEMA_OPTION
);

favoriteSchema.static({
     getPostFavoritesByUser: function (user) {
          return this.aggregate([
               {
                    $match: {
                         is_favorite: true,
                         user: user
                    }
               }, {
                    $lookup: {
                         from: 'POST', // Name of the Post collection in MongoDB
                         localField: 'post',
                         foreignField: '_id',
                         as: "populated_post"
                    }
               },
               {
                    $unwind: {
                         path: '$populated_post',
                         preserveNullAndEmptyArrays: true
                    }
               },
               {
                    $lookup: {
                         from: 'ATTACHMENT', // Name of the Image collection in MongoDB
                         localField: 'populated_post.images',
                         foreignField: '_id',
                         as: 'populated_post.images'
                    }
               },
               {
                    $addFields: {
                         'populated_post.images': {
                              $cond: [
                                   { $gt: [{ $size: '$populated_post.images' }, 0] },
                                   { $slice: ['$populated_post.images', 1] },
                                   []
                              ]
                         }
                    }
               },
               {
                    $addFields: {
                         'populated_post.favorite': true
                    }
               },
               {
                    $lookup: {
                         from: 'USER', // Name of the Image collection in MongoDB
                         localField: 'populated_post.createdBy',
                         foreignField: '_id',
                         pipeline: [{ $project: select.user.public }],
                         as: 'populated_post.createdBy'
                    }
               },
               {
                    $unwind: "$populated_post.createdBy"
               },
               {
                    $replaceRoot: {
                         newRoot: {
                              $cond: [
                                   { $ne: ['$populated_post', null] },
                                   '$populated_post',
                                   {
                                        _id: 'ROOT',
                                        title: 'No Post Found',
                                        content: 'No Post Found'
                                   }
                              ]
                         }
                    }
               },
               { $project: select.post.getProject }
          ])
     }
});

favoriteSchema.method({

});

const FAVORITE = mongoose.model("FAVORITE", favoriteSchema, "FAVORITE");

module.exports = FAVORITE;
