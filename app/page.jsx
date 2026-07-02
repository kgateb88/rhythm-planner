"use client";

import { useState } from "react";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const DEFAULT_TASKS_SUMMER = [
  { id: 1, name: "Morning workout", duration: 60, frequency: 4, category: "fitness", anchor: true, color: "#C8A96E", note: "~7am" },
  { id: 2, name: "Dog walk – morning", duration: 30, frequency: 7, category: "pets", anchor: true, color: "#7FB5A0", note: "5am" },
  { id: 3, name: "Leads group meeting", duration: 90, frequency: 1, category: "work", anchor: true, color: "#8BAEC8", note: "Fri 7:30–9am", pinnedDay: 4 },
  { id: 4, name: "Dusting", duration: 20, frequency: 1, category: "cleaning", anchor: false, color: "#A89BC8", pinnedDay: 0 },
  { id: 6, name: "Wash floors", duration: 30, frequency: 1, category: "cleaning", anchor: false, color: "#A89BC8", pinnedDay: 2 },
  { id: 14, name: "Laundry", duration: 20, frequency: 1, category: "cleaning", anchor: false, color: "#A89BC8", pinnedDay: 4 },
  { id: 5, name: "Vacuum", duration: 25, frequency: 1, category: "cleaning", anchor: false, color: "#A89BC8", pinnedDay: 5 },
  { id: 7, name: "Bathrooms", duration: 30, frequency: 1, category: "cleaning", anchor: false, color: "#A89BC8", pinnedDay: 6 },
  { id: 8, name: "Water plants – indoor", duration: 15, frequency: 2, category: "plants", anchor: false, color: "#85B87A" },
  { id: 9, name: "Water succulents", duration: 10, frequency: 1, category: "plants", anchor: false, color: "#85B87A", note: "every 2 weeks" },
  { id: 10, name: "Yard walk / inspect", duration: 20, frequency: 2, category: "yard", anchor: false, color: "#5A9E6F" },
  { id: 11, name: "Pest control", duration: 15, frequency: 1, category: "home", anchor: false, color: "#C87B6E", note: "monthly" },
  { id: 12, name: "Meal prep", duration: 60, frequency: 2, category: "cooking", anchor: false, color: "#D4A96A" },
  { id: 15, name: "Trash out", duration: 10, frequency: 1, category: "home", anchor: false, color: "#C87B6E", pinnedDay: 0, note: "after work" },
];

const DEFAULT_TASKS_WINTER = [
  { id: 1, name: "Morning workout", duration: 60, frequency: 4, category: "fitness", anchor: true, color: "#C8A96E", note: "~7am" },
  { id: 2, name: "Dog walk – morning", duration: 30, frequency: 7, category: "pets", anchor: true, color: "#7FB5A0", note: "7am" },
  { id: 13, name: "Dog walk – evening", duration: 20, frequency: 7, category: "pets", anchor: true, color: "#7FB5A0", note: "evening" },
  { id: 3, name: "Leads group meeting", duration: 90, frequency: 1, category: "work", anchor: true, color: "#8BAEC8", note: "Fri 7:30–9am", pinnedDay: 4 },
  { id: 4, name: "Dusting", duration: 20, frequency: 1, category: "cleaning", anchor: false, color: "#A89BC8", pinnedDay: 0 },
  { id: 6, name: "Wash floors", duration: 30, frequency: 1, category: "cleaning", anchor: false, color: "#A89BC8", pinnedDay: 2 },
  { id: 14, name: "Laundry", duration: 20, frequency: 1, category: "cleaning", anchor: false, color: "#A89BC8", pinnedDay: 4 },
  { id: 5, name: "Vacuum", duration: 25, frequency: 1, category: "cleaning", anchor: false, color: "#A89BC8", pinnedDay: 5 },
  { id: 7, name: "Bathrooms", duration: 30, frequency: 1, category: "cleaning", anchor: false, color: "#A89BC8", pinnedDay: 6 },
  { id: 8, name: "Water plants – indoor", duration: 15, frequency: 2, category: "plants", anchor: false, color: "#85B87A" },
  { id: 9, name: "Water succulents", duration: 10, frequency: 1, category: "plants", anchor: false, color: "#85B87A", note: "every 2 weeks" },
  { id: 10, name: "Yard walk / inspect", duration: 20, frequency: 2, category: "yard", anchor: false, color: "#5A9E6F" },
  { id: 11, name: "Pest control", duration: 15, frequency: 1, category: "home", anchor: false, color: "#C87B6E", note: "monthly" },
  { id: 12, name: "Meal prep", duration: 60, frequency: 2, category: "cooking", anchor: false, color: "#D4A96A" },
  { id: 15, name: "Trash out", duration: 10, frequency: 1, category: "home", anchor: false, color: "#C87B6E", pinnedDay: 0, note: "after work" },
];

