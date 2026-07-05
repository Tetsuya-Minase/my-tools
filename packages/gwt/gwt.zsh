# gwt: git worktree 補助コマンド
#
# セットアップ: .zshrc に以下の1行を追加する
#   source /path/to/my-tools/packages/gwt/gwt.zsh
#
# 使い方:
#   gwt add <branch>                    worktree を作成してそのディレクトリへ移動
#   gwt remove <branch> [--with-branch] worktree を削除（--with-branch でブランチも削除）
#   gwt list                            現在のリポジトリの worktree 一覧を表示

# source されたこのファイル自身の場所からパッケージディレクトリを解決する
_GWT_PKG_DIR="${${(%):-%N}:A:h}"

gwt() {
  # tsx をバイナリ直接指定で呼ぶことで、CLI の process.cwd() を
  # ユーザーのカレントディレクトリ（= 対象リポジトリ）のまま維持する
  local tsx_bin="$_GWT_PKG_DIR/node_modules/.bin/tsx"
  local cli="$_GWT_PKG_DIR/src/cli.ts"

  if [[ ! -x "$tsx_bin" ]]; then
    echo "gwt: tsx が見つかりません。my-tools リポジトリで pnpm install を実行してください" >&2
    return 1
  fi

  if [[ "$1" == "add" ]]; then
    # CLI は stdout に作成先パスのみを出力する契約（ログは stderr）
    local dir
    dir="$("$tsx_bin" "$cli" "$@")" || return 1
    cd "$dir"
  else
    "$tsx_bin" "$cli" "$@"
  fi
}
