# 机械设计计算选型工作台

纯白桌面式机械设计计算与选型工具。计算规则依据濮良贵《机械设计》第十版及 GB/T 标准，覆盖齿轮、蜗杆、丝杠、带传动、链传动、轴系零件、螺栓连接和弹簧。

## 功能

- 左侧零件库按类折叠：直齿圆柱齿轮、斜齿圆柱齿轮、直齿锥齿轮、圆柱蜗杆传动、滚珠丝杠、梯形丝杠、普通 V 带传动、滚子链传动、传动轴、深沟球轴承、普通平键、外六角头螺栓、内六角圆柱头螺钉、内六角沉头螺钉、圆柱螺旋压缩弹簧
- 中央参数化工程图：随参数实时重绘，支持缩放、尺寸标注和中心线开关
- 右侧参数检查器：工况与载荷、规格几何、材料与安全系数
- 底部分步计算书、尺寸受力汇总、公式依据
- 工况系数表与国标参数表弹窗，支持单击写入
- 参数自动保存到浏览器本地，刷新后继续上次计算
- 公式按教材阅读习惯排版：变量用斜体，下标和上标不再写成下划线，分式上下排列，根号横线盖住整个被开方式
- 公式、参数名和说明里的专业名词与符号，可单击或右键查看简短解释，再展开详细解释与示例

## 安装

安装包在 [GitHub Releases](https://github.com/aed698388-code/mech-design-workbench/releases/latest)。

Windows 下载 `MechDesignWorkbench-Setup-1.1.0-x64.exe`，双击后按提示安装。

macOS 下载对应芯片的磁盘映像：Apple 芯片用 `MechDesignWorkbench-1.1.0-arm64.dmg`，Intel 芯片用 `MechDesignWorkbench-1.1.0-x64.dmg`。打开后把 `MechDesignWorkbench` 拖到“应用程序”。窗口标题是“机械设计计算选型工作台”。当前安装包未做开发者签名，首次打开时如果系统拦截，可在“系统设置 → 隐私与安全性”里选择仍要打开。

## 开发

```bash
npm install
npm test
npm run dev
npm run build
```

开发服务器默认地址：`http://127.0.0.1:43123`

打包安装程序需要在对应系统上执行：

```bash
npm run dist:win
npm run dist:mac
```

安装包输出到 `release/`。Windows 安装包也可以在已安装 Wine 和 NSIS 的 Linux 上生成；macOS 磁盘映像需要在 macOS 上生成。
