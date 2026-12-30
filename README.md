# ShadowTide · 影潮

用投影仪自带的对焦摄像头，把墙面变成能回应手影的「潮汐花园」。伸手划过花心，光圈会跟着影子移动，水母会沿着光路游出。

An offline Android projector app that tracks hand shadows with the built-in autofocus camera. Tested on the Redmi Projector 2 Pro.

![潮汐花园实机截图，水母在两朵发光的花之间游动](docs/preview.png)

## 2.2 新增的六个场景

以下是本地浏览器中运行试玩逻辑的画面。

| 樱花飘落 | 指尖烟花 | 梦幻泡泡 |
| --- | --- | --- |
| ![樱花](docs/sakura.png) | ![烟花](docs/fireworks.png) | ![泡泡](docs/bubble.png) |
| 挥手掀起花瓣，改变花瓣飘落的方向 | 停住至少 0.4 秒，移开手影引爆。蓄力约 1.15 秒达到最大范围 | 手影碰到气泡就能戳破并计分 |

| 水果切切乐 | 光影画板 | 引力星球 |
| --- | --- | --- |
| ![切水果](docs/fruit.png) | ![画板](docs/ink.png) | ![星球](docs/orbit.png) |
| 快速划过水果，挥动轨迹可以同时切开多个目标 | 移动手影绘制光线，移出画面约半秒再落笔换色，下键清空 | 用手影吸引星尘，移开后星球回到中央附近 |

## 原有的四个场景

| 锦鲤听雨 | 流萤山谷 | 星图漫游 |
| --- | --- | --- |
| ![锦鲤](docs/koi.png) | ![流萤](docs/valley.png) | ![星图](docs/stars.png) |
| 用手影带领鱼群，移动时留下涟漪 | 停住手影聚集萤火虫，移开后放飞 | 按任意顺序划过星星，全部点亮后切换星图 |

原有的潮汐花园保留花朵、水箱和气泡瓶互动。应用记住上次选中的场景，切换时沿用当前定位和配乐。

## 运行条件

在 Redmi 投影仪 2 Pro（设备代号 redi，Android 11，32 位，WebView 121）上测试。其他机型还需验证。应用使用摄像头 0 的 320 × 240 NV21 预览，镜头必须能看到投影区域。建议使用平整浅色墙面，避免阳光直射。

相机只在应用前台工作，画面在内存中处理。应用不申请网络权限，不保存照片，只在本机保存场景选择、最近的定位坐标和静音偏好。

## 安装与体验

先按下文构建 Tide.apk。电脑连接投影仪后，执行以下命令，将 DEVICE 替换为 adb devices 显示的投影仪序列号。

~~~powershell
adb devices
adb -s DEVICE install -r Tide.apk
adb -s DEVICE shell am start -n local.tide.redi/.Tide
~~~

1. 在应用列表中找到「潮汐花园」。首次启动时允许使用摄像头。
2. 看到五个白点后保持墙面无遮挡，等蓝色背景采样完成。
3. 把手靠近墙，指尖朝上，慢慢移动手影。试着划过花心、水箱和气泡瓶。

| 遥控器 | 功能 |
| --- | --- |
| 确定 | 重新校准 |
| 左 / 右 | 循环切换十个场景 |
| 上 | 试玩当前场景，星图中每次点亮一颗星 |
| 下 | 重置当前场景 |
| 菜单或播放暂停 | 切换配乐 |
| 返回 | 退出并释放摄像头 |

如果移动过投影仪，先清空光路再按确定。定位超时会尝试复用上一次的坐标。手影较淡时，可以调暗环境灯。应用一次跟踪一个主要阴影，快速动作会有跟随延迟。

## 从源码构建

需要 Windows、PowerShell 7、JDK 11、Android SDK Platform 30 和 Build Tools 34.0.0。设置 ANDROID_HOME 指向 SDK，并确保 java、javac 和 keytool 在 PATH 中。

~~~powershell
./build.ps1
~~~

脚本在仓库根目录生成 Tide.apk，使用本机用户目录下的 .android/tide-redi.jks 测试签名。请保留密钥以便覆盖升级。正式分发时请使用自己的发布签名。

可选用 Node.js 运行场景逻辑测试，覆盖十个场景的循环与试玩、三张星图的完成与重置，以及六种新交互。

~~~powershell
node tests/scenes.cjs
~~~

## 工作原理与测试

- [Tide.java](Tide.java) 通过四个角点建立透视映射，用中心点校验。Android 原生视图绘制光标和拖尾。
- [Tracker.java](Tracker.java) 在 160 × 90 的网格上比较实时亮度与背景亮度，补偿曝光变化，提取主要阴影的末端。
- [scenes.js](assets/scenes.js) 管理场景切换和早期场景。[play.js](assets/play.js) 实现六种新交互，按相邻手影坐标之间的线段检测切水果及戳泡泡。
- [tide.html](assets/tide.html) 在本机 WebView 中绘制 640 × 360 动画并缩放至全屏。[配乐](res/raw/tide.ogg) 为 43 秒器乐循环。

退出应用后可启动九点自测，程序会依次投射九个暗斑，并记录摄像头识别结果。

~~~powershell
adb -s DEVICE shell am start -n local.tide.redi/.Tide --ez check true
adb -s DEVICE logcat -s TideRedi:I
~~~

2.0 版本在本机的九个位置全部识别，发出绘制指令到识别暗斑的耗时中位数为 427 毫秒，范围为 368 至 634 毫秒。真人手势到光标显示的端到端延迟尚未测量。

## 来源与许可

场景改编自 [riamstam/SpaceAlive 的潮汐花园](https://github.com/riamstam/SpaceAlive/blob/76429aba3c2ffb3d1574be10b969d4eb2772a676/show/tide.html)，保留[上游 MIT 许可](assets/LICENSE)。本版将定位与追踪移到 Android，新增全屏手影交互、遥控操作和使用 Sound 生成的原创配乐。
