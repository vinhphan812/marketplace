const { policyList } = require("../../utils/policy")

module.exports = {
     policyData: async (req, res, next) => {
          res.json({ success: true, data: policyList })
     }
}