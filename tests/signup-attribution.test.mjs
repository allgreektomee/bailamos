import test from "node:test";
import assert from "node:assert/strict";
import { signupAttribution } from "../lib/analytics.js";

test("only known campaign values enter event attribution", () => {
  assert.deepEqual(signupAttribution("?utm_source=instagram&utm_medium=organic-social&utm_campaign=beginner-4&utm_content=private-ignored"), {
    traffic_source: "instagram", traffic_medium: "organic_social", traffic_campaign: "beginner_4",
  });
  assert.deepEqual(signupAttribution("?utm_source=unknown&utm_medium=referral"), {});
  assert.deepEqual(signupAttribution("?utm_source=youtube&utm_campaign=01012345678&utm_medium=other"), { traffic_source: "youtube" });
});
