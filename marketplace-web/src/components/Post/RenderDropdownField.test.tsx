import { getDropdownReferences } from "./RenderDropdownField";

test("normalizes the persisted keyed vehicle references to dropdown options", () => {
    expect(getDropdownReferences({
        brand: {
            Acura: ["CL", "ILX"],
            BMW: ["X1", "X3"],
        },
    })).toEqual([
        { name: "Acura", option: ["CL", "ILX"] },
        { name: "BMW", option: ["X1", "X3"] },
    ]);
});

test("keeps the editor reference array representation", () => {
    expect(getDropdownReferences([{ name: "Maker", option: ["Model"] }])).toEqual([
        { name: "Maker", option: ["Model"] },
    ]);
});


test("reads the persisted keyed brand/model reference shape from the project fixture", () => {
    const fs = require("fs");
    const path = require("path");
    const fixture = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../../../marketplace-service/databases/MARKETPLACE.CATEGORY.json"), "utf8"));
    const modelField = fixture.flatMap((category: any) => category.advancedSchemaInfo || [])
        .flatMap((schema: any) => schema.fields || [])
        .find((field: any) => field.fieldName === "model" && field.option?.isReference);

    expect(modelField.option.reference).not.toBeInstanceOf(Array);
    expect(getDropdownReferences(modelField.option.reference).length).toBeGreaterThan(0);
});
