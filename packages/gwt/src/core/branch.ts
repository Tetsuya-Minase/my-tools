/**
 * ブランチ名をディレクトリ名として安全な文字列に変換する。
 * `/` を含む、英数字・`.`・`_`・`-` 以外の文字はすべて `-` に置換する。
 */
export function sanitizeBranchName(branch: string): string {
  if (branch === '') {
    throw new Error('ブランチ名が空です');
  }
  return branch.replace(/[^A-Za-z0-9._-]/g, '-');
}
