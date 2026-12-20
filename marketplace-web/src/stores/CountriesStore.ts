import { makeObservable, observable } from "mobx";

type AddressRecord = Record<string, unknown>;
type City = AddressRecord & { id: string; districts: Record<string, never> };
type Ward = AddressRecord & { id: string };

type AddressData = { dong: AddressRecord[] };

export class CountriesStore {
    @observable countries: Record<string, City>;
    @observable communes: Record<string, Ward>;
    @observable isLoaded: boolean;
    @observable loadError: boolean;
    loadPromise: Promise<void>;

    constructor() {
        this.countries = {};
        this.communes = {};
        this.isLoaded = false;
        this.loadError = false;
        makeObservable(this);
        this.loadPromise = this.getCountries();
    }

    async getCountries() {
        const [provinceResponse, communeResponse] = await Promise.all([
            fetch("/data/tinh.json"),
            fetch("/data/xa.json"),
        ]);
        const [provinces, communes]: [AddressData, AddressData] = await Promise.all([
            provinceResponse.json(),
            communeResponse.json(),
        ]);
        if (!provinceResponse.ok || !communeResponse.ok) {
            this.isLoaded = true;
            this.loadError = true;
            return;
        }
        const province = provinces.dong;
        const commune = communes.dong;
        const city: Record<string, City> = {};
        for (const item of province) {
            const name = String(item.ten_day_du);
            city[name] = { ...item, id: String(item.ma_tinh), districts: {} };
        }
        const ward: Record<string, Ward> = {};
        for (const item of commune) {
            const provinceRecord = province.find((entry) => entry.ma_tinh === item.ma_tinh);
            const provinceName = provinceRecord ? String(provinceRecord.ten_day_du) : "";
            const key = `${provinceName}|${String(item.ten)}`;
            ward[key] = {
                province: provinceName,
                ...item,
                id: String(item.ma_xa),
            };
        }
        this.countries = city;
        this.communes = ward;
        this.isLoaded = true;
    }
}
