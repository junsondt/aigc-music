import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, test } from 'node:test';
import './loader.mjs';
import { loadPlugin, startAscent } from './harness.mjs';

let ascent;
beforeEach(async () => { ascent = await startAscent(); });
afterEach(() => ascent.close());
const paid = () => ascent.state.submissions.length;

test('清单和工具名符合要求', async () => {
  const manifest = JSON.parse(readFileSync('claw.plugin.json', 'utf8'));
  const { plugin, tools } = await loadPlugin(ascent.url);
  assert.equal(plugin.id, manifest.id);
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.equal(manifest.configSchema.scope, 'agent');
  assert.equal(manifest.configSchema.fields.find((field) => field.key === 'apiToken').type, 'secret');
  assert.deepEqual([...tools.keys()].sort(), ['amus_generate', 'amus_history', 'amus_result']);
  for (const tool of tools.values()) assert.equal(tool.parameters.type, 'object');
});

test('音乐：默认时长、提示词优化，不能选配音模型', async () => {
  const p = await loadPlugin(ascent.url);
  const { result } = await p.run('amus_generate', { prompt: '轻松的配乐', optimize: true });
  assert.match(result, /已生成[\s\S]*优化后的提示词：优化：轻松的配乐/);
  const { prompt, duration } = ascent.state.submissions[0].body;
  assert.deepEqual({ prompt, duration }, { prompt: '优化：轻松的配乐', duration: 30 });
  assert.match((await p.run('amus_generate', { prompt: 'x', model: 'ascent-voice-clone' })).result, /可以用的有：ascent-music3/);
});
