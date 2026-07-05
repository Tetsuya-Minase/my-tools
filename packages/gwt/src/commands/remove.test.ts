import { describe, test, expect } from 'vitest';
import { RemoveCommand } from './remove.js';
import { createMockGit, createMockIo } from './test-helpers.js';

describe('RemoveCommand', () => {
  describe('execute', () => {
    test('should remove worktree at resolved path when withBranch is false', async () => {
      // Given
      const { git, calls } = createMockGit();
      const { io } = createMockIo();
      // When
      await new RemoveCommand(git, io).execute('feature/tools', false);
      // Then
      expect(calls).toEqual([['removeWorktree', '/repos/my-tools-worktree/feature-tools']]);
    });

    test('should also delete branch when withBranch is true', async () => {
      const { git, calls } = createMockGit();
      const { io } = createMockIo();
      await new RemoveCommand(git, io).execute('feature/tools', true);
      expect(calls).toEqual([
        ['removeWorktree', '/repos/my-tools-worktree/feature-tools'],
        ['deleteBranch', 'feature/tools'],
      ]);
    });
  });
});
