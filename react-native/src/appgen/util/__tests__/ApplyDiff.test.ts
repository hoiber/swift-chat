import { applyDiff, validateDiff } from '../ApplyDiff';

describe('applyDiff', () => {
  test('replaces a line', () => {
    const result = applyDiff('aaa\nbbb\nccc', '@@@@\naaa\n-bbb\n+BBB\nccc');
    expect(result.success).toBe(true);
    expect(result.result).toBe('aaa\nBBB\nccc');
  });

  test('inserts a pure addition', () => {
    const result = applyDiff('aaa\nccc', '@@@@\naaa\n+bbb\nccc');
    expect(result.success).toBe(true);
    expect(result.result).toBe('aaa\nbbb\nccc');
  });

  test('removes a line', () => {
    const result = applyDiff('aaa\nbbb\nccc', '@@@@\naaa\n-bbb\nccc');
    expect(result.success).toBe(true);
    expect(result.result).toBe('aaa\nccc');
  });

  test('applies multiple blocks in order', () => {
    const original = 'a\nb\nc\nd\ne\nf';
    const diff = '@@@@\na\n-b\n+B\nc\n@@@@\nd\n-e\n+E\nf';
    const result = applyDiff(original, diff);
    expect(result.success).toBe(true);
    expect(result.result).toBe('a\nB\nc\nd\nE\nf');
  });

  test('returns failure when position cannot be found', () => {
    const result = applyDiff('aaa\nbbb', '@@@@\nzzz\n-bbb\nccc');
    expect(result.success).toBe(false);
    expect(result.result).toBe('aaa\nbbb');
  });

  test('handles out-of-order blocks', () => {
    const original = 'a\nb\nc\nd\ne\nf';
    const diff = '@@@@\nd\n-e\n+E\nf\n@@@@\na\n-b\n+B\nc';
    const result = applyDiff(original, diff);
    expect(result.success).toBe(true);
    expect(result.result).toBe('a\nB\nc\nd\nE\nf');
  });
});

describe('validateDiff', () => {
  test('accepts a valid diff', () => {
    const v = validateDiff('@@@@\naaa\n-bbb\n+BBB\nccc');
    expect(v.valid).toBe(true);
    expect(v.blockCount).toBe(1);
  });

  test('rejects content with no blocks', () => {
    const v = validateDiff('just plain text');
    expect(v.valid).toBe(false);
    expect(v.blockCount).toBe(0);
  });
});
