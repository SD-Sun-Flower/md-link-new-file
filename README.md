[README.md](https://github.com/user-attachments/files/31066969/README.md)
# MD 链接新建文件（F10）

在 Markdown 文件中，把光标放到 `[[名字]]` 内部（`[[` 和 `]]` 之间任意位置），按下 **F10**，插件会在当前工作区的**根目录**创建 `名字.md`：

- 文件不存在 → 只创建，**不打开**，不打断当前工作；
- 文件已存在 → 不做任何操作，不会覆盖；
- 支持 `[[子目录/名字]]`（自动创建子目录）和 `[[名字#标题]]`、`[[名字|别名]]`；
- 支持多光标批量创建。

## 安装

方式一（推荐）：把本文件夹复制到 VS Code 的扩展目录，然后重启 VS Code：

```bash
mkdir -p ~/.vscode/extensions
cp -r md-link-new-file ~/.vscode/extensions/
```

重启后打开任意 Markdown 文件即可使用。

方式二：在 VS Code 中打开本文件夹，按 **F5**（使用自带的 `.vscode/launch.json`）进入"扩展开发宿主"调试运行。

## 使用

1. 打开一个 Markdown 文件（需处于某个工作区中）；
2. 光标放在 `[[名字]]` 内，按 `F10`；
3. 根目录下生成 `名字.md`，当前文件与光标位置保持不变，结果以状态栏提示显示。

也可以按 `Ctrl+Shift+P` 输入命令 **"MD 链接新建文件"** 来执行。

## 自定义

- 修改快捷键：编辑 `package.json` 中 `contributes.keybindings` 的 `key` 字段。
- 让其他语言（如 mdx）也生效：把 `when` 改为
  `editorTextFocus && editorLangId == markdown || editorLangId == mdx`，
  并在 `activationEvents` 中加上对应的 `onLanguage:` 条目。
