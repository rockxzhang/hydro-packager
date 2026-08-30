# Hydro 题包打包器（Electron 桌面应用）

把单个题目文件（**图片 / PDF / Word / Markdown**）变成可导入 **Hydro** 的题包，并自动打包成 zip。

## 功能
- **owner 起始编号**：用户只需填一个起始数字（默认 1000），应用自动对每题递增编号。
- **保存位置**：用户可改本地目录，应用自动在其下建立 `bank/` 文件夹。
- **tag 标签**：默认 1 个输入框，点 **`+`** 可添加多个。
- **上传文件**：图片(png/jpg/…) 直接交给**视觉模型**识别；PDF/Word/MD 先提取文本再交给模型。
- **生成测试点**：**10 / 50 二选一**。
- **模型分析**：填 OpenAI 兼容的 `Endpoint / Model / API Key`，应用让模型生成 **{题目描述, 参考C++解法, N 个输入/输出用例}**。
- **内置 g++ 校验**：用打包进去的 mingw g++ 编译参考程序并对每个用例跑一遍，确认输出一致。
- **打包 & 记录**：生成 `bank/<owner>/{problem.yaml, problem_zh.md, std/std.cpp, testdata/*}` 并压缩成 zip；界面**增量记录**每条（owner / 题目 / tag），本地持久化。
- **获取 Hydro 上传文件**：展示题包所在文件夹路径，可一键打开。

## 目录结构
```
hydro-packager/
  main.js            # 主进程(electron) + 所有 IPC
  preload.js         # 安全桥
  package.json
  renderer/index.html + renderer.js   # 界面
  services/
    config.js        # 设置(owner起始/目录/tag/测试点数/模型)
    records.js       # 增量记录(本地 JSON)
    parseFile.js     # 图片/PDF/Word/MD 读取
    analyze.js       # 调模型生成 {stmt, ref, cases}
    verify.js        # g++ 编译+跑用例
    build.js         # 写题包 + 压缩
    pipeline.js      # 编排 + owner 递增 + g++ 定位
    util.js
  scripts/copy-tools.js   # 打包前把 mingw g++ 拷进 tools/
  tools/mingw64/     # 内置 g++（由 copy-tools 从 gesp-bank/tools 拷贝，或自行放置）
```

## 运行（开发）
**前提：需要 Node.js 18+ 与 npm。**（注意：生成这个工程的开发机目前**没有安装 Node**，因此需在装有 Node 的机器上运行/打包。）

```bash
cd hydro-packager
npm install          # 安装依赖(electron/archiver/mammoth/pdf-parse 等)
npm run copyTools    # 把 gesp-bank/tools/mingw64 拷到 tools/（若该工具链不在，改 g++ 配置或放系统 g++）
npm start            # 启动
```

首次启动后：填模型 `Endpoint / Model / API Key` → 填 owner 起始 → 选目录(自动建 bank) → 添加 tag → 选文件 → 点“开始打包”。

## 打包成 Windows .exe
```bash
npm run dist         # 自动先拷 g++，再用 electron-builder 打成单文件 portable exe
```
产物：`dist/Hydro题包打包器.exe`（内嵌 mingw g++）。

## 说明
- 模型端必须是**支持视觉**的 OpenAI 兼容端点（图片会以 data URL 传给模型；PDF/Word/MD 只传文本）。
- 测试点由模型按题意生成（覆盖极值/边界/特殊/典型/随机），参考程序与这些用例已被内置 g++ 复核一致后再打包含。
- 记录保存在应用数据目录 `userData/data/records.json`，`config.json` 存设置，`owner.json` 存当前编号。
