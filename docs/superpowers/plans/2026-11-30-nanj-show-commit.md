# nanj の画面にコミット ID を出す 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 状態の行に、読み込まれたコードのコミット ID を出す。

**Architecture:** `install.sh` がコピー先の `version.js` に ID を書き込み、`main.js` がそれを import する。状態の文字列は `status.js` の純粋な関数で組み立てる。

**Tech Stack:** JavaScript (ESM)、vitest、POSIX sh

**Spec:** `docs/superpowers/specs/2026-11-30-nanj-show-commit-design.md`

## Global Constraints

- `mods/nanj/` の `main.js` 以外のファイルは `herdr`、`gpui-kit`、`gpui-base` を import しない。
- リポジトリの `mods/nanj/version.js` は常に `export const COMMIT = "dev";` のまま。
- mod を変えたら `pnpm run install:mod` と `pnpm run check` をこの順に実行する。
- コミットメッセージは日本語。

## Review Focus

- エラーが出ているとき: エラー文のあとにも ID を出す（どのコードのエラーかが分かるように）。`statusLine` のテストで押さえる。
- git の情報が取れないとき（`.git` がない、git がない）: `install.sh` は失敗せず、`dev` のまま。Task 2 の手動確認で押さえる。
- コミットしていない変更があるとき: `+dirty` が付く。Task 2 の手動確認で押さえる。

---

### Task 1: 状態の文字列と version.js

**Files:**
- Create: `mods/nanj/version.js`、`mods/nanj/status.js`、`test/status.test.js`
- Modify: `mods/nanj/main.js:351-352`、`mods/nanj/main.js:365-366`

**Interfaces:**
- Produces: `version.js` の `export const COMMIT: string`。`status.js` の `statusLine(error: string | null, paused: boolean, commit: string): string`。

- [ ] **Step 1: 失敗するテストを書く**

```js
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
```

- [ ] **Step 2: 失敗を確かめる** — `pnpm test -- status` → モジュールがなくて FAIL
- [ ] **Step 3: 実装する** — `version.js` と `statusLine` を作る。`main.js` は `COMMIT` と `statusLine` を import し、2 か所の `error ?? (paused ? "停止中" : "実況中")` を `statusLine(error, paused, COMMIT)` に替える。
- [ ] **Step 4: 通ることを確かめる** — `pnpm test` → すべて PASS
- [ ] **Step 5: コミット** — `feat: 状態の行にコミット ID を出す`

### Task 2: install.sh で ID を書き込む

**Files:**
- Modify: `scripts/install.sh`

- [ ] **Step 1: 実装する** — rsync のあとで、`git -C "$here" rev-parse --short HEAD` が成功したときだけ、`git -C "$here" status --porcelain -- mods/nanj` が空でなければ `+dirty` を付けて、`"$dest/version.js"` を `export const COMMIT = "<ID>";` で上書きする。失敗したときは何もしない。`echo` に ID も出す（`installed: <dest> (<ID>)`）。
- [ ] **Step 2: 確かめる** — `pnpm run install:mod` のあと `cat ~/.config/herdr-app/mods/nanj/version.js` が `HEAD` の短い ID になる。`mods/nanj/` に一時的な変更を入れて実行すると `+dirty` が付き、戻すと消える。`git -C mods/nanj diff --stat` で、リポジトリの `version.js` が `dev` のままであること。
- [ ] **Step 3: check** — `pnpm run check` → `check passed`
- [ ] **Step 4: コミット** — `feat: install:mod でコミット ID を version.js に書き込む`
