import { $, type Shell } from 'zx';

/**
 * git 操作の抽象化。コマンド層はこのインターフェースにのみ依存する（DIP）。
 */
export interface GitClient {
  /** メイン worktree（元リポジトリ）の絶対パスを返す */
  getMainWorktreePath(): Promise<string>;
  hasOriginRemote(): Promise<boolean>;
  fetchOrigin(): Promise<void>;
  localBranchExists(branch: string): Promise<boolean>;
  remoteBranchExists(branch: string): Promise<boolean>;
  /** 既存ローカルブランチをチェックアウトする worktree を作成 */
  addWorktreeForLocalBranch(worktreePath: string, branch: string): Promise<void>;
  /** origin のリモートブランチを追跡する worktree を作成 */
  addWorktreeTrackingRemote(worktreePath: string, branch: string): Promise<void>;
  /** HEAD から新規ブランチを切って worktree を作成 */
  addWorktreeWithNewBranch(worktreePath: string, branch: string): Promise<void>;
  removeWorktree(worktreePath: string): Promise<void>;
  deleteBranch(branch: string): Promise<void>;
  listWorktrees(): Promise<string>;
}

export class ZxGitClient implements GitClient {
  private readonly sh: Shell;

  constructor(cwd: string = process.cwd()) {
    this.sh = $({ cwd, quiet: true });
  }

  async getMainWorktreePath(): Promise<string> {
    const result = await this.sh`git worktree list --porcelain`;
    const line = result.stdout.split('\n').find((l) => l.startsWith('worktree '));
    if (line === undefined) {
      throw new Error('メイン worktree を特定できませんでした');
    }
    return line.slice('worktree '.length);
  }

  async hasOriginRemote(): Promise<boolean> {
    const result = await this.sh`git remote`;
    return result.stdout.split('\n').includes('origin');
  }

  async fetchOrigin(): Promise<void> {
    await this.sh`git fetch origin`;
  }

  async localBranchExists(branch: string): Promise<boolean> {
    const result = await this.sh({
      nothrow: true,
    })`git show-ref --verify --quiet refs/heads/${branch}`;
    return result.exitCode === 0;
  }

  async remoteBranchExists(branch: string): Promise<boolean> {
    const result = await this.sh({
      nothrow: true,
    })`git show-ref --verify --quiet refs/remotes/origin/${branch}`;
    return result.exitCode === 0;
  }

  async addWorktreeForLocalBranch(worktreePath: string, branch: string): Promise<void> {
    await this.sh`git worktree add ${worktreePath} ${branch}`;
  }

  async addWorktreeTrackingRemote(worktreePath: string, branch: string): Promise<void> {
    await this.sh`git worktree add --track -b ${branch} ${worktreePath} origin/${branch}`;
  }

  async addWorktreeWithNewBranch(worktreePath: string, branch: string): Promise<void> {
    await this.sh`git worktree add -b ${branch} ${worktreePath}`;
  }

  async removeWorktree(worktreePath: string): Promise<void> {
    await this.sh`git worktree remove ${worktreePath}`;
  }

  async deleteBranch(branch: string): Promise<void> {
    await this.sh`git branch -d ${branch}`;
  }

  async listWorktrees(): Promise<string> {
    const result = await this.sh`git worktree list`;
    return result.stdout.trimEnd();
  }
}
