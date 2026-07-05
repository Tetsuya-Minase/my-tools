import { ProcessOutput } from 'zx';
import { parseArgs, UsageError, USAGE, type ParsedArgs } from './core/args.js';
import { ZxGitClient } from './git.js';
import { consoleIo, type Io } from './io.js';
import { AddCommand } from './commands/add.js';
import { RemoveCommand } from './commands/remove.js';
import { ListCommand } from './commands/list.js';

async function main(argv: string[]): Promise<number> {
  const io: Io = consoleIo;

  let parsed: ParsedArgs;
  try {
    parsed = parseArgs(argv);
  } catch (error) {
    if (error instanceof UsageError) {
      io.err(`エラー: ${error.message}`);
      io.err(USAGE);
      return 1;
    }
    throw error;
  }

  const git = new ZxGitClient();
  const handlers: {
    [K in ParsedArgs['command']]: (args: Extract<ParsedArgs, { command: K }>) => Promise<void>;
  } = {
    add: (args) => new AddCommand(git, io).execute(args.branch),
    remove: (args) => new RemoveCommand(git, io).execute(args.branch, args.withBranch),
    list: () => new ListCommand(git, io).execute(),
  };

  try {
    await (handlers[parsed.command] as (args: ParsedArgs) => Promise<void>)(parsed);
    return 0;
  } catch (error) {
    if (error instanceof ProcessOutput) {
      io.err('git コマンドが失敗しました:');
      io.err((error.stderr || error.stdout).trim());
    } else if (error instanceof Error) {
      io.err(`エラー: ${error.message}`);
    } else {
      io.err(String(error));
    }
    return 1;
  }
}

process.exitCode = await main(process.argv.slice(2));
