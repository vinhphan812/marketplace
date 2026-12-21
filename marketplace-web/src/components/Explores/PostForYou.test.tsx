import { render, screen } from "@testing-library/react";
import { PostForYou } from "./PostForYou";

const mockStore = { sHome: { posts: [], isLoading: false } };
jest.mock("src/stores", () => ({ useStore: () => mockStore }));
jest.mock("src/utils", () => ({ theme: { spacing: () => 16 }, TRANSLATE_TERMS: { POST_FOR_YOU: "Tin Đăng Gần Đây", LOAD_MORE: "Xem thêm", NO_POSTS: "Không có tin đăng nào" } }));

test("shows the empty state after a successful empty response", () => {
    render(<PostForYou />);
    expect(screen.getByText("Không có tin đăng nào")).toBeTruthy();
});
