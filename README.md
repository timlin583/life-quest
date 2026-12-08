# Life Quest 像素生活養成器

把現實生活變成像素 RPG：完成任務、專注修練換取 EXP、屬性與挑戰券，再到地牢用魂系戰鬥（翻滾、格擋、完美彈反）挑戰 Boss。

東華大學資管系 期末個人專題。

## 遊玩

直接開啟 GitHub Pages 網址，或在本機執行：

```bash
python3 -m http.server 8000
# 瀏覽 http://localhost:8000
```

> 需透過 HTTP 開啟（不要直接雙擊 index.html），否則音樂與圖片會被瀏覽器擋下。

## 操作

| 營地 | |
|---|---|
| WASD／點擊地面 | 移動 |
| E／點擊人物 | 互動 |

| 地牢 | 滑鼠＋鍵盤 | 手把 |
|---|---|---|
| 攻擊（失衡時＝處決） | 左鍵 | RB |
| 格擋／出手瞬間＝完美彈反 | 右鍵 | LB |
| 翻滾（無敵） | 空白鍵 | A |
| 蓄力重擊 | Shift＋左鍵 或 F | RT |
| 戰技・一閃 | Q | X |
| 元素瓶 | E | B |
| 換武器 | 滾輪／1–4 | Y |
| 暫停 | Esc | Start |

## 畫面與特效

- 像素光照：環境色 × 抖動色階光圈，營地依現實時間變化日夜，地牢每關不同色調
- 即時陰影：火把與玩家提燈被柱子、牆壁遮擋，影子隨火焰搖晃；角色影子背向光源
- 完美彈反衝擊畫面：兩格黑白反相、色差、放射速度線
- 最後一擊慢鏡頭：拉近、慢動作、聚光
- 戰鬥痕跡：血跡、刀痕、裂地、焦痕留在地上直到離開房間
- 水面倒影（角色、樹、瀑布）與會被撥開的高草叢

## 專案結構

```
src/        原始碼（app.js 核心系統、hub.js 營地、game.js 戰鬥、mapgen.js 地牢生成、audio.js 音訊）
assets/     圖片、字型、音樂與音效
build.py    將 src/ 打包成單一 index.html
index.html  打包後的遊戲
```

修改 `src/` 後執行 `python3 build.py` 重新產生 `index.html`。

## 技術

HTML5 Canvas 2D、Web Audio API、Gamepad API、localStorage 存檔；無任何框架或後端。

## 素材授權

- 美術：0x72 DungeonTileset II（CC0）、zuujis Terrain Tiles（CC0）
- 字型：俐方體 11 號（OFL）、Noto Sans TC（OFL）
- 音樂（OpenGameArt，CC0）：RandomMind、MintoDog、Tarush Singhal、Eldritch Grim
- 音效（CC0）：Vehicle《Fantasy Weapons SFX》、qubodup、TinyWorlds、Kenney
