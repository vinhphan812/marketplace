import { getUploadHeaders, headers, setAuthorizationToken } from "./fetchAPI";

describe("upload request authentication", () => {
    afterEach(() => setAuthorizationToken(""));

    it("retains JSON Content-Type for JSON API requests", () => {
        expect(headers["Content-Type"]).toBe("application/json");
    });

    it("keeps the shared JSON header out of multipart upload headers", () => {
        setAuthorizationToken("test-token");

        expect(getUploadHeaders()).toEqual({
            Accept: "application/json",
            Authorization: "Bearer test-token",
        });
        expect(Object.keys(getUploadHeaders())).not.toContain("Content-Type");
    });
});
