import { describe, test, expect } from 'vitest';
import { ListCommand } from './list.js';
import { createMockGit, createMockIo } from './test-helpers.js';

describe('ListCommand', () => {
  describe('execute', () => {
    test('should print git worktree list output to stdout', async () => {
      // Given
      const listOutput = '/repos/my-tools  abc1234 [main]';
      const { git } = createMockGit({ worktreeList: listOutput });
      const { io, stdout } = createMockIo();
      // When
      await new ListCommand(git, io).execute();
      // Then
      expect(stdout).toEqual([listOutput]);
    });
  });
});
