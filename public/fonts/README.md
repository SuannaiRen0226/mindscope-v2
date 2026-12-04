# 中文字体（PDF 打印用）

PDF 打印视图（`/reports/[id]/print`）使用的 Noto Sans CJK SC 字体文件放在本目录：

- `NotoSansCJK-Regular.ttc`（约 20 MB）
- `NotoSansCJK-Bold.ttc`（约 19 MB）

这两个文件因体积较大未随代码推送到 GitHub。部署前请二选一补齐：

1. 从已交付的源码包 `mindscope-v2-final.zip` 中解压 `public/fonts/` 下的两个 `.ttc` 文件到本目录；
2. 或自行下载 Noto Sans CJK SC 的 Regular / Bold 字重文件，改名后放入本目录。

缺字体时应用仍可启动，但 PDF 导出与打印视图的中文可能无法正常渲染。
