
const { APP_NAME } = process.env;

const policyList = [
     { title: "Vi phạm tiêu chuẩn hình ảnh", content: `Tin đăng vi phạm tiêu chuẩn hình ảnh của ${APP_NAME}` },
     { title: "Vi phạm tiêu chuẩn nội dung", content: `Vi phạm tiêu chuẩn nội dung của ${APP_NAME}` },
     { title: `Hình ảnh đã được sử dụng ở bài đăng khác`, content: `Hình ảnh đã được sử dụng ở bài đăng khác trên ${APP_NAME}` },
     { title: `Sản phẩm này đã được đăng trước đó`, content: `Sản phẩm này đã được đăng trước đó trên ${APP_NAME}` },
     { title: "Hình ảnh không thực tế", content: "Hình ảnh không thực tế" },
     { title: "Hình ảnh chứa thông tin riêng", content: "Hình ảnh chứa thông tin riêng" },
     { title: "Không phải hình ảnh sản phẩm", content: "Không phải hình ảnh sản phẩm" },
];

module.exports = {
     policyList
}