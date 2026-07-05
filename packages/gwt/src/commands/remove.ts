import type { GitClient } from '../git.js';
import type { Io } from '../io.js';
import { resolveWorktreePath } from '../core/paths.js';

export class RemoveCommand {
  constructor(
    private readonly git: GitClient,
    private readonly io: Io,
  ) {}

  async execute(branch: string, withBranch: boolean): Promise<void> {
    const mainRepoPath = await this.git.getMainWorktreePath();
    const worktreePath = resolveWorktreePath(mainRepoPath, branch);

    await this.git.removeWorktree(worktreePath);
    this.io.err(`worktree を削除しました: ${worktreePath}`);

    if (withBranch) {
      await this.git.deleteBranch(branch);
      this.io.err(`ブランチ ${branch} を削除しました`);
    }
  }
}