const DAILY_CAPACITY = 120;

const categoryIcons = {
  fitness: "◈", pets: "◉", cleaning: "◇", plants: "◆",
  yard: "◈", home: "◎", cooking: "◐", work: "◻",
};

function buildSchedule(tasks) {
  const schedule = DAYS.map(() => []);
  const dayLoad = new Array(7).fill(0);
  const anchors = tasks.filter(t => t.anchor);
  const nonAnchors = tasks.filter(t => !t.anchor);

  anchors.forEach(task => {
    if (task.pinnedDay !== undefined) {
      schedule[task.pinnedDay].push({ ...task, overloaded: false });
    } else {
      const interval = Math.floor(7 / task.frequency);
      for (let i = 0; i < task.frequency; i++) {
        const dayIdx = Math.min(i * interval, 6);
        schedule[dayIdx].push({ ...task, overloaded: false });
      }
    }
  });

  nonAnchors.forEach(task => {
    if (task.pinnedDay !== undefined) {
      const overloaded = dayLoad[task.pinnedDay] + task.duration > DAILY_CAPACITY;
      schedule[task.pinnedDay].push({ ...task, overloaded });
      dayLoad[task.pinnedDay] += task.duration;
    } else {
      const interval = Math.floor(7 / task.frequency);
      for (let i = 0; i < task.frequency; i++) {
        let dayIdx = Math.min(i * interval, 6);
        let best = dayIdx;
        let bestLoad = dayLoad[dayIdx];
        for (let offset = -1; offset <= 1; offset++) {
          const d = Math.max(0, Math.min(6, dayIdx + offset));
          if (dayLoad[d] < bestLoad) { bestLoad = dayLoad[d]; best = d; }
        }
        const overloaded = dayLoad[best] + task.duration > DAILY_CAPACITY;
        schedule[best].push({ ...task, overloaded });
        dayLoad[best] += task.duration;
      }
    }
  });

  return { schedule, dayLoad };
}

