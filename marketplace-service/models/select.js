
module.exports = {

     select: {
          default: { time_stamp: { created_at: 0, updated_at: 0 }, is_delete: { is_delete: 0 } },
          user: {
               public: {
                    is_delete: 0,
                    address: 0,
                    email: 0,
                    password: 0,
                    phone: 0,
                    role: 0,
                    dob: 0,
                    username: 0
               }
          },
          post: {
               get: {
                    title: 1,
                    createdBy: 1,
                    price: 1,
                    approvedDate: 1,
                    address: 1,
                    category: 1,
                    images: { $slice: 1 },
                    status: 1,
               },
               getProject: {
                    title: 1,
                    createdBy: 1,
                    price: 1,
                    approvedDate: 1,
                    address: 1,
                    category: 1,
                    images: 1,
                    status: 1,
               },
               suggestion: {
                    title: 1,
                    category: 1,
                    created_at: 1
               }
          },
          category: {
               list: { advancedSchemaInfo: 0, basicInfo: 0, imageInfo: 0, },
               suggestion: { "advancedSchemaInfo": 1, name: 1 }
          },
          attachment: {
               public: {
                    createdBy: 0,
               }
          }
     }
};
