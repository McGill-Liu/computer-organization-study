import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import data from "./data.json";
import originals from "./original.json";
import "./style.css";
import chap from "./chapters.json";
import "./warm.css";

const { Q, P } = data;
Object.assign(Q, chap);
const figures = import.meta.glob("./fig/*.png", {
  eager: true,
  import: "default",
});
const chapterNos = [1, 2, 3, 4, 5, 6, 8, 9];
const names = [
  "计算机系统概述",
  "数据表示与编码",
  "运算器与浮点运算",
  "存储系统",
  "指令与寻址",
  "CPU 与控制器",
  "总线与通信",
  "输入输出与中断",
];
const chapterIds = names.map((_, i) =>
  Object.keys(chap).filter((k) => chap[k].m === i),
);
const fixes = { 351: true, 867: true, 828: true };
const ids = Object.keys(originals);
for (const id of ids) {
  const { prompt, lines } = originals[id];
  Q[id].t = prompt;
  if (id[0] === "一")
    Q[id].o = lines.slice(1, 5).map((s) => s.trim().slice(1).trim());
}
function Text({ value }) {
  return value
    .split(/(<sup>.*?<\/sup>|<sub>.*?<\/sub>)/g)
    .map((s, i) =>
      i % 2
        ? React.createElement(s.slice(1, 4), { key: i }, s.slice(5, -6))
        : s,
    );
}
const label = (k) =>
  chap[k]
    ? "第" +
      chapterNos[chap[k].m] +
      "章 · 练习 " +
      (chapterIds[chap[k].m].indexOf(k) + 1)
    : k.startsWith("练")
      ? "变式 " + k[1]
      : "作业 " + k[0] + "." + k.slice(1);
