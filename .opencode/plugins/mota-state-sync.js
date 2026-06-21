// mota-state-sync.js — 魔塔项目状态自动同步插件
// 当 edit/write 工具修改 project/ 下的 .js 文件后，自动运行状态提取脚本刷新 state/
// 插件 API 对齐: tool.execute.after 钩子，签名 async (input, output) => {}
// input.tool = 工具名, input.args = 参数对象 (input.args.filePath)

export const MotaStateSync = async ({ $, directory }) => {
  const scriptPath = `${directory}/.opencode/skills/mota-mod-dev/scripts/read-state.mjs`;
  const projectPattern = /[/\\]project[/\\].*\.js$/;

  return {
    "tool.execute.after": async (input, output) => {
      try {
        if (input.tool !== "edit" && input.tool !== "write") return;
        const filePath = input.args?.filePath || "";
        if (!projectPattern.test(filePath)) return;

        await $`node ${scriptPath}`.quiet();
      } catch {
        // 状态刷新失败不阻断主流程，静默忽略
      }
    },
  };
};
