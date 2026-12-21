import { getUploadHeaders, headers, setAuthorizationToken, resolveApiHost } from "./fetchAPI";

describe("API host resolution", () => {
    it("uses the browser hostname with the published API port by default", () => {
        expect(resolveApiHost("https:", "marketplace.example", "")).toBe("https://marketplace.example:30001");
    });

    it("preserves the configured API URL when explicitly provided", () => {
        expect(resolveApiHost("https:", "marketplace.example", "https://api.example:9443")).toBe("https://api.example:9443");
    });
});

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
