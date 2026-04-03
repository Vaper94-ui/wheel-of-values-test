import { useState, useRef, useEffect } from "react";

const SPHERES = [
  {
    id: "relationships",
    name: "Отношения и близость",
    icon: "\u{1F49B}",
    color: "#D4926A",
    questions: [
      "Я чувствую эмоциональную близость с важными для меня людьми",
      "Я умею говорить о своих чувствах и потребностях в отношениях",
      "Я уделяю время и внимание людям, которые мне дороги",
      "Я чувствую, что меня принимают таким(ой), какой(ая) я есть",
    ],
  },
  {
    id: "self_worth",
    name: "Самоценность",
    icon: "\u{1F33F}",
    color: "#7A9E7E",
    questions: [
      "Я отношусь к себе с уважением и теплотой",
      "Я позволяю себе ошибаться без самобичевания",
      "Я чувствую, что достойна/достоин хорошего в жизни",
      "Я не ищу постоянного одобрения извне, чтобы чувствовать себя «ок»",
    ],
  },
  {
    id: "health",
    name: "Здоровье и тело",
    icon: "\u{1F343}",
    color: "#5B8A72",
    questions: [
      "Я внимательно отношусь к сигналам своего тела",
      "Я регулярно забочусь о физическом здоровье (сон, движение, питание)",
      "Я позволяю себе отдыхать, когда устаю, без чувства вины",
      "Моё тело — мой союзник, а не источник стыда",
    ],
  },
  {
    id: "work",
    name: "Работа и самореализация",
    icon: "\u2728",
    color: "#C4956A",
    questions: [
      "Моя работа или деятельность наполняет меня смыслом",
      "Я развиваюсь профессионально в том направлении, которое мне важно",
      "Я чувствую, что мой вклад ценен и замечен",
      "Баланс между работой и остальной жизнью меня устраивает",
    ],
  },
  {
    id: "rest",
    name: "Отдых и удовольствие",
    icon: "\u2600\uFE0F",
    color: "#E8B86D",
    questions: [
      "У меня есть занятия, которые приносят мне радость — просто так, без пользы",
      "Я умею переключаться из режима «надо» в режим «хочу»",
      "Я регулярно выделяю время только для себя",
      "Я не чувствую вину, когда отдыхаю или ничего не делаю",
    ],
  },
  {
    id: "meaning",
    name: "Смысл и духовность",
    icon: "\u{1F319}",
    color: "#8B7BAE",
    questions: [
      "Я чувствую, что моя жизнь имеет направление и смысл",
      "Я живу в согласии со своими ценностями, а не по инерции",
      "У меня есть пространство для внутренней тишины и рефлексии",
      "Я ощущаю связь с чем-то большим, чем повседневная рутина",
    ],
  },
];

