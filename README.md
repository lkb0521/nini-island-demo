# 捏捏岛 · 商城与商品管理体验版

同一个页面提供买家和店主两种视角。试试在「管理后台」给草莓糯米喵打 8.5 折，切回「店铺前台」就能看到售价从 $49.00 变成 $41.65。

直接体验 [简体中文](https://nini-island-demo.proudserval32.chatgpt.site/?lang=zh) · [English](https://nini-island-demo.proudserval32.chatgpt.site/?lang=en) · [العربية](https://nini-island-demo.proudserval32.chatgpt.site/?lang=ar) · [Español](https://nini-island-demo.proudserval32.chatgpt.site/?lang=es) · [Français](https://nini-island-demo.proudserval32.chatgpt.site/?lang=fr) · [给 AI 的项目指南](AGENTS.md)

顶部地球图标可切换前后台语言。切换时会保留本轮修改、购物袋和收藏。阿拉伯语采用从右到左的布局。浏览器会记住语言偏好，链接里的 `?lang=zh`、`?lang=en`、`?lang=ar`、`?lang=es`、`?lang=fr` 优先。示例商品和横幅有五种语言的文案，自己填写的内容按原文展示。

五种语言都用美元计价，金额保留两位小数。运费 $8.00，折后商品小计满 $99.00 包邮，满 $159.00 赠礼。中文的 8.5 折对应其他四种语言后台的 15% 优惠。调整单价请在后台编辑商品原价。

## 把下面这段交给本地 AI 编程助手

> 请在当前工作目录克隆 https://github.com/lkb0521/nini-island-demo 。如果已有本地副本，先检查未提交的修改并复用该副本。读 README.md 和 AGENTS.md，用 npm start 启动，告诉我实际地址并在浏览器打开。先确认能看到店铺和商品管理，再按我提出的要求修改本地源码。检查电脑和手机布局，运行 npm test 并汇报结果。不要自动推送、发布或改动正式店铺。

这是公开的体验版仓库，任何人都能下载源码和商品图片。要在本机预览，请使用能在本机操作文件和终端的 AI 编程助手。若 AI 只能在云端运行，预览也在云端。也可直接从 GitHub 下载源码 ZIP，解压后用本地编程助手打开目录。

## 手动启动

电脑上有 Git 和 Node.js 18 或更高版本即可。没有第三方运行依赖，跳过 `npm install`。

```sh
git clone https://github.com/lkb0521/nini-island-demo.git
cd nini-island-demo
npm start
```

已从 ZIP 解压的用户直接进入含 `package.json` 的目录，运行 `npm start`。浏览器打开终端显示的地址，默认是 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。停止服务按 Ctrl+C。也可使用 `node scripts/serve.mjs`。

仅有 Python 3 时，用 `python3 -m http.server 4173 --bind 127.0.0.1 --directory public`。Windows 可把 `python3` 换成 `py -3`。页面使用同源子页面，需要通过 HTTP 预览，直接双击 HTML 可能无法运行。

## 修改哪里

| 想调整的部分 | 对应文件 |
| --- | --- |
| 顶部切换、重置和分享弹窗 | `public/index.html`、`public/demo.css`、`public/demo.js` |
| 店铺首页、商品列表、搜索和购物袋 | `public/front/index.html`、`style.css`、`shop.js` |
| 后台商品、折扣和首页宣传图 | `public/manage/index.html`、`admin.css`、`admin.js` |
| 图片裁剪 | `public/manage/crop.js`、`crop.css` |
| 初始商品、售价、轮播、分类和运费 | `public/seed.js` |
| 语言偏好、美元格式和示例商品翻译 | `public/language.js`、`public/catalog-locales.js` |
| 店铺界面翻译 | `public/front/messages.js` |
| 图片、字体和字体许可证 | `public/assets/` |

建议把优化需求说具体。例如「把手机端商品列表改成双列，价格和加购按钮对齐，长标题最多两行。保留桌面布局，给我看 390px 和 1280px 两种宽度的结果。」

- **体验数据**只在当前页面中保留。上传的商品图片和宣传图在浏览器中处理，刷新或点击「重置体验」就会清空。本项目不连接正式店铺的数据库、管理员账户、支付或订单服务。
- **源码修改**会保存在本地文件中。要更改每次打开时的默认信息，请编辑 `public/seed.js` 和相应素材。运行时的后台操作不会写回文件。
- **原版演示站**与本地代码独立。本地「分享」指向原版演示站，不会把本机的修改传给别人。需要交付修改时，可发补丁或由有权限的协作者提交 Pull Request。
- **验证**可运行 `npm test`，并按 [AGENTS.md](AGENTS.md) 里的步骤在浏览器验收。原版字体授权见 `public/assets/LICENSE-*.txt`。
