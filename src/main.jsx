import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import data from "./data.json";
import originals from "./original.json";
import walkthrough from "./walk.json";
import content from "./lessons.txt?raw";
import "./style.css";
import chap from "./chapters.json";
import concepts from "./concepts.js";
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
const summaries = [
  "五大部件、软硬件与存储程序",
  "原反补码、字节序、奇偶校验",
  "补码加减、溢出、浮点规格化",
  "存储容量、DRAM 刷新与 Cache",
  "指令格式、有效地址与程序转移",
  "寄存器、指令周期、流水线",
  "总线分类、仲裁与传输时序",
  "接口框图、中断响应与 DMA",
];
const homework = [
  "一2 一1 一3 三1",
  "三2 一5 一6",
  "二4 二3 二2",
  "四1 四2 四3 四4 二1",
  "一10 一9",
  "一7 一4 一8 四5 五4 五3",
  "三3 四6 四7",
  "五2 五1 一11",
].map((s) => s.split(" "));
const chapterIds = names.map((_, i) =>
  Object.keys(chap).filter((k) => chap[k].m === i),
);
const modules = homework.map((h, i) => [...h, ...chapterIds[i]]);
const all = modules.flat();
const fixes = {
  351: "原文选 D。串行加法要逐位等待进位，按进位传递延迟选 C。",
  867: "原文选 B。数据通路宽度指一次能并行传送的位数，按定义选 C。",
  828: "原文选 B。共享线路可减少连线，速度还受竞争影响。本题按减少线路的 C 判分。",
};
function Chapter({ id }) {
  const q = chap[id],
    letter = fixes[id] ? "C" : q.a[0];
  return (
    <>
      <section className="example">
        <small>从这道题理解 · {concepts[id].title}</small>
        <p>{concepts[id].note}</p>
        {q.o.length > 0 ? (
          <strong>
            {letter}　<Text value={q.o["ABCD".indexOf(letter)]} />
          </strong>
        ) : (
          <b>{q.a.join(" · ")}</b>
        )}
        {fixes[id] && <p>{fixes[id]} 文档答案和讲解选项均计分。</p>}
      </section>
      <section className="source">
        <small>文档原题与解答</small>
        {q.raw.map((r, i) =>
          typeof r === "number" ? (
            <img
              key={i}
              src={figures["./fig/image" + r + ".png"]}
              alt="文档解析图"
            />
          ) : (
            <div key={i}>
              <Text value={r} />
            </div>
          ),
        )}
      </section>
    </>
  );
}
const ids = Object.keys(originals);
const optional = ["二1", "二2", "五3"];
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
function Source({ id }) {
  return (
    <section className="source">
      <small>期末作业 · 原题与原答案　{label(id)}</small>
      {originals[id].lines.map((line, i) =>
        typeof line === "number" ? (
          <Figures key={i} id={id} only={line} />
        ) : (
          <div key={i}>
            <Text value={line} />
          </div>
        ),
      )}
    </section>
  );
}
const lessons = Object.fromEntries(
  content
    .trim()
    .split(/\n\n+/)
    .map((block) => {
      const [first, ...rest] = block.split("\n");
      return [
        first.split(" ")[0],
        [first.slice(first.indexOf(" ") + 1), ...rest],
      ];
    }),
);
const main = ids.filter((k) => !optional.includes(k));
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
const points = (k) => ({ 一: 2, 三: 6, 二: 10, 四: 12, 五: 16 })[k[0]];
const initial = JSON.parse(localStorage.getItem("coStudy2") || "{}");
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
function Lesson({ id, onPractice }) {
  const [title, a, b, example, question, answer] = lessons[id];
  return (
    <>
      <h1>{title}</h1>
      {originals[id] && (
        <div className="prompt">
          <small>这道原题要你做什么</small>
          <p>
            <Text value={Q[id].t} />
          </p>
          {Q[id].o.map((v, i) => (
            <div key={i}>
              {"ABCD"[i]}　{v}
            </div>
          ))}
        </div>
      )}
      <section>
        <small>01　从头理解</small>
        <p>{a}</p>
        <p>{b}</p>
      </section>
      <section className="example">
        <small>02　跟着例子走一遍</small>
        {example.split(/(?=[①②③④⑤])/).map((s) => (
          <p key={s}>{s}</p>
        ))}
        <Figures id={id} />
      </section>
      <section>
        <small>03　先试着口头回答</small>
        <h3>{question}</h3>
        <details>
          <summary>展开自测解析</summary>
          <p>{answer}</p>
        </details>
      </section>
      {originals[id] && (
        <details>
          <summary>04　原题逐步讲解与易错点</summary>
          <Guide id={id} />
        </details>
      )}
      <button className="primary" onClick={onPractice}>
        学完了，去做题 →
      </button>
    </>
  );
}
function Form({ id, value = [], change, locked = false }) {
  const { t, o } = Q[id];
  return (
    <>
      <h2>
        <Text value={t} />
      </h2>
      {o.length ? (
        o.map((s, i) => {
          const letter = "ABCD"[i];
          return (
            <button
              disabled={locked}
              className={"choice " + (value[0] === letter ? "active" : "")}
              key={s}
              onClick={() => change([letter])}
            >
              {letter}　<Text value={s} />
            </button>
          );
        })
      ) : objective(id) ? (
        Q[id].a.map((_, i) => (
          <input
            key={i}
            disabled={locked}
            placeholder={"第 " + (i + 1) + " 空"}
            value={value[i] || ""}
            onChange={(e) => {
              let a = value.slice();
              a[i] = e.target.value;
              change(a);
            }}
          />
        ))
      ) : (
        <textarea
          disabled={locked}
          placeholder="写出步骤或关键词。框图请在纸上画。"
          value={value[0] || ""}
          onChange={(e) => change([e.target.value])}
        />
      )}
    </>
  );
}
function Answer({ id }) {
  if (chap[id]) return <Chapter id={id} />;
  return (
    <>
      {originals[id] && <Source id={id} />}
      <Guide id={id} />
    </>
  );
}
function Guide({ id }) {
  const { a, h } = Q[id];
  return (
    <section className="example">
      <small>
        {originals[id]
          ? "讲解补充 · 解题思路与记忆要点"
          : "拓展练习 · 参考解法"}
      </small>
      {objective(id) && <p>答案　{a.join("、")}</p>}
      <p>{walkthrough[id] || h}</p>
      {objective(id) && <p>{h}</p>}
      {!objective(id) &&
        a.map((s, i) => (
          <p key={i}>
            {i + 1}．{s}
          </p>
        ))}
    </section>
  );
}
function newExam() {
  const pick = (type, n) =>
    main
      .filter((k) => k[0] === type)
      .map((k) => [Math.random(), k])
      .sort((a, b) => a[0] - b[0])
      .slice(0, n)
      .map((x) => x[1]);
  return {
    l: [
      ...pick("一", 10),
      ...pick("三", 3),
      ...pick("二", 1),
      ...pick("四", 3),
      ...pick("五", 1),
    ],
    r: {},
    d: {},
    t: Date.now(),
    i: 0,
  };
}
function Timer({ start }) {
  const [now, set] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.floor((now - start) / 1000));
  return (
    <small>
      用时 {Math.floor(seconds / 60)} 分 {seconds % 60} 秒
    </small>
  );
}
const paths = [
  "M3 4h18v12H3z M8 20h8 M12 16v4 M6 8l3 2-3 2 M12 12h4",
  "M3 6l2-1v6 M3 11h4 M10 5h4v6h-4z M17 6l2-1v6 M17 11h4 M3 15h4v5H3z M10 16l2-1v5 M10 20h4 M17 15h4v5h-4z",
  "M3 7h7 M6.5 3.5v7 M14 7h7 M4 15l5 5 M9 15l-5 5 M14 16h7 M14 20h7",
  "M3 5h18v6H3z M3 14h18v6H3z M6 8h2 M6 17h2",
  "M8 5l-6 7 6 7 M16 5l6 7-6 7 M14 3l-4 18",
  "M5 5h14v14H5z M9 9h6v6H9z M9 2v3 M15 2v3 M9 19v3 M15 19v3 M2 9h3 M2 15h3 M19 9h3 M19 15h3",
  "M2 8h20l-4-4 M22 16H2l4 4 M6 8v3 M12 8v3 M18 8v3",
  "M8 3v5 M16 3v5 M5 8h14v3a7 7 0 0 1-14 0z M12 18v4",
];
function Icon({ i }) {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[i]} />
    </svg>
  );
}
const titleOf = (k) => (chap[k] ? concepts[k].title : lessons[k][0]);
const norm = (s) => (s || "").replace(/\s/g, "").toUpperCase();
function rate(k, d) {
  if (fixes[k] && d?.[0] === "C") return 1;
  const a = Q[k].a;
  return a.filter((v, i) => norm(v) === norm(d?.[i])).length / a.length;
}
function SelfCheck({ k, d, mark }) {
  const [checked, set] = useState(false);
  const [v, write] = useState(d || []);
  return (
    <>
      <Form
        id={k}
        value={v}
        change={(x) => {
          write(x);
          set(false);
        }}
      />
      {!checked ? (
        <button className="primary" onClick={() => set(true)}>
          核对答案
        </button>
      ) : (
        <>
          <h3>
            {objective(k)
              ? rate(k, v) === 1
                ? "答对了"
                : "再看一下这道题"
              : "对照原答案，检查是否漏点"}
          </h3>
          <Answer id={k} />
          <button onClick={() => mark(1)}>加入错题</button>
          {!objective(k) || rate(k, v) === 1 ? (
            <button className="primary" onClick={() => mark(2)}>
              已掌握，下一题 →
            </button>
          ) : (
            <button
              onClick={() => {
                write([]);
                set(false);
              }}
            >
              再试一次
            </button>
          )}
        </>
      )}
    </>
  );
}
function sources(state, id) {
  return state.errors?.[id] ?? (state.s?.[id] === 1 ? ["旧记录"] : []);
}
function record(state, source, entries) {
  const errors = { ...state.errors },
    s = { ...state.s };
  for (const [id, n] of entries) {
    const prev = sources(state, id);
    const tags =
      source === "复练"
        ? n === 2
          ? []
          : prev
        : prev.filter((t) => t !== source);
    if (n === 1 && source !== "复练") tags.push(source);
    errors[id] = tags;
    s[id] = tags.length ? 1 : 2;
  }
  return { errors, s };
}
function App() {
  const [origin, setOrigin] = useState("全部");
  const [bankFilter, setBankFilter] = useState("全部题库");
  const [state, update] = useState(initial),
    [page, show] = useState("sprint"),
    [pr, setPr] = useState(false),
    [filter, choose] = useState("全部");
  function patch(fields) {
    const v = { ...state, ...fields };
    localStorage.setItem("coStudy2", JSON.stringify(v));
    update(v);
  }
  const { s = {}, k = "一2", tests = {}, scope = "all", done = {} } = state;
  const mod = modules.findIndex((l) => l.includes(k));
  const wrong = [...all, "练1", "练2"].filter((x) => sources(state, x).length);
  const matches = (x) =>
    origin === "全部" ||
    sources(state, x).some((tag) => tag.startsWith(origin));
  const filtered = wrong.filter(
    (x) =>
      matches(x) &&
      (bankFilter === "全部题库" ||
        (bankFilter === "作业"
          ? !!originals[x]
          : chap[x]?.m === Number(bankFilter))),
  );
  const count = (list) => list.filter((x) => s[x] === 2).length;
  const next = all.find((x) => s[x] !== 2);
  function go(p) {
    show(p);
    scrollTo(0, 0);
  }
  function open(x, practice = false, p = "study") {
    patch({ k: x, ...(p === "study" ? { last: x } : {}) });
    setPr(practice);
    go(p);
  }
  function start(key, list) {
    const t = tests[key];
    if (t && !t.end) {
      patch({ scope: key });
      go("exam");
      return;
    }
    const l =
      list ||
      (key === "all"
        ? all
        : key === "hw"
          ? ids
          : key === "mock"
            ? newExam().l
            : String(key).startsWith("ch")
              ? chapterIds[Number(key.slice(2))]
              : modules[key]);
    patch({
      scope: key,
      tests: { ...tests, [key]: { l, i: 0, t: Date.now(), d: {}, r: {} } },
    });
    go("exam");
  }
  const examName = (x) =>
    x === "hw"
      ? "期末作业全卷"
      : String(x).startsWith("ch")
        ? "第" + chapterNos[x.slice(2)] + "章 · " + names[x.slice(2)]
        : x === "all"
          ? "全题库考试"
          : x === "mock"
            ? "作业模拟卷"
            : names[x] + " · 旧版混合卷";
  const resume = (x) => tests[x] && !tests[x].end;
  const selected =
    page === "wrong"
      ? filtered
      : page === "book"
        ? ids
        : page === "extra"
          ? ["练1", "练2"]
          : modules[mod] || modules[0];
  const list =
    page === "study" && filter !== "全部"
      ? selected.filter((x) => !!originals[x] === (filter === "作业"))
      : selected;
  function visit(id) {
    choose("全部");
    open(id);
  }
  function mark(n) {
    const x = list[list.indexOf(k) + 1];
    patch({
      ...record(state, page === "wrong" ? "复练" : "手动加入", [[k, n]]),
      k: x || k,
      ...(page === "study" ? { last: x || null } : {}),
    });
    if (!x)
      go(
        page === "study" ? "complete" : page === "wrong" ? "errors" : "sprint",
      );
    else {
      setPr(page !== "study");
      scrollTo(0, 0);
    }
  }
  function exam() {
    const t = tests[scope],
      id = t.l[t.i],
      l = t.l;
    const tag = "考试 · " + examName(scope);
    const save = (fields, entries = []) =>
      patch({
        ...(entries.length ? record(state, tag, entries) : {}),
        tests: { ...tests, [scope]: { ...t, ...fields } },
      });
    const jump = (i) => {
      save({ i });
      scrollTo(0, 0);
    };
    const value = (x) => (objective(x) ? rate(x, t.d[x]) : Number(t.r[x] || 0));
    const weight = (x) => (scope === "mock" ? points(x) : 100 / l.length);
    const grade =
      Math.round(l.reduce((sum, x) => sum + value(x) * weight(x), 0) * 10) / 10;
    const incomplete = l.filter((x) => !objective(x) && t.r[x] === undefined);
    const answered = (x) =>
      t.d[x]?.filter((v) => v?.trim()).length ===
      (objective(x) ? Q[x].a.length : 1);
    const misses = l.filter((x) => value(x) < 1);
    function finish() {
      patch({
        done: { ...done, [scope]: grade },
        tests: { ...tests, [scope]: { ...t, closed: true } },
      });
      setOrigin("考试");
      setBankFilter("全部题库");
      go("errors");
    }
    return (
      <>
        <div className="heading">
          <h2>{examName(scope)}</h2>
          {!t.end ? <Timer start={t.t} /> : <b>估分 {grade} / 100</b>}
        </div>
        {t.end && (
          <article className="result">
            <b>
              未满分 {misses.length - incomplete.length} 题　待自评{" "}
              {incomplete.length} 题
            </b>
            <p>
              主观题对照原答案自评。填空忽略空格，按原词给分。
              客观题交卷时、主观题自评时自动更新错题本。未自评暂计零分，不加入错题。
            </p>
            {incomplete.length > 0 && (
              <button onClick={() => jump(l.indexOf(incomplete[0]))}>
                下一道待自评
              </button>
            )}
            {misses.length > 0 && (
              <button
                onClick={() =>
                  jump(
                    (l.findIndex((x, i) => i > t.i && value(x) < 1) + 1 ||
                      l.indexOf(misses[0]) + 1) - 1,
                  )
                }
              >
                查看未满分题
              </button>
            )}
            <button
              className="primary"
              onClick={() => {
                if (
                  !incomplete.length ||
                  confirm("未自评题计零分，不加入错题。确定结束自评？")
                )
                  finish();
              }}
            >
              保存成绩，查看考试错题
            </button>
          </article>
        )}
        <div className="layout">
          <article key={id}>
            <small>
              第 {t.i + 1} / {l.length} 题　·　{label(id)}　
              {scope === "mock" ? points(id) + " 分" : ""}
            </small>
            <Form
              id={id}
              value={t.d[id]}
              locked={!!t.end}
              change={(v) => save({ d: { ...t.d, [id]: v } })}
            />
            {t.end && (
              <>
                {objective(id) ? (
                  <h3>{value(id) === 1 ? "回答正确" : "请核对答案"}</h3>
                ) : (
                  <div>
                    自评　
                    {[0, 0.5, 1].map((v, i) => (
                      <button
                        key={v}
                        className={t.r[id] === v ? "active" : ""}
                        onClick={() =>
                          save({ r: { ...t.r, [id]: v } }, [
                            [id, v === 1 ? 2 : 1],
                          ])
                        }
                      >
                        {["未答对", "部分正确", "全对"][i]}
                      </button>
                    ))}
                  </div>
                )}
                <Answer id={id} />
              </>
            )}
            <footer>
              <button disabled={!t.i} onClick={() => jump(t.i - 1)}>
                上一题
              </button>
              {t.i < l.length - 1 && (
                <button className="primary" onClick={() => jump(t.i + 1)}>
                  下一题 →
                </button>
              )}
              {!t.end && (
                <button
                  onClick={() => {
                    if (
                      confirm(
                        "还有 " +
                          l.filter((x) => !answered(x)).length +
                          " 题未录完。确定交卷？",
                      )
                    ) {
                      save(
                        { end: Date.now(), i: 0 },
                        l
                          .filter(objective)
                          .map((x) => [x, value(x) === 1 ? 2 : 1]),
                      );
                      scrollTo(0, 0);
                    }
                  }}
                >
                  交卷
                </button>
              )}
            </footer>
          </article>
          <aside>
            <b>答题卡</b>
            <p>
              {t.end
                ? "绿色为满分，橙色待核对"
                : "已录入 " + l.filter(answered).length + " 题 · 自动保存"}
            </p>
            {l.map((x, i) => (
              <button
                key={x}
                onClick={() => jump(i)}
                className={
                  "num " +
                  (t.end
                    ? value(x) === 1
                      ? "ok"
                      : "bad"
                    : answered(x)
                      ? "ok"
                      : "") +
                  (i === t.i ? " current" : "")
                }
              >
                {i + 1}
              </button>
            ))}
          </aside>
        </div>
      </>
    );
  }
  function examButton(x) {
    if (typeof x === "number") x = "ch" + x;
    const review = tests[x]?.end && !tests[x].closed;
    return (
      <button
        className="examBtn"
        onClick={() => {
          if (review) {
            patch({ scope: x });
            go("exam");
          } else start(x);
        }}
      >
        {review
          ? "继续自评"
          : resume(x)
            ? "继续考试"
            : x === "mock"
              ? "作业模拟"
              : x === "all"
                ? "全题库考试"
                : x === "hw"
                  ? "作业考试"
                  : "章节考试"}
        {done[x] != null ? " · " + done[x] + "分" : ""}
      </button>
    );
  }
  return (
    <>
      <header>
        <div>
          <button className="brand" onClick={() => go("sprint")}>
            <i>组</i>计组自习室
          </button>
          <nav>
            {[
              ["sprint", "速记"],
              ["errors", "错题本"],
              ["center", "考试"],
            ].map(([p, t]) => (
              <button
                key={p}
                className={
                  page === p || (page === "wrong" && p === "errors")
                    ? "active"
                    : ""
                }
                onClick={() => {
                  choose("全部");
                  if (p === "book") open(ids[0], true, p);
                  else if (p === "errors") {
                    setOrigin("全部");
                    setBankFilter("全部题库");
                    go(p);
                  } else go(p);
                }}
              >
                {t}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main>
        {page === "errors" ? (
          <article>
            <h2>错题本 · {filtered.length} 题</h2>
            <p>
              按题去重，保存在本浏览器。速记和考试分别记录，复练时点「已掌握」清除该题全部来源。
            </p>
            {["全部", "速记", "考试", "手动加入", "旧记录"].map((x) => (
              <button
                key={x}
                className={origin === x ? "active" : ""}
                onClick={() => setOrigin(x)}
              >
                {x}{" "}
                {
                  wrong.filter(
                    (id) =>
                      x === "全部" ||
                      sources(state, id).some((t) => t.startsWith(x)),
                  ).length
                }
              </button>
            ))}
            <p>
              <select
                aria-label="按题库筛选"
                value={bankFilter}
                onChange={(e) => setBankFilter(e.target.value)}
              >
                <option>全部题库</option>
                <option>作业</option>
                {names.map((name, i) => (
                  <option key={i} value={i}>
                    第{chapterNos[i]}章 · {name}
                  </option>
                ))}
              </select>
            </p>
            {origin === "旧记录" && (
              <p>旧版未记录来源，无法判断当时是速记、练习还是考试。</p>
            )}
            {!filtered.length ? (
              <p>当前筛选下暂无错题。</p>
            ) : (
              filtered.map((id) => (
                <button
                  className="choice"
                  key={id}
                  onClick={() => open(id, true, "wrong")}
                >
                  <small>
                    {label(id)}　·　{sources(state, id).join(" / ")}
                  </small>
                  <br />
                  <Text value={Q[id].t} />
                </button>
              ))
            )}
          </article>
        ) : page === "center" ? (
          <>
            <h1>考试</h1>
            <p>
              作业和各章独立出卷。交卷后，客观题错题自动进入「错题本 →
              考试」，主观题自评后记录。
            </p>
            {[
              "hw",
              ...names.map((_, i) => "ch" + i),
              "mock",
              "all",
              ...Object.keys(tests).filter(
                (x) => /^\d+$/.test(x) && !tests[x].closed,
              ),
            ].map((x) => (
              <article className="heading" key={x}>
                <div>
                  <b>{examName(x)}</b>
                  <p>
                    {x === "hw"
                      ? "29 题 · 仅期末作业"
                      : x.startsWith("ch")
                        ? chapterIds[x.slice(2)].length + " 题 · 仅本章练习"
                        : x === "all"
                          ? "全部 200 题，含选学，等权计分"
                          : x === "mock"
                            ? "18 题 · 按期末分值从考内作业抽取"
                            : modules[x].length + " 题 · 作业和章节练习全考"}
                  </p>
                </div>
                {examButton(x)}
              </article>
            ))}
          </>
        ) : page === "exam" ? (
          exam()
        ) : page === "complete" ? (
          <article>
            <h1>本轮已学完</h1>
            <p>
              章节考试只考本章练习。{count(modules[mod])} /{" "}
              {modules[mod].length} 已掌握。
            </p>
            {examButton(mod)}
            <button onClick={() => go("sprint")}>返回速记</button>
            {examButton("all")}
          </article>
        ) : page === "sprint" ? (
          <Sprint state={state} patch={patch} />
        ) : page === "wrong" && !wrong.length ? (
          <article>暂无错题。答题后可将没记住的题加入这里。</article>
        ) : (
          <>
            <div className="heading">
              <h2>
                {page === "study"
                  ? names[mod]
                  : page === "wrong"
                    ? "错题复练"
                    : page === "extra"
                      ? "浮点拓展"
                      : "期末作业 · 原题全练"}
              </h2>
              {page === "wrong" ? (
                <button onClick={() => go("errors")}>返回错题本</button>
              ) : page === "book" ? (
                examButton("hw")
              ) : (
                mod >= 0 && examButton(mod)
              )}
            </div>
            <div className="layout">
              <article key={k}>
                {page === "wrong" && <p>{sources(state, k).join(" / ")}</p>}
                <small>
                  {label(k)}　·　{list.indexOf(k) + 1} / {list.length}　
                  {optional.includes(k) || ["956", "972"].includes(k)
                    ? "选学"
                    : k === "二4"
                      ? "作业标注必考"
                      : ""}
                </small>
                <div className="switch">
                  <button
                    className={!pr ? "active" : ""}
                    onClick={() => setPr(false)}
                  >
                    看讲解
                  </button>
                  <button
                    className={pr ? "active" : ""}
                    onClick={() => setPr(true)}
                  >
                    自己做
                  </button>
                </div>
                {pr ? (
                  <SelfCheck k={k} mark={mark} />
                ) : chap[k] ? (
                  <>
                    <Form id={k} locked />
                    <Chapter id={k} />
                    <button
                      className="primary"
                      onClick={() => {
                        setPr(true);
                        scrollTo(0, 0);
                      }}
                    >
                      自己做一次 →
                    </button>
                  </>
                ) : (
                  <>
                    <Lesson
                      id={k}
                      onPractice={() => {
                        setPr(true);
                        scrollTo(0, 0);
                      }}
                    />
                    {originals[k] && (
                      <details>
                        <summary>核对原题与原答案</summary>
                        <Source id={k} />
                      </details>
                    )}
                  </>
                )}
                <footer>
                  <button
                    disabled={list.indexOf(k) <= 0}
                    onClick={() => open(list[list.indexOf(k) - 1], pr, page)}
                  >
                    上一题
                  </button>
                  <button
                    onClick={() =>
                      list.indexOf(k) < list.length - 1
                        ? open(list[list.indexOf(k) + 1], pr, page)
                        : go(page === "study" ? "complete" : "sprint")
                    }
                  >
                    {list.indexOf(k) < list.length - 1
                      ? "下一题 →"
                      : "结束本轮"}
                  </button>
                </footer>
              </article>
              <aside>
                <b>本轮题目</b>
                {page === "study" && (
                  <div>
                    {["全部", "作业", "练习"].map((f) => (
                      <button
                        key={f}
                        className={filter === f ? "active" : ""}
                        onClick={() => {
                          choose(f);
                          open(
                            (f === "全部"
                              ? selected
                              : f === "作业"
                                ? homework[mod]
                                : chapterIds[mod])[0],
                          );
                        }}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                )}
                {list.map((x) => (
                  <button
                    key={x}
                    className={"row " + (x === k ? "active" : "")}
                    onClick={() => open(x, pr, page)}
                  >
                    {s[x] === 2 ? "✓" : s[x] === 1 ? "↻" : "○"}{" "}
                    {chap[x]
                      ? "练" + (chapterIds[chap[x].m].indexOf(x) + 1)
                      : x}
                    　{titleOf(x)}
                  </button>
                ))}
                {mod === 2 && (
                  <button onClick={() => open("练1", true, "extra")}>
                    补充变式
                  </button>
                )}
              </aside>
            </div>
          </>
        )}
      </main>
    </>
  );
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
    state.recall?.[x] ?? (sources(state, x).includes("速记") ? 1 : 0);
  const number = (x) =>
    originals[x] ? x.slice(1) : chapterIds[chap[x].m].indexOf(x) + 1;
  const id = list[pos],
    q = Q[id];
  function move(next, grade) {
    expand(false);
    setShow(false);
    setPick("");
    patch({
      sortedFlash: { ...state.sortedFlash, [bank]: next },
      ...(grade ? { recall: { ...state.recall, [id]: grade } } : {}),
      ...(grade ? record(state, "速记", [[id, grade]]) : {}),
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
            <small>
              {label(id)}　{pos + 1} / {list.length}
            </small>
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
                      ? "原答案 " + q.a[0] + (fixes[id] ? "　另接受 C" : "")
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
                  <button onClick={() => move(pos + 1, 1)}>
                    没记住 · 加入错题
                  </button>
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
        {groups.map(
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
                        label(x) +
                        " " +
                        ["未标记", "没记住", "记住了"][status(x)]
                      }
                      className={"tile mem" + status(x)}
                      onClick={() => move(list.indexOf(x))}
                    >
                      {number(x)}
                    </button>
                  </React.Fragment>
                ))}
              </div>
            ),
        )}
      </aside>
    </div>
  );
}
