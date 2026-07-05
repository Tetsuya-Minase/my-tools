import type { GitClient } from '../git.js';
import type { Io } from '../io.js';

export interface MockGitOptions {
  mainWorktreePath?: string;
  hasOrigin?: boolean;
  localBranches?: string[];
  remoteBranches?: string[];
  worktreeList?: string;
}

/** 呼び出しを記録するテスト用 GitClient */
export function createMockGit(options: MockGitOptions = {}) {
  const {
    mainWorktreePath = '/repos/my-tools',
    hasOrigin = true,
    localBranches = [],
    remoteBranches = [],
    worktreeList = '',
  } = options;

  const calls: string[][] = [];
  const record = (...call: string[]) => {
    calls.push(call);
  };

  const git: GitClient = {
    getMainWorktreePath: async () => mainWorktreePath,
    hasOriginRemote: async () => hasOrigin,
    fetchOrigin: async () => record('fetchOrigin'),
    localBranchExists: async (branch) => localBranches.includes(branch),
    remoteBranchExists: async (branch) => remoteBranches.includes(branch),
    addWorktreeForLocalBranch: async (path, branch) =>
      record('addWorktreeForLocalBranch', path, branch),
    addWorktreeTrackingRemote: async (path, branch) =>
      record('addWorktreeTrackingRemote', path, branch),
    addWorktreeWithNewBranch: async (path, branch) =>
      record('addWorktreeWithNewBranch', path, branch),
    removeWorktree: async (path) => record('removeWorktree', path),
    deleteBranch: async (branch) => record('deleteBranch', branch),
    listWorktrees: async () => worktreeList,
  };

  return { git, calls };
}

/** 出力を記録するテスト用 Io */
export function createMockIo() {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const io: Io = {
    out: (line) => {
      stdout.push(line);
    },
    err: (line) => {
      stderr.push(line);
    },
  };
  return { io, stdout, stderr };
}
