import { describe, test, expect, beforeEach, afterEach } from 'vitest';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, rm, writeFile, access, realpath } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const exec = promisify(execFile);
const pkgDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tsxBin = path.join(pkgDir, 'node_modules', '.bin', 'tsx');
const cliPath = path.join(pkgDir, 'src', 'cli.ts');

interface CliResult {
  code: number;
  stdout: string;
  stderr: string;
}

async function runCli(args: string[], cwd: string): Promise<CliResult> {
  try {
    const { stdout, stderr } = await exec(tsxBin, [cliPath, ...args], { cwd });
    return { code: 0, stdout, stderr };
  } catch (error) {
    const e = error as { code?: number; stdout?: string; stderr?: string };
    return { code: e.code ?? 1, stdout: e.stdout ?? '', stderr: e.stderr ?? '' };
  }
}

async function git(cwd: string, ...args: string[]): Promise<string> {
  const { stdout } = await exec('git', args, { cwd });
  return stdout.trim();
}

async function exists(p: string): Promise<boolean> {
  return access(p)
    .then(() => true)
    .catch(() => false);
}

describe('gwt CLI (統合テスト)', () => {
  let tmp: string;
  let repo: string;

  beforeEach(async () => {
    // macOS では /var が /private/var へのシンボリックリンクのため、
    // git が返す実パスと比較できるよう realpath で解決しておく
    tmp = await realpath(await mkdtemp(path.join(tmpdir(), 'gwt-test-')));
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

    // リモートのみに存在するブランチを用意
    await git(repo, 'branch', 'remote-feat');
    await git(repo, 'push', 'origin', 'remote-feat');
    await git(repo, 'branch', '-D', 'remote-feat');
  }, 30000);

  afterEach(async () => {
    await rm(tmp, { recursive: true, force: true });
  });

  describe('add', () => {
    test('should create worktree with new branch under <repo>-worktree when branch does not exist', async () => {
      // When
      const result = await runCli(['add', 'feature/new-thing'], repo);
      // Then
      const expectedPath = path.join(tmp, 'myrepo-worktree', 'feature-new-thing');
      expect(result.code).toBe(0);
      expect(result.stdout.trim()).toBe(expectedPath);
      expect(await exists(expectedPath)).toBe(true);
      expect(await git(expectedPath, 'branch', '--show-current')).toBe('feature/new-thing');
    }, 30000);

    test('should check out remote branch with tracking when only remote branch exists', async () => {
      // When
      const result = await runCli(['add', 'remote-feat'], repo);
      // Then
      const expectedPath = path.join(tmp, 'myrepo-worktree', 'remote-feat');
      expect(result.code).toBe(0);
      expect(await git(expectedPath, 'branch', '--show-current')).toBe('remote-feat');
      expect(await git(expectedPath, 'rev-parse', '--abbrev-ref', 'remote-feat@{upstream}')).toBe(
        'origin/remote-feat',
      );
    }, 30000);

    test('should check out existing local branch when local branch exists', async () => {
      // Given
      await git(repo, 'branch', 'local-feat');
      // When
      const result = await runCli(['add', 'local-feat'], repo);
      // Then
      expect(result.code).toBe(0);
      expect(
        await git(path.join(tmp, 'myrepo-worktree', 'local-feat'), 'branch', '--show-current'),
      ).toBe('local-feat');
    }, 30000);

    test('should fail with non-zero exit code when branch is already checked out in another worktree', async () => {
      // Given
      await runCli(['add', 'feature/dup'], repo);
      // When: 同じブランチで再度 add
      const result = await runCli(['add', 'feature/dup'], repo);
      // Then
      expect(result.code).not.toBe(0);
      expect(result.stderr).toContain('git コマンドが失敗しました');
    }, 30000);
  });

  describe('list', () => {
    test('should show main repo and created worktrees', async () => {
      // Given
      await runCli(['add', 'feature/listed'], repo);
      // When
      const result = await runCli(['list'], repo);
      // Then
      expect(result.code).toBe(0);
      expect(result.stdout).toContain('myrepo');
      expect(result.stdout).toContain(path.join('myrepo-worktree', 'feature-listed'));
    }, 30000);
  });

  describe('remove', () => {
    test('should remove worktree but keep branch when --with-branch is not given', async () => {
      // Given
      await runCli(['add', 'feature/rm-target'], repo);
      const worktreePath = path.join(tmp, 'myrepo-worktree', 'feature-rm-target');
      // When
      const result = await runCli(['remove', 'feature/rm-target'], repo);
      // Then
      expect(result.code).toBe(0);
      expect(await exists(worktreePath)).toBe(false);
      // ブランチは残っている
      await git(repo, 'show-ref', '--verify', 'refs/heads/feature/rm-target');
    }, 30000);

    test('should remove worktree and branch when --with-branch is given', async () => {
      // Given
      await runCli(['add', 'feature/rm-both'], repo);
      // When
      const result = await runCli(['remove', 'feature/rm-both', '--with-branch'], repo);
      // Then
      expect(result.code).toBe(0);
      expect(await exists(path.join(tmp, 'myrepo-worktree', 'feature-rm-both'))).toBe(false);
      const branches = await git(repo, 'branch', '--list', 'feature/rm-both');
      expect(branches).toBe('');
    }, 30000);
  });

  describe('worktree 内からの実行', () => {
    test('should resolve paths against main repo when run inside another worktree', async () => {
      // Given: worktree の中から更に add する
      await runCli(['add', 'feature/first'], repo);
      const firstWorktree = path.join(tmp, 'myrepo-worktree', 'feature-first');
      // When
      const result = await runCli(['add', 'feature/second'], firstWorktree);
      // Then: 配置先はメインリポジトリ基準
      expect(result.code).toBe(0);
      expect(result.stdout.trim()).toBe(path.join(tmp, 'myrepo-worktree', 'feature-second'));
    }, 30000);
  });

  describe('エラーケース', () => {
    test('should fail with usage message when no subcommand is given', async () => {
      const result = await runCli([], repo);
      expect(result.code).not.toBe(0);
      expect(result.stderr).toContain('使い方');
    }, 30000);

    test('should fail when run outside a git repository', async () => {
      const result = await runCli(['list'], tmp);
      expect(result.code).not.toBe(0);
    }, 30000);
  });
});
