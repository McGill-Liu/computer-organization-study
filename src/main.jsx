import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import data from "./data.json";
import { packs, cues } from "./cram.js";
import originals from "./original.json";
import walkthrough from "./walk.json";
import content from "./lessons.txt?raw";
import "./style.css";

const { Q, P, groups } = data;
const ids = Object.keys(originals);
const optional = ["二1", "二2", "五3"];
const sections = [
  "一、单选题",
  "二、计算题",
  "三、填空题",
  "四、简述题",
  "五、叙述题",
];
for (const id of ids) {
  const { prompt, lines } = originals[id];
  Q[id].t = prompt;
  if (id[0] === "一")
    Q[id].o = lines.slice(1, 5).map((s) => s.trim().slice(1).trim());
}
groups[2][1] = ["二4"];
groups.push([
  "08　拓展练习",
  ["练1", "练2"],
  "换数字练习浮点加法。仅用于巩固，不进入模拟卷。",
]);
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
const order = groups.flatMap((g) => g[1]),
  main = ids.filter((k) => !optional.includes(k));
const label = (k) =>
  k.startsWith("练") ? "变式 " + k[1] : "作业 " + k[0] + "." + k.slice(1);
const objective = (k) => "一三".includes(k[0]);
const points = (k) => ({ 一: 2, 三: 6, 二: 10, 四: 12, 五: 16 })[k[0]];
const score = (k, d) =>
  (Q[k].a.filter((s, i) => d?.[i]?.replace(/\s/g, "") === s).length *
    points(k)) /
  Q[k].a.length;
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
              {letter}　{s}
            </button>
          );
        })
      ) : id[0] === "三" ? (
        [0, 1].map((i) => (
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
  const { a, h } = Q[id];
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
function Practice({ id, value, change, mark, back }) {
  const [checked, set] = useState(false);
  const fail = objective(id) && score(id, value) !== points(id);
  return (
    <>
      <Form
        id={id}
        value={value}
        change={(a) => {
          change(a);
          set(false);
        }}
      />
      <div>
        <button
          className="primary"
          onClick={() => {
            set(true);
            if (fail) mark(1, false);
          }}
        >
          核对答案
        </button>
        <button onClick={back}>返回讲解</button>
      </div>
      {checked && (
        <>
          <h3>
            {objective(id)
              ? fail
                ? "已记录错题 · 请核对原词或选项"
                : "答对了！"
              : "请按要点逐项核对"}
          </h3>
          <Answer id={id} />
          <button onClick={() => mark(1)}>还需复习</button>
          {fail ? (
            <button
              onClick={() => {
                change([]);
                set(false);
              }}
            >
              重做
            </button>
          ) : (
            <button className="primary" onClick={() => mark(2)}>
              独立答对 · 下一题 →
            </button>
          )}
        </>
      )}
    </>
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
function Exam({ m, set, finish }) {
  if (!m)
    return (
      <article>
        <small>全卷 100 分 · 正计时</small>
        <h1>闭卷模拟</h1>
        <p>
          只从期末作业的 26 道考内原题抽取。计算题从二.3 和二.4
          随机抽一题，文档标注二.4 必考，请重点复习。题干保留作业编号。
          <br />
          10 道单选、3 道双空填空、1 道计算、3 道简答和 1
          道叙述。客观题按原答案判分，主观题交卷后逐点自评。建议备好草稿纸。
        </p>
        <button className="primary" onClick={() => set(newExam())}>
          开始模拟
        </button>
      </article>
    );
  const i = m.i || 0,
    id = m.l[i];
  function jump(i) {
    set({ ...m, i });
    scrollTo(0, 0);
  }
  const pts = (k) =>
    objective(k)
      ? score(k, m.d[k])
      : (points(k) * Q[k].a.filter((_, j) => m.r[k + j]).length) /
        Q[k].a.length;
  if (m.end)
    return (
      <article>
        <h1>
          模拟估分　{+m.l.reduce((n, k) => n + pts(k), 0).toFixed(1)} / 100
        </h1>
        <p>
          用时 {Math.ceil((m.end - m.t) / 60000)}{" "}
          分钟。主观题勾选你答出的要点，按题内均分估算。填空按原词匹配。
        </p>
        <button
          className="primary"
          onClick={() =>
            finish(
              Object.fromEntries(
                m.l.map((k) => [k, pts(k) === points(k) ? 2 : 1]),
              ),
            )
          }
        >
          完成自评，更新错题
        </button>
        <button
          onClick={() => {
            if (confirm("替换这份试卷？")) set(newExam());
          }}
        >
          重新组卷
        </button>
        {m.l.map((k) => (
          <section key={k}>
            <small>
              {label(k)}　{+pts(k).toFixed(1)} / {points(k)} 分
            </small>
            <Form id={k} value={m.d[k]} locked />
            {!objective(k) &&
              Q[k].a.map((s, j) => (
                <label key={j}>
                  <input
                    type="checkbox"
                    checked={!!m.r[k + j]}
                    onChange={(e) =>
                      set({ ...m, r: { ...m.r, [k + j]: e.target.checked } })
                    }
                  />
                  {s}
                </label>
              ))}
            <Answer id={k} />
          </section>
        ))}
        <button onClick={() => scrollTo(0, 0)}>
          回顶部查看分数并更新错题 ↑
        </button>
      </article>
    );
  return (
    <article>
      <Timer start={m.t} />
      <p>
        {m.l.map((k, j) => (
          <button
            className={i === j ? "primary" : ""}
            key={k}
            onClick={() => jump(j)}
          >
            {j + 1}
            {m.d[k]?.some(Boolean) ? " ✓" : ""}
          </button>
        ))}
      </p>
      <small>
        第 {i + 1} / 18 题　{points(id)} 分　·　{label(id)}
      </small>
      <Form
        id={id}
        value={m.d[id]}
        change={(a) => set({ ...m, d: { ...m.d, [id]: a } })}
      />
      {i > 0 && <button onClick={() => jump(i - 1)}>上一题</button>}
      {i < 17 && (
        <button className="primary" onClick={() => jump(i + 1)}>
          下一题
        </button>
      )}
      <button
        onClick={() => {
          if (confirm("确认交卷并查看答案？")) {
            set({ ...m, end: Date.now() });
            scrollTo(0, 0);
          }
        }}
      >
        交卷
      </button>
    </article>
  );
}
const deck = packs.flatMap((p) => p[1].split(" "));
function Sprint({ state, patch, open }) {
  const { pile = deck, miss = [], blind = false } = state.sprint || {};
  const [flip, setFlip] = useState(false);
  const id = pile[0],
    visible = !blind || flip;
  function change(list, hide = blind, review = miss) {
    patch({ sprint: { pile: list, miss: review, blind: hide } });
    setFlip(false);
    scrollTo(0, 0);
  }
  function grade(again) {
    const review = miss.filter((x) => x !== id);
    if (again) review.push(id);
    change(pile.slice(1), blind, review);
  }
  const pack = packs.find((p) => p[1].split(" ").includes(id));
  return (
    <article className="sprint">
      <div className="bar">
        <button
          className={!blind ? "active" : ""}
          onClick={() => change(pile.length ? pile : deck, false)}
        >
          看口诀
        </button>
        <button
          className={blind ? "active" : ""}
          onClick={() => change(pile.length ? pile : deck, true)}
        >
          遮答案背
        </button>
        <button disabled={!miss.length} onClick={() => change(miss, true)}>
          只背没记住的 · {miss.length}
        </button>
      </div>
      {id ? (
        <div key={id}>
          <small>
            {pack[0]}　/　{label(id)}　·　本轮剩 {pile.length} 题
          </small>
          <h2>
            <Text value={Q[id].t} />
          </h2>
          {Q[id].o.map((v, i) => (
            <div key={i}>
              {"ABCD"[i]}　{v}
            </div>
          ))}
          {visible ? (
            <>
              <section className="example">
                <small>记忆提示 · 考场上按下面的要点展开</small>
                <h2>{cues[id][0]}</h2>
                <p>{cues[id][1]}</p>
              </section>
              <div className="bar">
                <button onClick={() => grade(true)}>没记住</button>
                <button onClick={() => change(pile, true)}>遮住再背</button>
                <button className="primary" onClick={() => grade(false)}>
                  会了，下一题 →
                </button>
              </div>
              {Q[id].p.length > 0 && <Figures id={id} />}
              <details>
                <summary>核对 Word 原答案</summary>
                <Source id={id} />
              </details>
              <button onClick={() => open(id)}>看零基础讲解</button>
            </>
          ) : (
            <button className="primary" onClick={() => setFlip(true)}>
              背完了，显示答案
            </button>
          )}
        </div>
      ) : (
        <>
          <h2>本轮结束</h2>
          {miss.length > 0 ? (
            <button className="primary" onClick={() => change(miss, true)}>
              再背没记住的 {miss.length} 题
            </button>
          ) : (
            <button className="primary" onClick={() => change(deck, true)}>
              闭卷复述全部 26 题
            </button>
          )}
        </>
      )}
      <section>
        <small>跳到指定题型 · 全部来自期末作业</small>
        <p>
          先手写浮点，再拿填空。简答和叙述共 52
          分，盖住答案说出关键词，画图题动笔画一次。最后扫单选和补码。
        </p>
        <button onClick={() => change(deck)}>全部 26 题</button>
        {packs.map(([title, list]) => (
          <button key={title} onClick={() => change(list.split(" "))}>
            {title}
          </button>
        ))}
      </section>
    </article>
  );
}
function App() {
  const [state, update] = useState(initial),
    [page, tab] = useState(6),
    [practice, toggle] = useState(false);
  const { s = {}, d = {}, k = "一2", m } = state;
  function patch(values) {
    const next = { ...state, ...values };
    update(next);
    localStorage.setItem("coStudy2", JSON.stringify(next));
  }
  const wrong = order.filter((x) => s[x] === 1),
    count = main.filter((x) => s[x] === 2).length;
  const group = groups.find((g) => g[1].includes(k));
  function open(id, exercise = false, p = 0) {
    patch({ k: id });
    toggle(exercise);
    tab(p);
    scrollTo(0, 0);
  }
  function mark(n, advance = true) {
    const sequence = page === 5 ? ids : order;
    const next = sequence[sequence.indexOf(k) + 1],
      retry = wrong.find((x) => x !== k);
    const to = page === 2 ? retry : next;
    patch({
      s: { ...s, [k]: n },
      d: advance ? { ...d, [k]: [] } : d,
      k: advance && to ? to : k,
    });
    if (advance) {
      toggle(page === 5 || (page === 2 && !!retry));
      if (!to || (page === 0 && k === "五4")) tab(1);
      scrollTo(0, 0);
    }
  }
  const row = (id) => (
    <button
      key={id}
      className={"row " + (id === k ? "active" : "")}
      onClick={() => open(id, page === 2 || page === 5, page)}
    >
      {["○", "↻", "✓"][s[id] || 0]} {id}　{lessons[id][0]}
      {optional.includes(id) ? "（选学）" : ""}
    </button>
  );
  return (
    <>
      <header>
        <div>
          <b>计组自习室</b>
          <span>已掌握 {count} / 26</span>
        </div>
      </header>
      <main>
        <nav>
          <button
            className={page === 6 ? "primary" : ""}
            onClick={() => tab(6)}
          >
            考前冲刺
          </button>
          {[
            "逐题学习",
            "学习路线",
            "错题本 " + wrong.length,
            "模拟考试",
            "考前速背",
            "期末作业 · 原题全练",
          ].map((t, i) => (
            <button
              key={i}
              className={page === i ? "primary" : ""}
              onClick={() => {
                if (i === 5) open(ids[0], true, 5);
                else if (i === 2 && wrong.length) open(wrong[0], true, 2);
                else if (i === 0 && page === 2) open(k);
                else {
                  tab(i);
                  toggle(false);
                }
              }}
            >
              {t}
            </button>
          ))}
        </nav>
        {page === 6 ? (
          <Sprint state={state} patch={patch} open={open} />
        ) : page === 1 ? (
          <article>
            <small>零基础 · 期末作业</small>
            <h1>先讲解，再自测，最后闭卷写</h1>
            <p>
              用「考前冲刺」先过一轮，记不住的题再回来查讲解。简答与叙述合计 52
              分，计算 10 分，单选 20 分，填空 18 分。
            </p>
            <p>
              主线 26 道作业，另有 2 道变式和 3
              道选学。进度仅保存在当前浏览器和打开位置。
            </p>
            {groups.map(([name, ids, intro]) => (
              <section key={name}>
                <h2>{name}</h2>
                <p>{intro}</p>
                <small>
                  已掌握 {ids.filter((x) => s[x] === 2).length} / {ids.length}　
                </small>
                <button
                  onClick={() => open(ids.find((x) => s[x] !== 2) || ids[0])}
                >
                  进入单元 →
                </button>
              </section>
            ))}
          </article>
        ) : page === 3 ? (
          <Exam
            m={m}
            set={(m) => patch({ m })}
            finish={(results) => {
              patch({
                s: { ...s, ...results },
                d: { ...d, ...Object.fromEntries(m.l.map((x) => [x, []])) },
              });
              tab(1);
            }}
          />
        ) : page === 4 ? (
          <article>
            <h1>考前速背</h1>
            <p>
              按作业顺序展开，先复述，再核对文档原答案。选学题在「原题全练」中查看。
            </p>
            {["一", "二", "三", "四", "五"].flatMap((type) =>
              main
                .filter((x) => x[0] === type)
                .map((x) => (
                  <details key={x}>
                    <summary>
                      {label(x)}　{lessons[x][0]}
                    </summary>
                    <Answer id={x} />
                  </details>
                )),
            )}
          </article>
        ) : page === 2 && !wrong.length ? (
          <article>暂无错题。练习后可选择「还需复习」。</article>
        ) : (
          <div className="layout">
            <aside>
              <small>{page === 2 ? "待重做" : "课程目录"}</small>
              {page === 5
                ? sections.map((name) => (
                    <details key={name} open={k[0] === name[0]}>
                      <summary>{name}</summary>
                      {ids.filter((x) => x[0] === name[0]).map(row)}
                    </details>
                  ))
                : page === 2
                  ? wrong.map(row)
                  : groups.map((g) => (
                      <details key={g[0]} open={g === group}>
                        <summary>{g[0]}</summary>
                        {g[1].map(row)}
                      </details>
                    ))}
            </aside>
            <article key={k + page}>
              <small>
                {page === 5
                  ? "期末作业　" + (ids.indexOf(k) + 1) + " / 29"
                  : group[0]}
                　 /　 {label(k)} {optional.includes(k) ? " · 选学" : ""}
              </small>
              <div className="switch">
                <button
                  className={!practice ? "active" : ""}
                  onClick={() => toggle(false)}
                >
                  知识讲解
                </button>
                <button
                  className={practice ? "active" : ""}
                  onClick={() => toggle(true)}
                >
                  独立做题
                </button>
              </div>
              {originals[k] && (
                <details>
                  <summary>查阅 Word 原题与原答案</summary>
                  <Source id={k} />
                </details>
              )}
              {practice ? (
                <Practice
                  id={k}
                  value={d[k]}
                  change={(a) => patch({ d: { ...d, [k]: a } })}
                  mark={mark}
                  back={() => toggle(false)}
                />
              ) : (
                <Lesson
                  id={k}
                  onPractice={() => {
                    toggle(true);
                    scrollTo(0, 0);
                  }}
                />
              )}
            </article>
          </div>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
