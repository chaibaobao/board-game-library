# BOARD GAME LIBRARY · Chaiball

[打开收藏馆](https://chaibaobao.github.io/board-game-library/)

## 浏览和记录

点击两侧封面、拖动、触屏滑动或按方向键切换。点击中央封面查看资料与历史。筛选中的 1 至 12 人可逐一选择，13+ 表示能容纳至少 13 人。最佳人数支持单个数字或连续范围，例如 6-8，空白字段在展示时隐藏。随机按钮只在结果中抽取。

在「记录对局」填写玩家和时长。高分或低分模式按分数自动排名，同分并列，下一名跳号。手动模式允许不填分数，合作模式共用胜负。玩家姓名从已有记录中建议。本人按 Chaiball 精确识别，并列第一计胜。统计只包含当前浏览器中已录入的记录。

## 本地保存和迁移

修改及战绩保存在当前浏览器 IndexedDB，不会推送到 GitHub。不同设备、浏览器和本地 HTML 与在线站点之间不自动同步。清除站点数据或使用隐私模式可能丢失记录。定期用管理页「完整私人备份」保存 ZIP，换设备后导入。私人 ZIP 含玩家和分数，切勿放入公开仓库。导入私人包会覆盖本地记录，请先备份。

## 增加和发布

1. 在管理页新增或编辑，选择图片后保留原始宽高比，转为 WebP，长边最多 2000 像素，小图不放大。可以先不填未知字段。
2. 仅文字变化可以导出 games.json。图片有变化请导出「公开收藏」，解压后以 games.json 和 covers/ 更新仓库同名文件。JSON 单独导入不含图片，需保证图片路径已存在。保持游戏 id 不变以关联战绩。
3. 每次更新将 sw.js 第一行版本号递增。提交到 main，等待 Pages 发布，联网打开并在缓存完成后刷新。管理页改过的本地条目优先于线上资料，要使用新版本可导入新版公开包，战绩保留。
4. 也可以直接编辑 games.json，沿用已有字段。id 使用不重复的字母数字或短横线。weight 留空时可填写 level 为轻度、中度或重度。分类选项为德式、美式、身份推理、轻松聚会。旧版备份中已移除的分类会按当前收藏中的游戏编号转换，无法对应的自建条目归入轻松聚会，可再编辑。分类为个人整理，不是 BGG 官方分类。
5. 在本地通过静态 HTTP 服务打开项目，例如在目录执行 npx serve . 。单文件版可直接双击，属于独立快照。在线版首次联网加载后等待全部封面缓存成功才可离线访问。浏览器可能回收缓存。

## 数据说明

- 按 BGG 编号匹配 [2025 年数据集](https://www.kaggle.com/datasets/chik0di/board-games-dataset-complete-features) 的人数、时间和复杂度，缺失时采用 [2022 年 BGG 历史数据](https://www.kaggle.com/datasets/threnjen/board-games-database-from-boardgamegeek) 的人数、厂商时长和重度。最佳人数优先采用收藏者核对值与豪华版 BGG 投票，其他采用后者的 BestPlayers 推荐值。三款豪华版的重度取自 BGG Data Full 快照。年份指数据集版本，非实时数据，分数保留两位。具体编号见 games.json。
- [冰冷的她醒来之前](https://gamemarket.jp/game/177382)、《瞎掰王》、[血与刃的白蔷薇](https://www.186996.com/Boardgame/BladesRose.html) 的人数和时长为非 BGG 资料。没有核实的项目保留空值。葡萄酒庄园按 Essential Edition，情书按早期版，骇浪求生按 Lifeboat，风声按 The Message。
- sources.tsv 列出原图链接和尺寸。封面仅作收藏识别，权利归各发行方和原作者。哈姆农场、行动代号和血与刃的白蔷薇采用收藏者供图，8 张采用指定 BGG 版本，其他按编号从 [BGG Data Full](https://www.kaggle.com/datasets/sylvainballerini/bgg-data-full) 与历史快照匹配。图片按原始比例适配屏幕，不代表盒子的实际厘米尺寸。部分为英文版、其他版次、盒装实拍或低分辨率图。未配图的游戏显示名称。备份压缩使用 fflate，许可见 fflate-LICENSE.txt。

