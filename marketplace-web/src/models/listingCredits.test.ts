import { calculateListingCredits } from "./listingCredits";
import { FetchAPI, Method } from "src/service/fetchAPI";
import { ListingCreditService } from "src/service/listingCredits";

jest.mock("src/service/fetchAPI", () => ({
    FetchAPI: jest.fn(),
    Method: { GET: "GET", POST: "POST", PUT: "PUT" },
}));

test("requests wallet from the user credits endpoint", async () => {
    await ListingCreditService.wallet();

    expect(FetchAPI).toHaveBeenCalledWith(Method.GET, "/credits/wallet");
});

test("charges one credit per day and two additional credits per TOP day", () => {
 expect(calculateListingCredits(7, 3, 1)).toBe(13);
});

test("does not charge extra for day or night window", () => {
 expect(calculateListingCredits(2, 0, 1)).toBe(2);
});
