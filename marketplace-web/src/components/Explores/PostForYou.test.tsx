import React from "react";
import { render, screen } from "@testing-library/react";
import { PostForYou } from "./PostForYou";

jest.mock("src/utils", () => ({ theme: { spacing: () => 16 }, TRANSLATE_TERMS: { POST_FOR_YOU: "Dành cho bạn", LOAD_MORE: "Xem thêm", NO_POSTS: "Không có bài đăng nào" } }));
jest.mock("src/stores", () => ({ useStore: () => ({ sHome: { posts: [], isLoading: false } }) }));
jest.mock("src/components/Explores/PostCard", () => ({ PostCard: () => null, PostCardSkeleton: () => <div>Loading post</div> }));

test("shows the empty state after a successful empty home request", () => {
    render(<PostForYou />);
    expect(screen.getByText("Không có bài đăng nào")).toBeTruthy();
    expect(screen.queryByText("Loading post")).toBeNull();
});
