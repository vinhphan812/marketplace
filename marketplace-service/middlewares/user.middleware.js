const { USER } = require("../models");
const JWTStrategy = require("../modules/jwt");

module.exports = async (req, res, next) => {
     const { authorization } = req.headers;
     if (authorization) {

          const decoded = JWTStrategy.verify(req.headers.authorization);

          const user = await USER.get(decoded.userId);
          if (user) {
               USER.updateOne({ _id: user.id }, {
                    $set: {
                         last_access: new Date()
                    }
               }).exec();
               res.locals.user = user;
               res.locals.userId = decoded.userId;
          }
     }

     next();
}