export default function App() {
  const [stage, setStage] = useState("intro");
  const [currentSphere, setCurrentSphere] = useState(0);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [animateIn, setAnimateIn] = useState(true);
  const [hoveredScore, setHoveredScore] = useState(null);
  const canvasRef = useRef(null);
  const totalQuestions = SPHERES.reduce((s, sp) => s + sp.questions.length, 0);
  const answeredCount = Object.keys(answers).length;

  const currentKey = `${currentSphere}-${currentQ}`;
  const sphere = SPHERES[currentSphere];
  const question = sphere?.questions[currentQ];

  // Telegram Web App integration
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
    }
  }, []);

  function handleAnswer(value) {
    const newAnswers = { ...answers, [currentKey]: value };
    setAnswers(newAnswers);

    setTimeout(() => {
      setAnimateIn(false);
      setTimeout(() => {
        if (currentQ < sphere.questions.length - 1) {
          setCurrentQ(currentQ + 1);
        } else if (currentSphere < SPHERES.length - 1) {
          setCurrentSphere(currentSphere + 1);
          setCurrentQ(0);
        } else {
          setStage("results");
        }
        setAnimateIn(true);
      }, 250);
    }, 200);
  }

  function goBack() {
    setAnimateIn(false);
    setTimeout(() => {
      if (currentQ > 0) {
        setCurrentQ(currentQ - 1);
      } else if (currentSphere > 0) {
        const prevSphere = currentSphere - 1;
        setCurrentSphere(prevSphere);
        setCurrentQ(SPHERES[prevSphere].questions.length - 1);
      }
      setAnimateIn(true);
    }, 200);
  }

  function getScores() {
    return SPHERES.map((sp, si) => {
      let total = 0;
      let count = 0;
      sp.questions.forEach((_, qi) => {
        const key = `${si}-${qi}`;
        if (answers[key]) { total += answers[key]; count++; }
      });
      return count > 0 ? Math.round((total / count) * 10) / 10 : 0;
    });
  }

  function getInterpretation(score) {
    if (score >= 8) return { level: "high", label: "Отлично", text: "Эта сфера в балансе. Вы живёте в согласии с этой ценностью." };
    if (score >= 6) return { level: "mid", label: "Хорошо", text: "Есть основа, но есть и пространство для роста." };
    if (score >= 4) return { level: "low", label: "Требует внимания", text: "Эта сфера вызывает неудовлетворённость. Стоит задуматься." };
    return { level: "critical", label: "Зона дефицита", text: "Вы отодвинули эту ценность далеко. Это может быть источником тревоги." };
  }

  function getOverallInsight(scores) {
    const max = Math.max(...scores);
    const min = Math.min(...scores);
    const maxIdx = scores.indexOf(max);
    const minIdx = scores.indexOf(min);
    const gap = max - min;
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    const insights = [];
    if (gap >= 4) {
      insights.push(`Заметный перекос: «${SPHERES[maxIdx].name}» развита значительно сильнее, чем «${SPHERES[minIdx].name}».`);
    }
    if (avg < 5) {
      insights.push("Общий уровень удовлетворённости ниже среднего. Начните с одной сферы, которая важнее всего прямо сейчас.");
    } else if (avg >= 7.5) {
      insights.push("Ваш общий баланс выглядит хорошо. Фундамент крепкий.");
    }
    const workScore = scores[3]; const restScore = scores[4];
    if (workScore >= 7 && restScore <= 4) {
      insights.push("Классический перекос: много работы — мало отдыха. Когда мы забываем отдыхать, тело берёт отдых само.");
    }
    if (scores[1] <= 4) {
      insights.push("Самоценность — фундамент. Пока она низкая, другие сферы могут проседать.");
    }
    return insights;
  }

  // Radar chart
  useEffect(() => {
    if (stage !== "results" || !canvasRef.current) return;
    const scores = getScores();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const size = 300;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + "px";
    canvas.style.height = size + "px";
    ctx.scale(dpr, dpr);
    const cx = size / 2, cy = size / 2, maxR = 120, n = SPHERES.length;
    ctx.clearRect(0, 0, size, size);
    for (let i = 1; i <= 5; i++) {
      const r = (maxR / 5) * i;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = i === 5 ? "rgba(139,123,174,0.25)" : "rgba(139,123,174,0.1)";
      ctx.lineWidth = i === 5 ? 1.5 : 1; ctx.stroke();
      if (i % 2 === 0) {
        ctx.font = "10px system-ui"; ctx.fillStyle = "rgba(100,100,100,0.5)";
        ctx.fillText(String(i * 2), cx + 3, cy - r + 12);
      }
    }
    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
      ctx.strokeStyle = "rgba(139,123,174,0.12)"; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.beginPath();
    scores.forEach((score, i) => {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      const r = (score / 10) * maxR;
      const x = cx + Math.cos(angle) * r, y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
    grad.addColorStop(0, "rgba(139,123,174,0.25)");
    grad.addColorStop(1, "rgba(212,146,106,0.2)");
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = "rgba(139,123,174,0.6)"; ctx.lineWidth = 2.5; ctx.stroke();
    scores.forEach((score, i) => {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      const r = (score / 10) * maxR;
      const x = cx + Math.cos(angle) * r, y = cy + Math.sin(angle) * r;
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = SPHERES[i].color; ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
      const labelR = maxR + 20;
      const lx = cx + Math.cos(angle) * labelR, ly = cy + Math.sin(angle) * labelR;
      ctx.font = "bold 11px system-ui"; ctx.fillStyle = SPHERES[i].color;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(SPHERES[i].icon + " " + score.toFixed(1), lx, ly);
    });
  }, [stage, answers]);

  const css = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: linear-gradient(170deg, #FDF8F4 0%, #F3EDE7 40%, #EDE7E0 100%); min-height: 100vh; }
    .container { min-height: 100vh; display: flex; align-items: flex-start; justify-content: center; padding: 16px; font-family: -apple-system, 'Segoe UI', Helvetica, sans-serif; }
    .card { background: #fff; border-radius: 20px; padding: 28px 22px; max-width: 480px; width: 100%; box-shadow: 0 4px 40px rgba(139,123,174,0.08); }
    .btn-start { display: block; width: 100%; padding: 14px; background: linear-gradient(135deg, #8B7BAE, #A594C4); color: #fff; border: none; border-radius: 14px; font-size: 16px; font-weight: 700; cursor: pointer; }
    .btn-start:active { transform: scale(0.98); }
    .scale-btn { width: 38px; height: 38px; border-radius: 12px; border: 2px solid; font-size: 15px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.15s; }
    .scale-btn:active { transform: scale(1.15) !important; }
    .back-btn { background: none; border: none; color: #aaa; font-size: 13px; cursor: pointer; padding: 8px 0; }
    .bar-track { height: 6px; background: #ece8e3; border-radius: 3px; overflow: hidden; margin-bottom: 8px; }
    .bar-fill { height: 100%; border-radius: 3px; transition: width 0.6s ease; }
  `;

  // ===== INTRO =====
  if (stage === "intro") {
    return (
      <>
        <style>{css}</style>
        <div className="container">
          <div className="card">
            <div style={{ fontSize: 48, textAlign: "center", marginBottom: 8 }}>{"\u{1F33F}"}</div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: "#3a3a3a", textAlign: "center", marginBottom: 6 }}>Колесо ценностей</h1>
            <p style={{ fontSize: 14, color: "#8B7BAE", textAlign: "center", marginBottom: 16, fontWeight: 500 }}>Психологический тест на основе ACT-подхода</p>
            <div style={{ height: 2, background: "linear-gradient(90deg, transparent, #D4926A44, #8B7BAE44, transparent)", margin: "16px 0" }} />
            <p style={{ fontSize: 15, color: "#5a5a5a", lineHeight: 1.65, textAlign: "center", marginBottom: 12 }}>
              Этот тест поможет увидеть, насколько ваша жизнь сейчас совпадает с тем, что вам действительно важно.
            </p>
            <p style={{ fontSize: 15, color: "#5a5a5a", lineHeight: 1.65, textAlign: "center", marginBottom: 16 }}>
              Отвечайте так, как чувствуете прямо сейчас — не как «должно быть», а как есть.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", margin: "20px 0" }}>
              {SPHERES.map((s, i) => (
                <span key={i} style={{ fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 20, border: `1.5px solid ${s.color}`, color: s.color }}>
                  {s.icon} {s.name}
                </span>
              ))}
            </div>
            <p style={{ fontSize: 13, color: "#999", textAlign: "center", margin: "16px 0 24px" }}>
              {totalQuestions} вопросов \u2022 ~5 минут \u2022 шкала от 1 до 10
            </p>
            <button className="btn-start" onClick={() => setStage("test")}>Начать тест</button>
          </div>
        </div>
      </>
    );
  }

  // ===== TEST =====
  if (stage === "test") {
    const progress = answeredCount / totalQuestions;
    return (
      <>
        <style>{css}</style>
        <div className="container">
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
              <div style={{ flex: 1, height: 6, background: "#f0ece8", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", borderRadius: 3, width: `${progress * 100}%`, background: sphere.color, transition: "width 0.4s ease" }} />
              </div>
              <span style={{ fontSize: 12, color: "#999", fontWeight: 600 }}>{answeredCount}/{totalQuestions}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 12, border: `1.5px solid ${sphere.color}40`, background: `${sphere.color}18`, marginBottom: 24, width: "fit-content" }}>
              <span style={{ fontSize: 18 }}>{sphere.icon}</span>
              <span style={{ color: sphere.color, fontWeight: 700, fontSize: 13 }}>{sphere.name}</span>
            </div>
            <div style={{ opacity: animateIn ? 1 : 0, transform: animateIn ? "translateY(0)" : "translateY(12px)", transition: "all 0.25s", marginBottom: 28 }}>
              <p style={{ fontSize: 12, color: "#aaa", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Вопрос {currentQ + 1} из {sphere.questions.length}</p>
              <p style={{ fontSize: 17, fontWeight: 600, color: "#3a3a3a", lineHeight: 1.5 }}>{question}</p>
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 11, color: "#aaa" }}>Совсем нет</span>
                <span style={{ fontSize: 11, color: "#aaa" }}>Полностью да</span>
              </div>
              <div style={{ display: "flex", gap: 5, justifyContent: "center", flexWrap: "wrap" }}>
                {[1,2,3,4,5,6,7,8,9,10].map((v) => {
                  const sel = answers[currentKey] === v;
                  return (
                    <button key={v} className="scale-btn"
                      onClick={() => handleAnswer(v)}
                      onMouseEnter={() => setHoveredScore(v)} onMouseLeave={() => setHoveredScore(null)}
                      style={{
                        background: sel ? sphere.color : hoveredScore === v ? `${sphere.color}22` : "transparent",
                        color: sel ? "#fff" : sphere.color,
                        borderColor: sel ? sphere.color : `${sphere.color}44`,
                        transform: sel ? "scale(1.15)" : hoveredScore === v ? "scale(1.08)" : "scale(1)",
                      }}>{v}</button>
                  );
                })}
              </div>
            </div>
            {(currentSphere > 0 || currentQ > 0) && (
              <button className="back-btn" onClick={goBack}>{"\u2190"} Назад</button>
            )}
          </div>
        </div>
      </>
    );
  }

  // ===== RESULTS =====
  const scores = getScores();
  const insights = getOverallInsight(scores);
  const avgScore = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);

  return (
    <>
      <style>{css}</style>
      <div className="container">
        <div className="card" style={{ maxWidth: 540 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#3a3a3a", textAlign: "center", marginBottom: 6 }}>Ваше Колесо ценностей</h1>
          <p style={{ fontSize: 14, color: "#8B7BAE", textAlign: "center", marginBottom: 16, fontWeight: 500 }}>Средний балл: {avgScore} из 10</p>
          <div style={{ display: "flex", justifyContent: "center", margin: "16px 0 24px" }}>
            <canvas ref={canvasRef} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 24 }}>
            {SPHERES.map((sp, i) => {
              const score = scores[i];
              const interp = getInterpretation(score);
              return (
                <div key={sp.id} style={{ padding: 14, background: "#faf8f6", borderRadius: 14, border: "1px solid #f0ece8" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <span style={{ fontSize: 16 }}>{sp.icon}</span>
                    <span style={{ fontWeight: 700, color: "#3a3a3a", fontSize: 13 }}>{sp.name}</span>
                    <span style={{ marginLeft: "auto", color: "#fff", fontSize: 12, fontWeight: 700, padding: "2px 10px", borderRadius: 8, background: sp.color }}>{score.toFixed(1)}</span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(score / 10) * 100}%`, background: sp.color }} />
                  </div>
                  <p style={{ fontSize: 12, fontWeight: 700, marginBottom: 3, color: interp.level === "critical" ? "#c0392b" : interp.level === "low" ? "#D4926A" : interp.level === "mid" ? "#7A9E7E" : "#5B8A72" }}>
                    {interp.label}
                  </p>
                  <p style={{ fontSize: 12, color: "#6a6a6a", lineHeight: 1.5 }}>{interp.text}</p>
                </div>
              );
            })}
          </div>
          {insights.length > 0 && (
            <div style={{ padding: 18, background: "linear-gradient(135deg, #8B7BAE10, #D4926A08)", borderRadius: 14, marginBottom: 14, border: "1px solid #8B7BAE18" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: "#3a3a3a", marginBottom: 10 }}>{"\u{1F4A1}"} Что это может значить</h3>
              {insights.map((text, i) => (
                <p key={i} style={{ fontSize: 13, color: "#5a5a5a", lineHeight: 1.6, marginBottom: 8 }}>{text}</p>
              ))}
            </div>
          )}
          <div style={{ padding: 18, background: "linear-gradient(135deg, #7A9E7E12, #5B8A7210)", borderRadius: 14, marginBottom: 20, border: "1px solid #7A9E7E22" }}>
            <p style={{ fontSize: 13, color: "#5a5a5a", lineHeight: 1.6, textAlign: "center", fontStyle: "italic" }}>
              Если результаты откликнулись — это хороший повод поговорить с психологом. Не чтобы «починить», а чтобы разобраться, что стоит за цифрами.
            </p>
          </div>
          <button className="btn-start" onClick={() => {
            setStage("intro"); setCurrentSphere(0); setCurrentQ(0); setAnswers({});
          }}>Пройти заново</button>
        </div>
      </div>
    </>
  );
}
