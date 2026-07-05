import { describe, test, expect } from 'vitest';
import { parseArgs, UsageError } from './args.js';

describe('parseArgs', () => {
  describe('add', () => {
    test('should parse add with branch name', () => {
      expect(parseArgs(['add', 'feature/tools'])).toEqual({
        command: 'add',
        branch: 'feature/tools',
      });
    });

    test('should throw UsageError when branch name is missing', () => {
      expect(() => parseArgs(['add'])).toThrow(UsageError);
    });
  });

  describe('remove', () => {
    test('should parse remove with branch name and default withBranch=false', () => {
      expect(parseArgs(['remove', 'feature/tools'])).toEqual({
        command: 'remove',
        branch: 'feature/tools',
        withBranch: false,
      });
    });

    test('should parse --with-branch flag', () => {
      expect(parseArgs(['remove', 'feature/tools', '--with-branch'])).toEqual({
        command: 'remove',
        branch: 'feature/tools',
        withBranch: true,
      });
    });

    test('should throw UsageError when branch name is missing', () => {
      expect(() => parseArgs(['remove', '--with-branch'])).toThrow(UsageError);
    });
  });

  describe('list', () => {
    test('should parse list', () => {
      expect(parseArgs(['list'])).toEqual({ command: 'list' });
    });
  });

  describe('error cases', () => {
    test('should throw UsageError when no subcommand is given', () => {
      expect(() => parseArgs([])).toThrow(UsageError);
    });

    test('should throw UsageError when subcommand is unknown', () => {
      expect(() => parseArgs(['foo'])).toThrow(UsageError);
    });

    test('should throw UsageError when unknown flag is given', () => {
      expect(() => parseArgs(['add', 'main', '--force'])).toThrow(UsageError);
    });
  });
});
