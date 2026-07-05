import { describe, test, expect, vi, afterEach } from 'vitest';
import { consoleIo } from './io.js';

describe('consoleIo', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('should write line with newline to stdout when out is called', () => {
    const spy = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
    consoleIo.out('/some/path');
    expect(spy).toHaveBeenCalledWith('/some/path\n');
  });

  test('should write line with newline to stderr when err is called', () => {
    const spy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    consoleIo.err('ログメッセージ');
    expect(spy).toHaveBeenCalledWith('ログメッセージ\n');
  });
});
