import { USER_SETTINGS } from "src/utils/constraint";

test("exposes one wallet and voucher link in rendered user settings config", () => {
    expect(USER_SETTINGS.filter(({ link }) => link === "/credits")).toHaveLength(1);
    expect(USER_SETTINGS.filter(({ link }) => link === "/vouchers")).toHaveLength(1);
});