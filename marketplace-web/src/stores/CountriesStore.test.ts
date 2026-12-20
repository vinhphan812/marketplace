import { CountriesStore } from "./CountriesStore";

const administrativeUnits = {
    provinces: [
        { ma_tinh: "79", ten_day_du: "Thành phố Hồ Chí Minh" },
        { ma_tinh: "01", ten_day_du: "Thành phố Hà Nội" },
    ],
    communes: [
        { ma_xa: "00001", ten: "Phường Trung Tâm", ma_tinh: "79" },
        { ma_xa: "00002", ten: "Phường Trung Tâm", ma_tinh: "01" },
        { ma_xa: "00003", ten: "Phường Lặp Tên", ma_tinh: "01" },
    ],
};

beforeEach(() => {
    const createResponse = (dong: unknown[], ok = true) => ({
        ok,
        json: async () => ({ dong }),
    });
    (global as any).fetch = jest.fn((url: string) => {
        if (url.includes("tinh")) return Promise.resolve(createResponse(administrativeUnits.provinces));
        return Promise.resolve(createResponse(administrativeUnits.communes));
    });
});

test("loads the two-level post-reform province and commune catalogs", async () => {
    const store = new CountriesStore();
    await store.loadPromise;
    await store.getCountries();

    expect(global.fetch).toHaveBeenCalledWith("/data/tinh.json");
    expect(global.fetch).toHaveBeenCalledWith("/data/xa.json");
    const duplicateNames = Object.keys(store.communes).filter((key) => key.endsWith("|Phường Trung Tâm"));
    expect(duplicateNames).toHaveLength(2);
    expect(store.communes["Thành phố Hồ Chí Minh|Phường Trung Tâm"].id).toBe("00001");
    expect(store.communes["Thành phố Hà Nội|Phường Trung Tâm"].id).toBe("00002");
    expect(store.communes["Thành phố Hà Nội|Phường Lặp Tên"].id).toBe("00003");
    expect(Object.keys(store.countries)).toEqual(["Thành phố Hồ Chí Minh", "Thành phố Hà Nội"]);
    expect(Object.keys(store.communes)).toContain("Thành phố Hà Nội|Phường Trung Tâm");
    expect(store.communes["Thành phố Hà Nội|Phường Trung Tâm"].id).toBe("00002");
    expect(store.communes["Thành phố Hà Nội|Phường Trung Tâm"].province).toBe("Thành phố Hà Nội");
    expect(store.countries["Thành phố Hồ Chí Minh"].id).toBe("79");
});

test("uses an empty catalog when an administrative data request fails", async () => {
    (global as any).fetch = jest.fn(() => Promise.resolve({ ok: false, json: async () => ({ dong: [] }) }));
    const store = new CountriesStore();
    store.countries = { "Thành phố Hồ Chí Minh": { id: "79", districts: {} } } as any;
    store.communes = { "Thành phố Hồ Chí Minh|Phường Trung Tâm": { id: "1", province: "Thành phố Hồ Chí Minh" } } as any;
    await store.loadPromise;
    expect(Object.keys(store.countries)).toHaveLength(1);
    expect(Object.keys(store.communes)).toHaveLength(1);
    expect(store.isLoaded).toBe(true);
    expect(store.loadError).toBe(true);
});