const objective = (k) => (chap[k] ? !!chap[k].a.length : "一三".includes(k[0]));
const initial = JSON.parse(localStorage.getItem("coStudy2") || "{}");
function App() {
  const [state, update] = useState(initial);
  function patch(fields) {
    const next = { ...state, ...fields };
    localStorage.setItem("coStudy2", JSON.stringify(next));
    update(next);
  }
  return (
    <>
      <header>
        <div>
          <b className="brand">
            <i>组</i>计组速记
          </b>
        </div>
      </header>
      <main>
        <Sprint state={state} patch={patch} />
      </main>
    </>
  );
}
function Figures({ id, only }) {
  return Q[id].p
    .filter((n) => !only || n === only)
    .map((n) => (
      <figure key={n}>
        <img src={"data:image/png;base64," + P[n]} />
        <figcaption>
          作业原图 · {["I/O 接口", "硬布线控制器", "微程序控制器"][n - 11]}
        </figcaption>
      </figure>
    ));
}
createRoot(document.getElementById("root")).render(<App />);
function Sprint({ state, patch }) {
  const [bank, setBank] = useState(state.flashBank || "hw");
  const [show, setShow] = useState(false);
  const [pick, setPick] = useState("");
  const lists = { hw: ids, chap: chapterIds.flat(), ...chapterIds };
  const categories = ["选择题", "填空题", "计算题", "简答题", "叙述题"];
  const type = (x) =>
    Q[x].o.length
      ? 0
      : objective(x)
        ? 1
        : x.startsWith("二") ||
            ["128", "139", "145", "155", "161", "174"].includes(x)
          ? 2
          : x.startsWith("五")
            ? 4
            : 3;
  const groups = categories.map((_, i) =>
    lists[bank].filter((x) => type(x) === i),
  );
  const list = groups.flat();
  const old = state.flash?.[bank] || 0;
  const pos =
    state.sortedFlash?.[bank] ??
    (old === lists[bank].length
      ? old
      : Math.max(0, list.indexOf(lists[bank][old])));
  const [expanded, expand] = useState(false);
  const status = (x) =>
    state.recall?.[x] ?? (state.errors?.[x]?.includes("速记") ? 1 : 0);
  const number = (x) =>
    originals[x] ? x.slice(1) : chapterIds[chap[x].m].indexOf(x) + 1;
  const id = list[pos],
    q = Q[id];
  const favorites = state.favorites || [];
  const saved = favorites.includes(id);
  const starred = groups.map((items) =>
    items.filter((x) => favorites.includes(x)),
  );
  const total = starred.flat().length;
  function toggleFavorite() {
    patch({
      favorites: saved ? favorites.filter((x) => x !== id) : [...favorites, id],
    });
  }
  function questionGroups(rows) {
    return rows.map(
      (items, i) =>
        items.length > 0 && (
          <div key={i}>
            <h4>
              {categories[i]} · {items.length}
            </h4>
            {items.map((x, j) => (
              <React.Fragment key={x}>
                {bank === "chap" && chap[items[j - 1]]?.m !== chap[x].m && (
                  <small className="chapter">
                    第 {chapterNos[chap[x].m]} 章
                  </small>
                )}
                <button
                  title={label(x)}
                  aria-current={x === id ? "step" : undefined}
                  aria-label={
                    label(x) + " " + ["未标记", "没记住", "记住了"][status(x)]
                  }
                  className={
                    "tile mem" +
                    status(x) +
                    (favorites.includes(x) ? " starred" : "")
                  }
                  onClick={() => move(list.indexOf(x))}
                >
                  {number(x)}
                </button>
              </React.Fragment>
            ))}
          </div>
        ),
    );
  }
  function move(next, grade) {
    expand(false);
    setShow(false);
    setPick("");
    patch({
      sortedFlash: { ...state.sortedFlash, [bank]: next },
      ...(grade ? { recall: { ...state.recall, [id]: grade } } : {}),
    });
    scrollTo(0, 0);
  }
  function select(x) {
    setBank(x);
    expand(false);
    setShow(false);
    setPick("");
    patch({ flashBank: x });
  }
  const short = {
    73: "存储程序＝预存指令与数据，自动取指执行。机器字长＝一次处理位数。存储单元＝一个地址对应的空间。容量＝总存储量。主机＝CPU＋内存。虚拟机＝软件模拟的机器。CPU＝中央处理器。ALU＝算术逻辑单元。CPI＝平均每条指令的周期数。MIPS＝每秒百万条指令数。",
    85: "五大部件 · 指令和数据均用二进制 · 存储程序（核心）",
    93: "运算器计算，控制器发令，存储器保存，输入设备送入，输出设备送出。",
    102: "操作系统管资源，语言处理程序翻译代码，数据库管理系统管理数据。",
    109: "内存可直接访问、快、容量小；外存需调入、慢、容量大、长期保存。",
    115: "取指阶段读指令，执行阶段读写数据。",
    120: "一次传输、一次运算、一个存储单元、一条指令的位数。四者可不同。",
    145: "11001101、01010110、11101010、01100101",
    161: "0000 0000 0101 0011、1111 1111 1001 1011、1111 1111 1101 1011、0000 0000 0111 0110",
    477: "寄存器在 CPU 内，最快最小。主存可直接访问。外存慢、容量大、长期保存。",
    482: "兼顾速度、容量和成本。Cache 小而快，主存放运行中的程序，辅存大而便宜。",
    595: "一条指令、一次运算、一个存储单元的位数。指令可为半字、单字或多字长。",
    602: "零地址可隐含操作数。一地址可有一个操作数，也可另有隐含操作数。",
    642: "用空余地址字段扩展操作码，增加可表示的指令种类。",
    652: "0 次：立即、寄存器。1 次：直接、寄存器间接、相对、基址、变址。含取指 4 次：二次内存间接。",
    924: "数据双向，地址通常单向。复用靠时序，先地址后数据。",
    929: "串行逐位，线路少、适合远距离。并行多位同时传，线路多、适合短距离。",
    962: "查询反复等待，中断就绪通知，DMA 硬件成块直传。",
    974: "准备（保护现场）→ 处理（中断服务）→ 结尾（恢复现场并返回）。",
    二1: "4 MB · 8 片",
    二2: "左移 92H · 右移 E4H",
    二3: "1111 0110，−10，未溢出",
    二4: "1 0 001 00110",
    五3: "PC → MAR，M[MAR] → MDR → IR，PC + 1 → PC，0 → ACC",
    四1: "存取时间＝启动到完成。周期＝连续启动最小间隔。带宽＝每秒最大传输量。",
    四2: "集中死区长，分散周期加倍，异步定时逐行刷新、死区短。",
    四3: "全相联任意行，直接映射固定行，组相联固定组内任意行。",
    四4: "改进芯片工艺 · 多体并行 · 引入 Cache",
    四5: "分阶段重叠执行。资源相关、数据相关、控制相关。",
    四6: "共享的信息传输通道。数据、地址、控制总线。",
    四7: "协调使用权和传送时序。同步统一时钟，异步请求应答。",
    五1: "CPU 与外设间的连接电路。控制、缓冲、状态、转换、请求、选择。",
    五2: "无条件直接传，查询循环检测，中断就绪通知 CPU，DMA 控制器直接搬运。",
    五4: "硬布线靠逻辑电路，快、难改。微程序读控制存储器，较慢、易改。",
  };
  return (
    <div className="memory">
      <article className="sprint">
        <div className="bar">
          <button
            className={bank === "hw" ? "primary" : ""}
            onClick={() => select("hw")}
          >
            期末作业 · 29
          </button>
          <button
            className={bank !== "hw" ? "primary" : ""}
            onClick={() => select("chap")}
          >
            章节练习 · 171
          </button>
        </div>
        {bank !== "hw" && (
          <select value={bank} onChange={(e) => select(e.target.value)}>
            <option value="chap">全部章节</option>
            {names.map((n, i) => (
              <option key={i} value={i}>
                {n} · {chapterIds[i].length}
              </option>
            ))}
          </select>
        )}
        <button className="jump" onClick={() => expand(!expanded)}>
          {expanded ? "收起题号" : "全部题号"} · {list.length}
        </button>
        {q ? (
          <div key={id}>
            <div className="line">
              <small>
                {label(id)}　{pos + 1} / {list.length}
              </small>
              <button
                className="favorite"
                aria-pressed={saved}
                onClick={toggleFavorite}
              >
                {saved ? "★ 已收藏" : "☆ 收藏"}
              </button>
            </div>
            <div className="bar">
              <button disabled={pos === 0} onClick={() => move(pos - 1)}>
                ← 上一题
              </button>
              <button
                disabled={pos === list.length - 1}
                onClick={() => move(pos + 1)}
              >
                下一题 →
              </button>
            </div>
            <h2>
              <Text value={q.t} />
            </h2>
            {q.o.map((v, i) => {
              let l = "ABCD"[i];
              return (
                <button
                  className={
                    "choice " +
                    (show && l === q.a[0] ? "ok" : pick === l ? "active" : "")
                  }
                  disabled={show}
                  key={l}
                  onClick={() => setPick(l)}
                >
                  {l}　<Text value={v} />
                </button>
              );
            })}
            {show ? (
              <>
                <section className="example">
                  <b>
                    {q.o.length
                      ? "原答案 " + q.a[0] + (fixes[id] ? "　另解 C" : "")
                      : objective(id)
                        ? q.a.join("　/　")
                        : short[id]}
                  </b>
                  {!objective(id) &&
                    chap[id]?.raw
                      .filter((x) => typeof x === "number" && x !== 8)
                      .map((x) => (
                        <img
                          key={x}
                          src={figures["./fig/image" + x + ".png"]}
                        />
                      ))}
                </section>
                <div className="bar">
                  <button onClick={() => move(pos + 1, 1)}>没记住 →</button>
                  <button className="primary" onClick={() => move(pos + 1, 2)}>
                    记住了 →
                  </button>
                </div>
                {originals[id] && <Figures id={id} />}
              </>
            ) : (
              <button
                className="primary choice"
                style={{ textAlign: "center" }}
                onClick={() => setShow(true)}
              >
                揭晓答案
              </button>
            )}
          </div>
        ) : (
          <>
            <h2>本轮结束</h2>
            <button onClick={() => move(list.length - 1)}>← 上一题</button>
            <button onClick={() => move(0)}>再背一轮</button>
          </>
        )}
      </article>
      <aside className={"numbers " + (expanded ? "expanded" : "")}>
        <div className="line">
          <b>全部题号</b>
          <button
            className="favorite"
            onClick={(e) =>
              e.currentTarget
                .closest("aside")
                .querySelector(".savedList")
                .scrollIntoView({ block: "start" })
            }
          >
            ★ 收藏 {total} ↓
          </button>
          <button className="jump" onClick={() => expand(false)}>
            关闭
          </button>
        </div>
        <div className="legend">
          {["未标记", "没记住", "记住了"].map((label, i) => (
            <small key={i} className={"mem" + i}>
              {label} {list.filter((x) => status(x) === i).length}
            </small>
          ))}
        </div>
        {questionGroups(groups)}
        <section className="savedList" aria-label="收藏题号">
          <b>★ 收藏题号 · {total}</b>
          {total ? (
            questionGroups(starred)
          ) : (
            <p>点题目旁的「☆ 收藏」，把重难点放在这里。</p>
          )}
        </section>
      </aside>
    </div>
  );
}
