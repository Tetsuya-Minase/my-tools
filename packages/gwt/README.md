# gwt

`git worktree` を使いやすくするCLIツール。

worktree を「リポジトリの隣の `<repo名>-worktree/<ブランチ名>` ディレクトリ」に統一配置し、
作成・削除・一覧をワンコマンドで行える。

```
/path/to/
├── my-tools/                     # メインリポジトリ
└── my-tools-worktree/
    ├── feature-tools/            # gwt add feature/tools で作成
    └── fix-bug/                  # gwt add fix/bug で作成
```

ブランチ名の `/` などディレクトリに使えない文字は `-` に置換される。

## セットアップ

要件: zsh / Node.js 22+ / pnpm

```sh
# 1. リポジトリルートで依存をインストール
pnpm install

# 2. .zshrc に以下を追加（パスは環境に合わせる）
source /path/to/my-tools/packages/gwt/gwt.zsh
```

どのディレクトリからでも `gwt` コマンドが使えるようになる。

## 使い方

対象リポジトリ（またはその worktree）の中で実行する。

```sh
# worktree を作成して、そのディレクトリへ自動で移動
#   - 同名のローカルブランチがあればそれをチェックアウト
#   - 同名のリモートブランチ（origin）があれば追跡ブランチとしてチェックアウト
#   - どちらも無ければ HEAD から新規ブランチを作成
gwt add feature/tools

# worktree を削除（ブランチは残す）
gwt remove feature/tools

# worktree とローカルブランチを両方削除
gwt remove feature/tools --with-branch

# 現在のリポジトリに関連する worktree の一覧
gwt list
```

## 開発

```sh
cd packages/gwt
pnpm test           # 全テスト実行
pnpm test:coverage  # カバレッジ付き（閾値80%）
```

- `src/core/` — 純粋関数（ブランチ名サニタイズ、パス解決、引数パース）
- `src/commands/` — add / remove / list の各コマンド（`GitClient` インターフェースに依存）
- `src/git.ts` — `GitClient` インターフェースと zx による実装
- `src/cli.ts` — エントリポイント（stdout には cd 用のパスのみ出力、ログは stderr）
- `gwt.zsh` — グローバル利用と `gwt add` 後の自動 cd を担うシェル関数
