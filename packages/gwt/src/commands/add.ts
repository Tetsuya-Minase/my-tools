import type { GitClient } from '../git.js';
import type { Io } from '../io.js';
import { resolveWorktreePath } from '../core/paths.js';

export class AddCommand {
  constructor(
    private readonly git: GitClient,
    private readonly io: Io,
  ) {}

  async execute(branch: string): Promise<void> {
    const mainRepoPath = await this.git.getMainWorktreePath();
    const worktreePath = resolveWorktreePath(mainRepoPath, branch);

    const hasOrigin = await this.git.hasOriginRemote();
    if (hasOrigin) {
      this.io.err('origin を fetch しています...');
      await this.git.fetchOrigin();
    }

    if (await this.git.localBranchExists(branch)) {
      await this.git.addWorktreeForLocalBranch(worktreePath, branch);
      this.io.err(`ローカルブランチ ${branch} をチェックアウトしました`);
    } else if (hasOrigin && (await this.git.remoteBranchExists(branch))) {
      await this.git.addWorktreeTrackingRemote(worktreePath, branch);
      this.io.err(`リモートブランチ origin/${branch} をチェックアウトしました`);
    } else {
      await this.git.addWorktreeWithNewBranch(worktreePath, branch);
      this.io.err(`新規ブランチ ${branch} を作成しました`);
    }

    this.io.err(`worktree を作成しました: ${worktreePath}`);
    this.io.out(worktreePath);
  }
}
