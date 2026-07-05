/**
 * 出力の抽象化。
 * out: 機械可読な出力（シェル関数が cd 先として使うパス等）→ stdout
 * err: 人間向けのログ・エラー → stderr
 */
export interface Io {
  out(line: string): void;
  err(line: string): void;
}

export const consoleIo: Io = {
  out: (line) => process.stdout.write(`${line}\n`),
  err: (line) => process.stderr.write(`${line}\n`),
};
