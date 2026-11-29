# sb6657.cn 油猴脚本

这里维护斗鱼和抖音直播间使用的两份油猴脚本。安装请使用官网地址，已安装的脚本会通过相同地址接收更新。

| 平台 | 源码 | 官方安装与更新地址 |
| --- | --- | --- |
| 斗鱼 | [sb6657.user.js](./sb6657.user.js) | [安装斗鱼脚本](https://sb6657.cn/sb6657.user.js) |
| 抖音 | [douyin++.user.js](./douyin%2B%2B.user.js) | [安装抖音脚本](https://sb6657.cn/douyin++.user.js) |

## 发布

1. 修改对应脚本，并递增文件头的 `@version`。版本格式为 `vYYYY.MM.DD.NN`，当天首次发布用 `01`。直播间的「检查更新」从 `GM_info.script.version` 读取已安装版本。保留文件头里的官方安装与更新地址。
2. 在仓库根目录运行 `node scripts/build.mjs <输出目录>` 可本地验证并生成发布文件。使用 Node.js 22 或更新版本，输出目录选在工作区以外。
3. 推送脚本或发布流程的改动到 `main`，或在 GitHub Actions 手动运行「发布油猴脚本」。工作流根据脚本头生成两份脚本、对应的 gzip 文件和 [版本清单](https://sb6657.cn/userscripts.json)，以 GitHub App 身份提交到 [Pages 发布仓](https://github.com/sb6657-cn/sb6657-cn.github.io)。发布提交说明包含脚本源码提交 SHA。

脚本和官网分别发版。官网的[脚本介绍页](https://sb6657.cn/Tampermonkey)会读取版本清单显示版本和日期。

## 许可证

脚本使用 MIT 许可证，作者见各脚本文件头。[许可证全文](./LICENSE)
