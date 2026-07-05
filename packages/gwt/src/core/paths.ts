import path from 'node:path';
import { sanitizeBranchName } from './branch.js';

/**
 * メインリポジトリのパスから worktree 配置用ベースディレクトリを求める。
 * 例: /x/my-tools -> /x/my-tools-worktree
 */
export function resolveWorktreeBaseDir(mainRepoPath: string): string {
  const normalized = path.resolve(mainRepoPath);
  const parent = path.dirname(normalized);
  const repoName = path.basename(normalized);
  return path.join(parent, `${repoName}-worktree`);
}

/**
 * ブランチに対応する worktree の配置先パスを求める。
 * 例: /x/my-tools + feature/tools -> /x/my-tools-worktree/feature-tools
 */
export function resolveWorktreePath(mainRepoPath: string, branch: string): string {
  return path.join(resolveWorktreeBaseDir(mainRepoPath), sanitizeBranchName(branch));
}
