import { describe, test, expect } from 'vitest';
import { sanitizeBranchName } from './branch.js';

describe('sanitizeBranchName', () => {
  test('should replace slash with hyphen when branch contains a slash', () => {
    // Given: スラッシュを含むブランチ名
    const branch = 'feature/tools';
    // When
    const result = sanitizeBranchName(branch);
    // Then
    expect(result).toBe('feature-tools');
  });

  test('should replace every slash when branch contains multiple slashes', () => {
    expect(sanitizeBranchName('a/b/c')).toBe('a-b-c');
  });

  test('should return the same name when branch has no invalid characters', () => {
    expect(sanitizeBranchName('main')).toBe('main');
    expect(sanitizeBranchName('release-1.2.3')).toBe('release-1.2.3');
    expect(sanitizeBranchName('fix_typo')).toBe('fix_typo');
  });

  test('should replace non-directory-safe characters other than slash', () => {
    expect(sanitizeBranchName('feat:colon')).toBe('feat-colon');
    expect(sanitizeBranchName('feat@{ref}')).toBe('feat--ref-');
  });

  test('should throw when branch name is empty', () => {
    expect(() => sanitizeBranchName('')).toThrow();
  });
});
