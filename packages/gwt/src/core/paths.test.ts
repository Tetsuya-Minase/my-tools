import { describe, test, expect } from 'vitest';
import { resolveWorktreePath, resolveWorktreeBaseDir } from './paths.js';

describe('resolveWorktreeBaseDir', () => {
  test('should return sibling directory named <repo>-worktree when given main repo path', () => {
    // Given: メインリポジトリのパス
    const mainRepoPath = '/Users/x/Program/my-tools';
    // When
    const result = resolveWorktreeBaseDir(mainRepoPath);
    // Then
    expect(result).toBe('/Users/x/Program/my-tools-worktree');
  });

  test('should handle trailing slash in main repo path', () => {
    expect(resolveWorktreeBaseDir('/Users/x/Program/my-tools/')).toBe(
      '/Users/x/Program/my-tools-worktree',
    );
  });
});

describe('resolveWorktreePath', () => {
  test('should join base dir and sanitized branch directory when branch contains a slash', () => {
    // Given
    const mainRepoPath = '/Users/x/Program/my-tools';
    const branch = 'feature/tools';
    // When
    const result = resolveWorktreePath(mainRepoPath, branch);
    // Then
    expect(result).toBe('/Users/x/Program/my-tools-worktree/feature-tools');
  });

  test('should use branch name as-is for directory when it has no invalid characters', () => {
    expect(resolveWorktreePath('/repos/app', 'hotfix')).toBe('/repos/app-worktree/hotfix');
  });
});
