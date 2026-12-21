import { userNavigation } from "./userNavigation";

test("exposes wallet and safe voucher status in user navigation", () => {
    expect(userNavigation).toEqual(expect.arrayContaining([
        expect.objectContaining({ label: "Credit wallet", href: "/credits" }),
        expect.objectContaining({ label: "Vouchers", href: "/vouchers" }),
    ]));
});
