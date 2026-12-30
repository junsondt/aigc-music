import { defineClawPlugin } from '@claw-company/plugin-sdk';
import { defaultModel, generate, registerJobTools, text, type PluginKind } from './lib/jobs';

const KIND: PluginKind = {
  prefix: 'amus',
  noun: '音乐',
  outputType: 'AUDIO',
  // 同是音频，能选时长的才是音乐模型，配音模型不能选。
  accepts: (model) => (model.durations?.length ?? 0) > 0,
};

export default defineClawPlugin({
  id: 'aigc-music',
  register(api) {
    api.registerTool({
      name: 'amus_generate',
      alias: '生成音乐',
      summary: '按描述生成配乐或歌曲',
      dangerLevel: 'safe',
      description:
        '用 AI 按文字描述生成背景音乐或歌曲，返回音频在工作区里的路径。用户要配乐、背景音乐、片头音乐、写歌时调用。每次都会收费，会先报价并请用户确认，不要另外再问一遍价格。返回“还在生成”时改用 amus_result，不要再次调用。',
      parameters: {
        type: 'object',
        properties: {
          prompt: {
            type: 'string',
            minLength: 1,
            maxLength: 15000,
            description: '音乐描述：风格、情绪、速度、乐器、用途。只要背景音乐时写明“纯音乐，没有人声”。用户给了歌词时原样写进来',
          },
          duration: {
            type: 'integer',
            enum: [30, 60, 120, 180, 240, 300],
            description: '目标时长（秒），实际长度可能更短，不传则 30 秒',
          },
          model: { type: 'string', description: '模型标识。用户没有指定时不要传' },
          optimize: { type: 'boolean', description: '用户只给了很短的想法、又没有要求原样使用时传 true，会自动扩写描述' },
        },
        required: ['prompt'],
      },
      execute(_toolCallId, args) {
        return generate(api, KIND, {
          model: text(args.model) ?? defaultModel(api, 'ascent-music3'),
          prompt: String(args.prompt),
          duration: Number(args.duration) || undefined,
          optimize: args.optimize === true,
        });
      },
    });
    registerJobTools(api, KIND);
  },
});
