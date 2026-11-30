# nanj の画面にコミット ID を出す

## 目的

herdr-app を起動し直したあと、nanj が今のコードで動いているかを画面で確かめられるようにする。

## 作り方の候補

- コード自体に ID を埋め込む（採用）: `install:mod` がコピー先の `version.js` に ID を書き、`main.js` が import する。メモリに読み込まれたコードの ID が出るので、起動し直す前の古いコードが動いていれば古い ID が出る。
- 実行時にコピー先のファイルを読む: コピー先の中身が分かるだけで、動いているコードが古くても新しい ID が出る。目的に合わないので採らない。

## 設計

- `mods/nanj/version.js` は `export const COMMIT = "dev";` だけを持つ。リポジトリでは常に `dev` のままにする。
- `scripts/install.sh` は rsync のあとで、コピー先の `version.js` を `git rev-parse --short HEAD` の値で書き換える。コミットしていない変更があれば、末尾に `+dirty` を付ける。git の情報を取れないときは `dev` のままにする。
- `main.js` は `COMMIT` を import し、状態の行に「実況中 · f3cbbdc」のように出す。Agent がいないときの状態の行も同じにする。
- 状態の文字列を組み立てる関数は `herdr` などを import しないファイルに置き、vitest でテストする。

## やらないこと

- 最新のコミットとの比較や、古いときの警告は出さない。
