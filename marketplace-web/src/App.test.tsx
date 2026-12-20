import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/extend-expect";
import { App } from "./App";

test("renders the marketplace home page", () => {
	render(<App />);

	expect(screen.getByRole("textbox", { name: /tìm kiếm sản phẩm/i })).toBeInTheDocument();
});
