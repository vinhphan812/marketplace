import { USER_SETTINGS } from "src/utils/constraint";

test("does not duplicate wallet or voucher links in user settings", () => {
    expect(USER_SETTINGS.filter(({ link }) => link === "/credits")).toHaveLength(0);
    expect(USER_SETTINGS.filter(({ link }) => link === "/vouchers")).toHaveLength(0);
});