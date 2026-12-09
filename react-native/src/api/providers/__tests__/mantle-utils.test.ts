import {
  stripRegionPrefix,
  resolveApiMode,
  isMantleMode,
  getMantleChatPath,
} from '../mantle-utils';
import { ApiMode } from '../../../types/Chat';

jest.mock('../../../storage/Constants.ts', () => ({
  MantleMessagesModelIds: [
    'claude-fable-5',
    'claude-mythos-5',
    'claude-opus-4-7',
    'claude-opus-4-8',
    'claude-haiku-4-5',
  ],
  MantleResponsesModelIdPrefixes: ['openai.gpt-5'],
}));

describe('stripRegionPrefix', () => {
  test.each([
    ['us.anthropic.claude-fable-5', 'anthropic.claude-fable-5'],
    ['apac.amazon.nova-pro-v1:0', 'amazon.nova-pro-v1:0'],
    ['eu.anthropic.claude-3-5-sonnet', 'anthropic.claude-3-5-sonnet'],
    ['global.foo', 'foo'],
    ['no-prefix', 'no-prefix'],
  ])('%s -> %s', (input, expected) => {
    expect(stripRegionPrefix(input)).toBe(expected);
  });
});

describe('resolveApiMode', () => {
  test('routes GPT-5.x to MantleResponses', () => {
    expect(resolveApiMode('openai.gpt-5.6-sol')).toBe(ApiMode.MantleResponses);
    expect(resolveApiMode('us.openai.gpt-5.5')).toBe(ApiMode.MantleResponses);
  });

  test('routes Claude mantle models to MantleMessages', () => {
    expect(resolveApiMode('claude-fable-5')).toBe(ApiMode.MantleMessages);
    expect(resolveApiMode('anthropic.claude-fable-5')).toBe(
      ApiMode.MantleMessages
    );
    expect(resolveApiMode('us.anthropic.claude-opus-4-7')).toBe(
      ApiMode.MantleMessages
    );
    expect(resolveApiMode('claude-haiku-4-5')).toBe(ApiMode.MantleMessages);
  });

  test('does not over-match versioned suffixes', () => {
    // "claude-fable-5" must not also catch "claude-fable-5-1".
    expect(resolveApiMode('claude-fable-5-1')).toBe(ApiMode.Converse);
  });

  test('falls back to Converse for everything else', () => {
    expect(resolveApiMode('amazon.nova-pro-v1:0')).toBe(ApiMode.Converse);
    expect(
      resolveApiMode('anthropic.claude-3-5-sonnet-20240620-v1:0')
    ).toBe(ApiMode.Converse);
  });
});

describe('isMantleMode', () => {
  test('true only for mantle modes', () => {
    expect(isMantleMode(ApiMode.MantleResponses)).toBe(true);
    expect(isMantleMode(ApiMode.MantleChatCompletions)).toBe(true);
    expect(isMantleMode(ApiMode.MantleMessages)).toBe(true);
    expect(isMantleMode(ApiMode.Converse)).toBe(false);
    expect(isMantleMode(undefined)).toBe(false);
  });
});

describe('getMantleChatPath', () => {
  test('openai models use /openai/v1', () => {
    expect(getMantleChatPath('openai.gpt-oss')).toBe(
      '/openai/v1/chat/completions'
    );
  });

  test('other providers use /v1', () => {
    expect(getMantleChatPath('qwen.qwen3')).toBe('/v1/chat/completions');
  });
});
