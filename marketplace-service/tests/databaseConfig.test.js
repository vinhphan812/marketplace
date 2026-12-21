const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const composePath = path.join(__dirname, "../../compose.yaml");
const compose = fs.readFileSync(composePath, "utf8");

test("Compose configures the API to connect to the Mongo service and database", () => {
  assert.match(compose, /db_url:\s*mongodb:\/\/mongo:27017\/marketplace/);
  assert.match(compose, /depends_on:[\s\S]*?mongo:[\s\S]*?condition:\s*service_healthy/);
  assert.match(compose, /mongo:[\s\S]*?healthcheck:/);
});
