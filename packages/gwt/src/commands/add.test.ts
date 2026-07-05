import { describe, test, expect } from 'vitest';
import { AddCommand } from './add.js';
import { createMockGit, createMockIo } from './test-helpers.js';

describe('AddCommand', () => {
  describe('execute', () => {
    test('should add worktree for local branch when local branch exists', async () => {
      // Given: ローカルブランチが存在する
      const { git, calls } = createMockGit({ localBranches: ['feature/tools'] });
      const { io } = createMockIo();
      // When
      await new AddCommand(git, io).execute('feature/tools');
      // Then
      expect(calls).toContainEqual([
        'addWorktreeForLocalBranch',
        '/repos/my-tools-worktree/feature-tools',
        'feature/tools',
      ]);
    });

    test('should add tracking worktree when only remote branch exists', async () => {
      // Given: リモートブランチのみ存在する
      const { git, calls } = createMockGit({ remoteBranches: ['feature/tools'] });
      const { io } = createMockIo();
      // When
      await new AddCommand(git, io).execute('feature/tools');
      // Then
      expect(calls).toContainEqual(['fetchOrigin']);
      expect(calls).toContainEqual([
        'addWorktreeTrackingRemote',
        '/repos/my-tools-worktree/feature-tools',
        'feature/tools',
      ]);
    });

    test('should create new branch when neither local nor remote branch exists', async () => {
      const { git, calls } = createMockGit();
      const { io } = createMockIo();
      await new AddCommand(git, io).execute('feature/new');
      expect(calls).toContainEqual([
        'addWorktreeWithNewBranch',
        '/repos/my-tools-worktree/feature-new',
        'feature/new',
      ]);
    });

    test('should not fetch when repository has no origin remote', async () => {
      // Given: origin リモートが無い
      const { git, calls } = createMockGit({ hasOrigin: false });
      const { io } = createMockIo();
      // When
      await new AddCommand(git, io).execute('feature/new');
      // Then: fetch されず、新規ブランチとして作成される
      expect(calls).not.toContainEqual(['fetchOrigin']);
      expect(calls).toContainEqual([
        'addWorktreeWithNewBranch',
        '/repos/my-tools-worktree/feature-new',
        'feature/new',
      ]);
    });

    test('should print only the worktree path to stdout', async () => {
      // Given
      const { git } = createMockGit({ localBranches: ['main'] });
      const { io, stdout } = createMockIo();
      // When
      await new AddCommand(git, io).execute('main');
      // Then: stdout はシェル関数が cd に使うためパス1行のみ
      expect(stdout).toEqual(['/repos/my-tools-worktree/main']);
    });
  });
});
