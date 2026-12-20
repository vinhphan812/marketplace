import { calculateListingCredits } from "./listingCredits";

test("charges one credit per day and two additional credits per TOP day", () => {
 expect(calculateListingCredits(7, 3, 1)).toBe(13);
});

test("does not charge extra for day or night window", () => {
 expect(calculateListingCredits(2, 0, 1)).toBe(2);
});
