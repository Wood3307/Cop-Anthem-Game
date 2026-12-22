# 小游戏接入

每关有一个独立的 JS 文件，已经在 [index.js](./index.js) 注册。保留 `export default null` 时，主线用一段对白或动作交代本关发生了什么，无需玩家点击占位按钮。准备接入时，把自己负责的文件改成默认导出的 `mount` 函数即可。开发时可以把本关的辅助模块放在同名子目录。

## 剧情交接

每个地点的台词都在 [story.js](../story.js)。先读对应章节的 `before`、`bridge` 和 `after`，确认自己负责的起止动作。

| 入口文件 | 玩家进入时 | 调用 `complete()` 时 | 主线负责的后续剧情 |
| --- | --- | --- | --- |
| [park.js](./park.js) | 苏比回想昨夜如何用报纸御寒 | 挡风尝试结束，仍然挨冻 | 为什么去岛上过冬 |
| [restaurant.js](./restaurant.js) | 苏比站在餐厅玻璃前 | 整理好衣服，推门 | 领班发现破鞋 |
| [window.js](./window.js) | 苏比拾起石头 | 石头击碎橱窗 | 警察追错人 |
| [diner.js](./diner.js) | 苏比点好四道菜 | 吃完，盘子摞好 | 结账并被赶出店 |
| [lady.js](./lady.js) | 苏比走近女子 | 说完搭讪的话 | 女子的意外答复与离开 |
| [theater.js](./theater.js) | 苏比开始装醉 | 跳舞引来围观 | 警察把他当大学生 |
| [umbrella.js](./umbrella.js) | 苏比看见门边的伞 | 那位先生追上来 | 对方承认伞是捡来的 |
| [church.js](./church.js) | 苏比在铁栏杆旁听琴 | 在心里哼完赞美诗 | 想起母亲和朋友，决定明早去皮货行找活儿 |

## 现有关卡参考

街景、过场和小游戏中的小人共用 [像素角色](../art/actors.js)，对话使用 [像素头像](../art/portrait.js)。只有报纸御寒的长椅和整理仪表的镜前特写使用单独绘制的人物图，两张图都在进入对应小游戏时加载。

- [park.js](./park.js) 管理选报纸、旋转、拼合和阵风演出。[park/bench.js](./park/bench.js) 绘制长椅和人物，[park/papers.js](./park/papers.js) 描述报纸的图案与折角。
- [restaurant.js](./restaurant.js) 管理限时、重试、手势和推门。[restaurant/mirror.js](./restaurant/mirror.js) 根据五项独立进度绘制倒影，结尾使用同一套坐标下移到 [鞋子](./restaurant/shoes.js)。
- 两关使用 [stage.js](./stage.js) 的帧循环和键盘输入。[touch.js](./touch.js) 把鼠标、触屏和触控笔转换成 480 × 270 坐标，处理拖到画布外、取消触摸和窗口失焦。[foley.js](./foley.js) 把短音效接入全局音量，退出时停止声音。
- 运行 `node --test test/gestures.test.js test/opening.test.js` 检查形状匹配、动作计分、计时、重试、跳过和清理。
- [theater.js](./theater.js) 按两个四分音符一个动作计时，慢练时指针停在判定区中心。[umbrella.js](./umbrella.js) 用 `advance(state, stride)` 计算双方落点，敲伞时传 0。到红旗还差三格时可再敲一次伞。
- [church.js](./church.js) 的三句旋律用琴键位置 1–5 编排。示范和复奏期间暂停背景曲，退出时由中止信号恢复。运行 `node --test test/finale.test.js` 检查后三关的输入、容错和退出清理。

## 最小接入示例

开发时将下列代码放进自己负责的空入口（如 `theater.js`）可以测试按钮和退出行为。正式玩法只需沿用同一套入口和结束信号。

```js
export default function mount({ id, root, signal, sound, complete, skip, cancel }) {
  const label = document.createElement('p');
  label.textContent = id;
  root.append(label);

  function button(text, action) {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = text;
    node.addEventListener('click', action, { signal });
    root.append(node);
  }

  button('完成动作', () => {
    sound.play('confirm');
    complete({ score: 100 });
  });
  button('跳过', () => skip());
  button('返回街区', () => cancel());

  const timer = setInterval(() => { label.textContent += '.'; }, 1000);
  return () => clearInterval(timer);
}
```

## 生命周期

- `id` 是章节标识。每次进入都有新的 `root`，宽高为宿主的 100%。只在这个元素内挂载 DOM 或 Canvas。主线负责地图、对话、转场和存档。
- `sound` 是全局音效实例。使用 `sound.play(name)` 复用音效和静音设置。可选值为 `click`、`step`、`glass`、`door`、`coin`、`fall`、`bell`、`note`、`confirm`。
- 小游戏可在演出节点调用 `sound.cue?.('shoes')` 切换曲目，或用 `sound.cue?.(null)` 暂停伴奏、保留操作音。回到主线时由 [剧情配乐](../music/direction.js) 接管。节奏关可读取 `sound.elapsed` 获取当前曲目已演奏的秒数，音频不可用时该值为 `null`，用帧计时继续游戏。
- `complete(result?)` 直接进入 `after`。原著路线保存对应的成绩，善意路线保存行动。独立选关只显示当次结果。
- `impact(score?)` 在主线行动实际发生时立即记录，退出会继续剧情。已有最终成绩时传入数字，否则不传，正常完成后再用 `complete` 提交成绩。
- `skip()` 播放 `bridge` 再进入 `after`。比如跳过投掷时，过场会补上石头飞出和碎玻璃声。未接入的关卡也走这条路径。
- `cancel()` 在行动前让主角回到当前场景，可以再次尝试。行动后会从已记录的节点继续。每局只有首次结束信号有效。
- 退出后 `signal.aborted` 为真。事件监听器使用 `{ signal }`，异步加载可以把 `signal` 传给 `fetch` 等 API。等待结束后先检查 `signal.aborted`。定时器、动画帧、自建音频等资源通过返回的清理函数释放。
- `mount` 可以同步或异步，返回清理函数或不返回值。Promise 完成不会自动推进剧情。初始化抛错或拒绝时交给宿主的 `onError`，普通事件回调中的异常请在小游戏内部处理。
- 宿主调用 `startMinigame(id, { root, sound, onComplete, onSkip, onCancel, onError })`，立即获得 `dispose()`。它用于离开页面、按 Esc 或切换关卡，静默清理且可重复调用。同一宿主启动新关卡也会停止旧实例。旧实例延迟返回的清理函数会执行，旧回调无法推进新关卡。

在仓库根目录运行 `node --test test/minigames.test.js`，再运行 `npm run dev`。实机确认完成后不会重播同一动作，跳过仍衔接自然，取消后可以重进，切走后没有残留音效、按键或计时器。