export default function RhythmPlanner() {
  const isSummer = [5, 6, 7, 8, 9].includes(new Date().getMonth());
  const [season, setSeason] = useState(isSummer ? "summer" : "winter");
  const [tasks, setTasks] = useState(isSummer ? DEFAULT_TASKS_SUMMER : DEFAULT_TASKS_WINTER);
  const [view, setView] = useState("week");
  const [checked, setChecked] = useState({});
  const [newTask, setNewTask] = useState({ name: "", duration: 30, frequency: 1, category: "cleaning", anchor: false, pinnedDay: undefined, time: "" });

  const switchSeason = (s) => {
    setSeason(s);
    setTasks(s === "summer" ? DEFAULT_TASKS_SUMMER : DEFAULT_TASKS_WINTER);
    setChecked({});
  };

  const { schedule, dayLoad } = buildSchedule(tasks);

  const toggleCheck = (dayIdx, taskId) => {
    const key = `${dayIdx}-${taskId}`;
    setChecked(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const deleteTask = (id) => setTasks(prev => prev.filter(t => t.id !== id));

  const addTask = () => {
    if (!newTask.name.trim()) return;
    const colors = { fitness: "#C8A96E", pets: "#7FB5A0", cleaning: "#A89BC8", plants: "#85B87A", yard: "#5A9E6F", home: "#C87B6E", cooking: "#D4A96A", work: "#8BAEC8" };
    setTasks(prev => [...prev, { ...newTask, id: Date.now(), color: colors[newTask.category], note: newTask.time || undefined }]);
    setNewTask({ name: "", duration: 30, frequency: 1, category: "cleaning", anchor: false, pinnedDay: undefined, time: "" });
    setView("week");
  };

  const totalWeeklyMinutes = tasks.reduce((sum, t) => sum + t.duration * t.frequency, 0);
  const totalWeeklyHours = (totalWeeklyMinutes / 60).toFixed(1);

  return (
    <div style={{ minHeight: "100vh", background: "#0E0E0E", color: "#E8E2D9", fontFamily: "'Georgia', 'Times New Roman', serif" }}>
      <div style={{ borderBottom: "1px solid #2A2A2A", padding: "28px 32px 20px", display: "flex", alignItems: "flex-end", justifyContent: "space-between", background: "linear-gradient(180deg, #141414 0%, #0E0E0E 100%)" }}>
        <div>
          <div style={{ fontSize: "11px", letterSpacing: "4px", color: "#666", textTransform: "uppercase", marginBottom: "6px", fontFamily: "monospace" }}>weekly rhythm</div>
          <div style={{ fontSize: "28px", fontWeight: "400", color: "#E8E2D9", letterSpacing: "-0.5px" }}>Life Ops Planner</div>
        </div>
        <div style={{ textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "10px" }}>
          <div style={{ display: "flex", border: "1px solid #2A2A2A", borderRadius: "3px", overflow: "hidden" }}>
            {["summer", "winter"].map(s => (
              <button key={s} onClick={() => switchSeason(s)} style={{ background: season === s ? "#1E1E1E" : "none", border: "none", color: season === s ? "#C8A96E" : "#555", fontSize: "10px", letterSpacing: "2px", textTransform: "uppercase", fontFamily: "monospace", padding: "6px 14px", cursor: "pointer", borderRight: s === "summer" ? "1px solid #2A2A2A" : "none" }}>
                {s === "summer" ? "☀ Summer" : "◌ Winter"}
              </button>
            ))}
          </div>
          <div style={{ fontSize: "11px", color: "#666", fontFamily: "monospace" }}>{totalWeeklyHours} hrs / week · {tasks.length} tasks</div>
        </div>
      </div>

      <div style={{ display: "flex", borderBottom: "1px solid #1E1E1E", padding: "0 32px" }}>
        {[["week", "Week View"], ["tasks", "My Tasks"], ["add", "+ Add Task"]].map(([v, label]) => (
          <button key={v} onClick={() => setView(v)} style={{ background: "none", border: "none", color: view === v ? "#C8A96E" : "#555", fontSize: "12px", letterSpacing: "2px", textTransform: "uppercase", fontFamily: "monospace", padding: "14px 20px 12px", cursor: "pointer", borderBottom: view === v ? "2px solid #C8A96E" : "2px solid transparent", transition: "all 0.2s" }}>{label}</button>
        ))}
      </div>

      <div style={{ padding: "28px 32px" }}>
        {view === "week" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "8px" }}>
              {DAYS.map((day, di) => {
                const load = dayLoad[di];
                const pct = Math.min(100, (load / DAILY_CAPACITY) * 100);
                const overloaded = load > DAILY_CAPACITY;
                return (
                  <div key={day} style={{ background: "#141414", border: `1px solid ${overloaded ? "#5A2020" : "#222"}`, borderRadius: "4px", padding: "14px 10px", minHeight: "240px" }}>
                    <div style={{ marginBottom: "10px" }}>
                      <div style={{ fontSize: "10px", letterSpacing: "3px", color: "#555", fontFamily: "monospace", textTransform: "uppercase" }}>{day}</div>
                      <div style={{ height: "3px", background: "#1E1E1E", borderRadius: "2px", marginTop: "6px", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: overloaded ? "#8B3030" : "#3A6E54", transition: "width 0.4s ease" }} />
                      </div>
                      <div style={{ fontSize: "9px", color: overloaded ? "#8B3030" : "#444", fontFamily: "monospace", marginTop: "3px" }}>{Math.round(load / 60 * 10) / 10}h</div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                      {schedule[di].map((task) => {
                        const key = `${di}-${task.id}`;
                        const done = checked[key];
                        return (
                          <div key={task.id + di} onClick={() => toggleCheck(di, task.id)} style={{ padding: "6px 8px", background: "#1C1C1C", borderLeft: `2px solid ${done ? "#333" : task.color}`, borderRadius: "2px", cursor: "pointer", opacity: done ? 0.4 : 1, transition: "all 0.2s" }}>
                            <div style={{ fontSize: "10px", color: done ? "#444" : "#C8C2B9", lineHeight: "1.3", textDecoration: done ? "line-through" : "none" }}>
                              {categoryIcons[task.category]} {task.name}
                            </div>
                            <div style={{ fontSize: "9px", color: "#444", fontFamily: "monospace", marginTop: "2px" }}>
                              {task.duration}m{task.anchor ? " · anchor" : ""}{task.note ? ` · ${task.note}` : ""}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: "24px", display: "flex", gap: "20px", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "12px", height: "3px", background: "#3A6E54", borderRadius: "2px" }} />
                <span style={{ fontSize: "10px", color: "#555", fontFamily: "monospace" }}>within capacity</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "12px", height: "3px", background: "#8B3030", borderRadius: "2px" }} />
                <span style={{ fontSize: "10px", color: "#555", fontFamily: "monospace" }}>overloaded day</span>
              </div>
              <div style={{ fontSize: "10px", color: "#444", fontFamily: "monospace", marginLeft: "auto" }}>tap any task to mark done</div>
            </div>
          </div>
        )}

        {view === "tasks" && (
          <div>
            {["work", "fitness", "pets", "cleaning", "plants", "yard", "home", "cooking"].map(cat => {
              const catTasks = tasks.filter(t => t.category === cat);
              if (!catTasks.length) return null;
              return (
                <div key={cat} style={{ marginBottom: "24px" }}>
                  <div style={{ fontSize: "10px", letterSpacing: "3px", color: "#666", textTransform: "uppercase", fontFamily: "monospace", marginBottom: "10px" }}>
                    {categoryIcons[cat]} {cat}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {catTasks.map(task => (
                      <div key={task.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: "#141414", border: "1px solid #222", borderLeft: `3px solid ${task.color}`, borderRadius: "3px" }}>
                        <div>
                          <div style={{ fontSize: "13px", color: "#D8D2C9" }}>{task.name}</div>
                          <div style={{ fontSize: "10px", color: "#555", fontFamily: "monospace", marginTop: "3px" }}>
                            {task.duration} min · {task.frequency}×/week
                            {task.note && <span style={{ color: "#666", marginLeft: "8px" }}>· {task.note}</span>}
                            {task.anchor && <span style={{ color: "#C8A96E", marginLeft: "8px" }}>anchor</span>}
                          </div>
                        </div>
                        <button onClick={() => deleteTask(task.id)} style={{ background: "none", border: "1px solid #2A2A2A", color: "#555", fontSize: "10px", padding: "4px 10px", cursor: "pointer", borderRadius: "2px", fontFamily: "monospace" }}>remove</button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {view === "add" && (
          <div style={{ maxWidth: "480px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <label style={{ fontSize: "10px", color: "#666", letterSpacing: "2px", fontFamily: "monospace", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>Task name</label>
                <input type="text" placeholder="e.g. Trash out" value={newTask.name}
                  onChange={e => setNewTask(p => ({ ...p, name: e.target.value }))}
                  style={{ width: "100%", background: "#141414", border: "1px solid #2A2A2A", color: "#D8D2C9", padding: "10px 14px", fontSize: "13px", borderRadius: "3px", outline: "none", fontFamily: "Georgia, serif", boxSizing: "border-box" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ fontSize: "10px", color: "#666", letterSpacing: "2px", fontFamily: "monospace", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>Duration (min)</label>
                  <input type="number" min="5" max="180" step="5" value={newTask.duration}
                    onChange={e => setNewTask(p => ({ ...p, duration: parseInt(e.target.value) }))}
                    style={{ width: "100%", background: "#141414", border: "1px solid #2A2A2A", color: "#D8D2C9", padding: "10px 14px", fontSize: "13px", borderRadius: "3px", outline: "none", fontFamily: "monospace", boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ fontSize: "10px", color: "#666", letterSpacing: "2px", fontFamily: "monospace", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>Times / week</label>
                  <input type="number" min="1" max="7" value={newTask.frequency}
                    onChange={e => setNewTask(p => ({ ...p, frequency: parseInt(e.target.value) }))}
                    style={{ width: "100%", background: "#141414", border: "1px solid #2A2A2A", color: "#D8D2C9", padding: "10px 14px", fontSize: "13px", borderRadius: "3px", outline: "none", fontFamily: "monospace", boxSizing: "border-box" }} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: "10px", color: "#666", letterSpacing: "2px", fontFamily: "monospace", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>Category</label>
                <select value={newTask.category} onChange={e => setNewTask(p => ({ ...p, category: e.target.value }))}
                  style={{ width: "100%", background: "#141414", border: "1px solid #2A2A2A", color: "#D8D2C9", padding: "10px 14px", fontSize: "13px", borderRadius: "3px", outline: "none", fontFamily: "Georgia, serif", boxSizing: "border-box" }}>
                  {["fitness", "pets", "cleaning", "plants", "yard", "home", "cooking", "work"].map(c => (
                    <option key={c} value={c}>{categoryIcons[c]} {c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "10px", color: "#666", letterSpacing: "2px", fontFamily: "monospace", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>Pin to day (optional)</label>
                <select value={newTask.pinnedDay === undefined ? "" : newTask.pinnedDay}
                  onChange={e => setNewTask(p => ({ ...p, pinnedDay: e.target.value === "" ? undefined : parseInt(e.target.value) }))}
                  style={{ width: "100%", background: "#141414", border: "1px solid #2A2A2A", color: "#D8D2C9", padding: "10px 14px", fontSize: "13px", borderRadius: "3px", outline: "none", fontFamily: "Georgia, serif", boxSizing: "border-box" }}>
                  <option value="">Auto-distribute</option>
                  {["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map((d, i) => (
                    <option key={i} value={i}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "10px", color: "#666", letterSpacing: "2px", fontFamily: "monospace", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>Time note (optional)</label>
                <input type="text" placeholder="e.g. after work, 6pm, morning" value={newTask.time}
                  onChange={e => setNewTask(p => ({ ...p, time: e.target.value }))}
                  style={{ width: "100%", background: "#141414", border: "1px solid #2A2A2A", color: "#D8D2C9", padding: "10px 14px", fontSize: "13px", borderRadius: "3px", outline: "none", fontFamily: "Georgia, serif", boxSizing: "border-box" }} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div onClick={() => setNewTask(p => ({ ...p, anchor: !p.anchor }))} style={{ width: "36px", height: "20px", background: newTask.anchor ? "#C8A96E" : "#222", borderRadius: "10px", cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
                  <div style={{ width: "14px", height: "14px", background: "#E8E2D9", borderRadius: "50%", position: "absolute", top: "3px", left: newTask.anchor ? "19px" : "3px", transition: "left 0.2s" }} />
                </div>
                <div>
                  <div style={{ fontSize: "12px", color: "#C8C2B9" }}>Anchor task</div>
                  <div style={{ fontSize: "10px", color: "#555", fontFamily: "monospace" }}>protected — scheduled before everything else</div>
                </div>
              </div>
              <button onClick={addTask} style={{ background: "#C8A96E", border: "none", color: "#0E0E0E", padding: "13px 24px", fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", fontFamily: "monospace", cursor: "pointer", borderRadius: "3px", marginTop: "8px", fontWeight: "600" }}>
                Add to rhythm
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}