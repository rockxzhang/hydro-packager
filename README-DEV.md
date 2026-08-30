# 开发 / 提交 / 发布流程（README-DEV）

本仓库是 **Hydro题包打包器** 的源码 + 版本控制。工作目录即仓库（`D:\hydro-packager`），依赖已装好、可构建。

## 环境（已就绪，勿提交这些）
- `node_modules/`（依赖）
- `tools/mingw64/`（内置 g++，由 copyTools 拷入）
- `node-v20.18.0-win-x64/`（便携 Node）
- `node.msi`（自动安装 Node 用）
以上均在 `.gitignore` 内，不会进入版本库。

## 日常开发
改代码 → 本地预览：
```bash
npm start            # 运行 Electron 应用（需 node 在 PATH，或用便携 node）
```
在 Windows 下若 node 不在 PATH：
```powershell
$env:PATH = "D:\hydro-packager\node-v20.18.0-win-x64;$env:PATH"; npm start
```

## 版本控制（git）
```bash
cd D:\hydro-packager
git status              # 查看改动
git add -A              # 暂存
git commit -m "说明"     # 提交
git log --oneline       # 历史
git push origin master  # (若有远程) 推送
```

## 一键发布（版本号 + 安装包 + PDF + 提交）
```bash
npm run gitrelease
```
这一步自动：
1. `git add -A` + `git commit`（源码提交，信息含版本号）
2. `npm run release`：读取/递增发布版本号（初始 `V1.0.1000`）
3. electron-builder 打出 `release/V1.0.<N>/Hydro题包打包器-V1.0.<N>.exe`
4. 用 Python 生成 `使用说明.pdf` 到同目录

产物在 `release/V1.0.<N>/`。每次发布生成一个**按版本号命名的文件夹**。

## 手动构建（等同 release，不自动提交）
```bash
npm run release        # 只打版本化安装包+PDF，不 git commit
npm run dist           # 旧口径：打到 dist/
```

## 说明
- 源码**不含真实 API Key**：`config.js` 优先读环境变量 `DEEPSEEK_API_KEY`，其次读本地 gitignored 文件 `services/secrets.local.js`（该文件可放真实 key，但它**不入库**），否则用占位符。公开仓库安全，无需私有。
- 首次推送需你的 SSH 公钥（已加）：远程走 `ssh.github.com:443`。若改动配置，push 用 SSH 最稳定。
- `.gitattributes` 已统一换行（LF）；`.gitignore` 忽略依赖/工具链/构建产物/密钥相关文件。
