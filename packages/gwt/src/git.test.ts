import { describe, test, expect, beforeEach, afterEach } from 'vitest';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, rm, writeFile, realpath, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ZxGitClient } from './git.js';

const exec = promisify(execFile);

async function git(cwd: string, ...args: string[]): Promise<string> {
  const { stdout } = await exec('git', args, { cwd });
  return stdout.trim();
}

async function exists(p: string): Promise<boolean> {
  return access(p)
    .then(() => true)
    .catch(() => false);
}

describe('ZxGitClient', () => {
  let tmp: string;
  let repo: string;
  let client: ZxGitClient;

  beforeEach(async () => {
    tmp = await realpath(await mkdtemp(path.join(tmpdir(), 'gwt-git-test-')));
    const origin = path.join(tmp, 'origin.git');
    repo = path.join(tmp, 'myrepo');

    await exec('git', ['init', '--bare', origin]);
    await exec('git', ['clone', origin, repo]);
    await git(repo, 'config', 'user.email', 'test@example.com');
    await git(repo, 'config', 'user.name', 'test');
    await git(repo, 'checkout', '-b', 'main');
    await writeFile(path.join(repo, 'README.md'), '# test\n');
    await git(repo, 'add', '.');
    await git(repo, 'commit', '-m', 'initial commit');
    await git(repo, 'push', '-u', 'origin', 'main');

    client = new ZxGitClient(repo);
  }, 30000);

  afterEach(async () => {
    await rm(tmp, { recursive: true, force: true });
  });

  describe('getMainWorktreePath', () => {
    test('should return main repo path when run in main worktree', async () => {
      expect(await client.getMainWorktreePath()).toBe(repo);
    });
  });

  describe('hasOriginRemote', () => {
    test('should return true when origin remote exists', async () => {
      expect(await client.hasOriginRemote()).toBe(true);
    });

    test('should return false when origin remote does not exist', async () => {
      await git(repo, 'remote', 'remove', 'origin');
      expect(await client.hasOriginRemote()).toBe(false);
    });
  });

  describe('localBranchExists / remoteBranchExists', () => {
    test('should detect existing local branch', async () => {
      expect(await client.localBranchExists('main')).toBe(true);
      expect(await client.localBranchExists('no-such')).toBe(false);
    });

    test('should detect remote branch after fetch', async () => {
      await git(repo, 'branch', 'remote-only');
      await git(repo, 'push', 'origin', 'remote-only');
      await git(repo, 'branch', '-D', 'remote-only');
      await client.fetchOrigin();
      expect(await client.remoteBranchExists('remote-only')).toBe(true);
      expect(await client.remoteBranchExists('no-such')).toBe(false);
    });
  });

  describe('worktree operations', () => {
    test('should add worktree for local branch and list it, then remove it', async () => {
      // Given
      await git(repo, 'branch', 'feat-local');
      const worktreePath = path.join(tmp, 'wt-local');
      // When: 作成
      await client.addWorktreeForLocalBranch(worktreePath, 'feat-local');
      // Then
      expect(await exists(worktreePath)).toBe(true);
      expect(await client.listWorktrees()).toContain('wt-local');
      // When: 削除
      await client.removeWorktree(worktreePath);
      // Then
      expect(await exists(worktreePath)).toBe(false);
    });

    test('should add worktree tracking remote branch', async () => {
      await git(repo, 'branch', 'feat-remote');
      await git(repo, 'push', 'origin', 'feat-remote');
      await git(repo, 'branch', '-D', 'feat-remote');
      const worktreePath = path.join(tmp, 'wt-remote');
      await client.addWorktreeTrackingRemote(worktreePath, 'feat-remote');
      expect(await git(worktreePath, 'rev-parse', '--abbrev-ref', '@{upstream}')).toBe(
        'origin/feat-remote',
      );
    });

    test('should add worktree with new branch and delete branch after removal', async () => {
      const worktreePath = path.join(tmp, 'wt-new');
      await client.addWorktreeWithNewBranch(worktreePath, 'feat-new');
      expect(await client.localBranchExists('feat-new')).toBe(true);
      await client.removeWorktree(worktreePath);
      await client.deleteBranch('feat-new');
      expect(await client.localBranchExists('feat-new')).toBe(false);
    });
  });
});
