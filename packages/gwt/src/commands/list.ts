import type { GitClient } from '../git.js';
import type { Io } from '../io.js';

export class ListCommand {
  constructor(
    private readonly git: GitClient,
    private readonly io: Io,
  ) {}

  async execute(): Promise<void> {
    this.io.out(await this.git.listWorktrees());
  }
}
