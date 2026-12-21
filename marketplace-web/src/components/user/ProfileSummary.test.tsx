import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { ProfileSummary } from "./ProfileSummary";
import { ListingCreditService } from "src/service/listingCredits";

jest.mock("src/service/listingCredits", () => ({ ListingCreditService: { wallet: jest.fn() } }));
const wallet = ListingCreditService.wallet as jest.Mock;

test("shows wallet balance and truthfully reports unavailable voucher total", async () => {
    wallet.mockResolvedValue([null, { credits: 23, history: [] }]);
    render(<ProfileSummary />);
    expect(await screen.findByText("23 credits")).toBeTruthy();
    expect(screen.getByText(/voucher total unavailable/i)).toBeTruthy();
});

test("shows an unavailable balance when wallet request fails", async () => {
    wallet.mockResolvedValue([new Error("offline"), undefined]);
    render(<ProfileSummary />);
    await waitFor(() => expect(screen.getByText(/balance unavailable/i)).toBeTruthy());
});
