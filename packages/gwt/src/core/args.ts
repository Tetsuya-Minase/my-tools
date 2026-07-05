export class UsageError extends Error {}

export type ParsedArgs =
  | { command: 'add'; branch: string }
  | { command: 'remove'; branch: string; withBranch: boolean }
  | { command: 'list' };

export const USAGE = `使い方:
  gwt add <branch>                    worktree を作成して移動する
  gwt remove <branch> [--with-branch] worktree を削除する（--with-branch でブランチも削除）
  gwt list                            現在のリポジトリの worktree 一覧を表示する`;

export function parseArgs(argv: string[]): ParsedArgs {
  const [command, ...rest] = argv;

  switch (command) {
    case 'add': {
      const branch = takeBranch(rest, 'add');
      ensureNoExtraArgs(rest);
      return { command: 'add', branch };
    }
    case 'remove': {
      const withBranch = extractFlag(rest, '--with-branch');
      const branch = takeBranch(rest, 'remove');
      ensureNoExtraArgs(rest);
      return { command: 'remove', branch, withBranch };
    }
    case 'list':
      ensureNoExtraArgs(rest);
      return { command: 'list' };
    case undefined:
      throw new UsageError('サブコマンドを指定してください');
    default:
      throw new UsageError(`不明なサブコマンドです: ${command}`);
  }
}

function takeBranch(rest: string[], command: string): string {
  const branch = rest.shift();
  if (branch === undefined || branch.startsWith('-')) {
    throw new UsageError(`${command} にはブランチ名を指定してください`);
  }
  return branch;
}

function extractFlag(rest: string[], flag: string): boolean {
  const index = rest.indexOf(flag);
  if (index === -1) {
    return false;
  }
  rest.splice(index, 1);
  return true;
}

function ensureNoExtraArgs(rest: string[]): void {
  if (rest.length > 0) {
    throw new UsageError(`不明な引数です: ${rest.join(' ')}`);
  }
}
