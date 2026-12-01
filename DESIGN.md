# デザインルール

## アイコン
- アイコンは Lucide だけを使う（https://lucide.dev）。他のアイコンや絵文字は使わない
- 大きさは 24px が基本。大きく見せるときは 48px。線の太さは 2 で固定
- 色は文字と同じ色（currentColor）。アイコンだけで意味を伝えず、必ず文字を添える

| 場所 | アイコン名 |
| --- | --- |
| タイトル | brain |
| 気圧 | gauge |
| リスク低め | circle-check |
| リスクやや高め | triangle-alert |
| リスク高め | octagon-alert |
| 頭痛あり | frown |
| 頭痛なし | smile |
| 記録 | notebook-pen |
| 週間予報 | calendar-days |
| 天気 | sun・cloud-sun・cloud・cloud-fog・cloud-drizzle・cloud-rain・cloud-snow・cloud-lightning（不明は circle-help） |

## 週間予報の並び
- カレンダーのように、7日を横に並べる。7日は画面の幅に収め、横に動かさない。幅 640px 以下は予報の文字を 11px にする（下の「文字の大きさ」の例外）
- 上から、日付と曜日、天気、気温、降水確率、リスク、気圧の幅、3時間の下がり幅

## 色（CSS 変数）
- --bg 背景、--card カード、--text 文字、--muted 補足の文字
- --low 緑、--mid 黄、--high 赤。リスクは色と、アイコンと、文字の3つで示す

## 余白・形
- 余白は 8px の倍数だけ（8、16、24、32）
- 角の丸みは カード 16px、ボタン 12px
- 文字の大きさは 3つだけ：本文 16px、見出し 20px、点数 64px

## ボタン
- 押せる大きさは高さ 48px 以上
- アイコン 1つ ＋ 文字 1つ
