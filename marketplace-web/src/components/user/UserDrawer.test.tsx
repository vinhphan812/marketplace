import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { UserDrawer } from "./UserDrawer";

describe("UserDrawer", () => {
    it("opens from an accessible button", () => {
        render(<MemoryRouter><UserDrawer /></MemoryRouter>);

        const trigger = screen.getByRole("button", { name: /open navigation menu/i });
        fireEvent.click(trigger);

        expect(screen.getAllByRole("presentation")).toHaveLength(2);
    });
});
