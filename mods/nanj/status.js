// 画面の上の状態の行。

/**
 * 状態の行の文字列。どのコードで動いているかが分かるように、コミット ID を付ける。
 * @param {string | null} error
 * @param {boolean} paused
 * @param {string} commit
 * @returns {string}
 */
export function statusLine(error, paused, commit) {
  return `${error ?? (paused ? "停止中" : "実況中")} · ${commit}`;
}
