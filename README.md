# AFTERTIDE　余潮

![An explorer illuminates the first seal at the mouth of a cave](./cover.jpg)

Explore a drowned archipelago with a lamp and a pair of folding wings. Find five seals, ring the Meridian bell and follow the whales home.

Play on a desktop with a keyboard, mouse and WebGL 2. The game starts in English. Click **EN / 中文** on the title screen or pause menu to switch languages. Progress is saved in this browser for the current site.

用一盏灯、一双折翼，探访海退去后的群岛。点亮五处岩印，敲响天穹钟城的钟，跟着鲸群回家。

请用电脑和键鼠游玩，推荐开启图形加速的 Chrome。首次启动默认英文，点击标题页右下角或暂停菜单中的 **EN / 中文** 切换语言。存档保存在当前浏览器和站点下。选择「继续探索」会从上次的岩印出发。

## Web deployment　网页部署

1. Open [Vercel New Project](https://vercel.com/new) and import [Rising0321/reactor-aftertide](https://github.com/Rising0321/reactor-aftertide) from GitHub.
2. Use the repository root, the **Other** preset and the **main** production branch. Keep the build settings from [vercel.json](./vercel.json). No secrets, packages or database are required.
3. Click **Deploy**. Open the production domain in a private window to verify public access before sharing it.

在 Vercel 导入 GitHub 仓库，项目根目录保持 `./`，框架选 **Other**，生产分支用 `main`。直接点击 **Deploy**。部署成功后，用无痕窗口测试正式域名，再把这个网址分享给朋友。

To preview the same static output locally, run the commands below and open [localhost:8768](http://localhost:8768/).

```sh
node scripts/build-web.mjs
python3 -m http.server 8768 --bind 127.0.0.1 --directory dist
```

The web build embeds a small opening still. It loads a playable version of the island first, then replaces individual textures and rock meshes as the full-resolution files arrive. If a background download fails, the initial asset stays in use. Browsers that deny storage can play for the current tab session.

网页先加载可操作的场景，再逐步换上高清贴图和岩石模型。遇到下载失败会保留已经加载的版本。浏览器禁止存储时，进度只在当前页面会话中有效。

## First flight　第一次飞行

Walk up to the stone at First Light. Tap Q to face it. Hold F until the circle fills, then turn right towards the bridge. Hold Space as you reach the bridge to open your wings. The spiral of wind carries you above the islands.

走近拾光岬的巨石，按 Q 对准石面，再长按 F 直到光圈填满。拿到折翼后向右转，朝洞口的桥跑去。到桥头时按住空格展开双翼，顺着螺旋气流升空。

| Keys | English | 中文 |
| --- | --- | --- |
| WASD · Z · Shift | Move · Walk slowly · Sprint | 移动 · 慢走 · 冲刺 |
| Mouse · ↑ ↓ ← → | Look around. If the cursor is visible, drag with the right button. | 转动视角。光标可见时按住右键拖动 |
| F / Left click | Hold to illuminate a seal or chime | 长按举灯，照亮岩印或音栓 |
| Q · Q + W | Face the objective · Follow the route | 对准目标 · 按住沿路前进 |
| Space | Jump, then hold to glide after unlocking wings | 跳跃，解锁折翼后长按滑翔 |
| M · E · R | Chart and fast travel · Pick up relic · Return to checkpoint | 海图与传送 · 拾取遗物 · 返回存档点 |
| Esc / P · V | Pause · Hide or show the interface | 暂停 · 隐藏或显示界面 |
| C · T · H · Enter | Photo mode · Film · Show or hide subject · Save PNG | 拍照模式 · 切换胶片 · 显隐人物 · 保存 PNG |

To test startup and asset fallbacks against the local static build, run `node tests/startup.cjs` with Chrome and Playwright. If you change the source textures or scanned meshes, regenerate `web/preview/` with `python3 scripts/prepare-preview.py` using Pillow, NumPy and meshoptimizer 0.2.30a0. The Vercel build uses the committed files.

## Demo

The 36-second English demo follows one continuous run from the title screen. Scripted inputs drive the same game simulation at 60 Hz. Chrome captures each frame at 1920 × 1080 and Web Audio renders the game soundtrack on the same clock. The lamp turns on at 10.54 s, wings unlock at about 12.1 s, and takeoff starts at 20.04 s.

## Development

For a single offline file, run `python3 build.py` with esbuild 0.25.9 on PATH and open the resulting `AFTERTIDE.html` in Chrome. The standalone build and demo video are local outputs. To work on the source, run `python3 -m http.server 8767 --bind 127.0.0.1` here and visit `http://127.0.0.1:8767/`. The local server exposes development controls only on the loopback host.

With the server running, Chrome installed, and Playwright available to Node, run `node tests/view.cjs nav tests/route.cjs` for a full route or prefix it with `LANG_TEST=zh` for Chinese. Test the static preview with `URL=http://localhost:8768/ node tests/view.cjs web tests/release.cjs`. For the offline build, use `URL="file://$PWD/AFTERTIDE.html" node tests/view.cjs release tests/release.cjs`.

To record a fresh take, run `FPS=60 RECORD=1 node tests/capture.cjs` and then `zsh tests/encode.zsh` with FFmpeg available. This writes about 2.4 GB of temporary frames under `.work/frames` and replaces the demo MP4.

## Credits

Independent project inspired by the supplied film and [Lovework’s Reactor project](https://www.lovework.studio/projects/reactor). The [Reactor Chip](https://www.reactor.inc/logo/symbol-black.svg) appears as the seal, sourced from [Reactor's brand page](https://www.reactor.inc/brand). This project has no official affiliation with Reactor.

Rendering uses [Three.js r180](./vendor/three.LICENSE). The sky, surfaces and rock scans use CC0 assets from Poly Haven — [Kloppenheim 06](https://polyhaven.com/a/kloppenheim_06_puresky), [Aerial Rocks 02](https://polyhaven.com/a/aerial_rocks_02), [Coast Sand Rocks 02](https://polyhaven.com/a/coast_sand_rocks_02), [Rock Boulder Cracked](https://polyhaven.com/a/rock_boulder_cracked), [Namaqualand Boulder 05](https://polyhaven.com/a/namaqualand_boulder_05), [Namaqualand Cliff 01](https://polyhaven.com/a/namaqualand_cliff_01) and [Rock Face 01](https://polyhaven.com/a/rock_face_01).
