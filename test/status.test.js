import { describe, it, expect } from "vitest";
import { statusLine } from "../mods/nanj/status.js";
import { COMMIT } from "../mods/nanj/version.js";

describe("statusLine", () => {
  it("実況中と停止中に ID を付ける", () => {
    expect(statusLine(null, false, "f3cbbdc")).toBe("実況中 · f3cbbdc");
    expect(statusLine(null, true, "f3cbbdc")).toBe("停止中 · f3cbbdc");
  });
  it("エラーのときもエラー文のあとに ID を付ける", () => {
    expect(statusLine("claude が失敗", false, "f3cbbdc+dirty")).toBe("claude が失敗 · f3cbbdc+dirty");
  });
  it("リポジトリの version.js は dev", () => {
    expect(COMMIT).toBe("dev");
  });
});
