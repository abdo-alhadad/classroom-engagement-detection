import { useMemo, useState } from 'react';
import session from './session.json';

const { students, classCurve, session: meta } = session;
const RISK_LINE = 60;

function sparkline(values, width = 240, height = 56) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = Math.max(1, max - min);
  return values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = height - ((value - min) / span) * (height - 6) - 3;
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

function ClassChart({ values }) {
  const width = 720;
  const height = 190;
  const max = 100;
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * width;
    const y = height - (value / max) * height;
    return [x, y];
  });
  const line = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${line} L${width} ${height} L0 ${height} Z`;
  const lowest = Math.min(...values);
  const lowestIndex = values.indexOf(lowest);

  return (
    <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Class engagement over the session">
      {[25, 50, 75, 100].map((tick) => (
        <line key={tick} x1="0" x2={width} y1={height - (tick / max) * height} y2={height - (tick / max) * height} className="chart__grid" />
      ))}
      <path d={area} className="chart__area" />
      <path d={line} className="chart__line" />
      <circle cx={points[lowestIndex][0]} cy={points[lowestIndex][1]} r="4" className="chart__dot" />
      <text x={points[lowestIndex][0] + 10} y={points[lowestIndex][1] - 8} className="chart__label">
        lowest · {lowest}%
      </text>
    </svg>
  );
}

function Trend({ curve }) {
  const head = curve.slice(0, 10).reduce((a, b) => a + b, 0) / 10;
  const tail = curve.slice(-10).reduce((a, b) => a + b, 0) / 10;
  const delta = Math.round(tail - head);
  if (Math.abs(delta) < 4) return <span className="trend trend--flat">steady</span>;
  return delta > 0
    ? <span className="trend trend--up">▲ {delta}</span>
    : <span className="trend trend--down">▼ {Math.abs(delta)}</span>;
}

function StudentPanel({ student, onClose }) {
  const below = student.curve.filter((value) => value < RISK_LINE).length;
  return (
    <div className="panel-backdrop" onClick={onClose}>
      <aside className="panel" onClick={(event) => event.stopPropagation()}>
        <header className="panel__head">
          <span className="eyebrow">Seat {student.seat}</span>
          <h2>{student.name}</h2>
          <button type="button" className="panel__close" onClick={onClose} aria-label="Close">×</button>
        </header>
        <div className="panel__stats">
          <div><span>Average</span><strong>{student.average}%</strong></div>
          <div><span>Below {RISK_LINE}%</span><strong>{below} min</strong></div>
          <div><span>Hand raises</span><strong>{student.handRaises}</strong></div>
        </div>
        <h3 className="panel__label">Across the session</h3>
        <svg className="spark" viewBox="0 0 240 56" preserveAspectRatio="none">
          <path d={sparkline(student.curve)} className="spark__line" />
        </svg>
        <ul className="minutes">
          {student.curve.map((value, index) => (
            <li key={index} className={value < RISK_LINE ? 'is-low' : ''}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <span className="minutes__bar"><span style={{ width: `${value}%` }} /></span>
              <span className="minutes__value">{value}</span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

export default function App() {
  const [sort, setSort] = useState('average');
  const [onlyRisk, setOnlyRisk] = useState(false);
  const [open, setOpen] = useState(null);

  const average = Math.round(classCurve.reduce((a, b) => a + b, 0) / classCurve.length);
  const atRisk = students.filter((student) => student.average < RISK_LINE);
  const peak = Math.max(...classCurve);
  const low = Math.min(...classCurve);

  const rows = useMemo(() => {
    const list = students.filter((student) => (onlyRisk ? student.average < RISK_LINE : true));
    if (sort === 'average') list.sort((a, b) => a.average - b.average);
    if (sort === 'average-desc') list.sort((a, b) => b.average - a.average);
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'raises') list.sort((a, b) => b.handRaises - a.handRaises);
    return list;
  }, [sort, onlyRisk]);

  return (
    <div className="app">
      <header className="header">
        <div className="shell header__inner">
          <a className="logo" href="#top">
            <span className="logo__mark" aria-hidden="true" />
            Attendance & Attention
          </a>
          <nav className="header__nav">
            <span className="is-active">Session</span>
            <span>Classes</span>
            <span>Reports</span>
          </nav>
          <span className="notice">Sample session · no camera or model attached</span>
        </div>
      </header>

      <main className="shell" id="top">
        <section className="head">
          <div>
            <span className="eyebrow">{meta.class} · {meta.date} · {meta.start}</span>
            <h1>{meta.title}</h1>
            <p className="head__meta">{meta.teacher} · {meta.lengthMinutes} minutes · {students.length} students</p>
          </div>
          <div className="head__stats">
            <div><span>Class average</span><strong>{average}%</strong></div>
            <div><span>Lowest minute</span><strong>{low}%</strong></div>
            <div><span>Peak minute</span><strong>{peak}%</strong></div>
            <div><span>Below {RISK_LINE}%</span><strong>{atRisk.length}</strong></div>
          </div>
        </section>

        <section className="card">
          <div className="card__head">
            <h2>Attention across the lesson</h2>
            <span>Average of {students.length} students, minute by minute</span>
          </div>
          <ClassChart values={classCurve} />
          <div className="axis">
            <span>min 1</span>
            <span>min {Math.round(classCurve.length / 2)}</span>
            <span>min {classCurve.length}</span>
          </div>
          <p className="card__note">
            The dip in the middle lines up with the worked example. Worth checking whether that block ran long.
          </p>
        </section>

        <section className="card">
          <div className="card__head">
            <h2>Students</h2>
            <div className="controls">
              <label className="check">
                <input type="checkbox" checked={onlyRisk} onChange={(event) => setOnlyRisk(event.target.checked)} />
                Only below {RISK_LINE}%
              </label>
              <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort students">
                <option value="average">Lowest average first</option>
                <option value="average-desc">Highest average first</option>
                <option value="raises">Most hand raises</option>
                <option value="name">Name</option>
              </select>
            </div>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Seat</th>
                <th>Average</th>
                <th>Trend</th>
                <th>Hand raises</th>
                <th>Camera on</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((student) => (
                <tr key={student.id} className={student.average < RISK_LINE ? 'is-risk' : ''}>
                  <td className="table__name">{student.name}</td>
                  <td className="table__muted">{student.seat}</td>
                  <td>
                    <div className="meter">
                      <span className="meter__track"><span className="meter__fill" style={{ width: `${student.average}%` }} /></span>
                      <span className="meter__value">{student.average}%</span>
                    </div>
                  </td>
                  <td><Trend curve={student.curve} /></td>
                  <td className="table__muted">{student.handRaises}</td>
                  <td className="table__muted">{student.cameraOn}%</td>
                  <td><button type="button" className="link" onClick={() => setOpen(student)}>Open</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 ? <p className="empty">No student is below {RISK_LINE}% in this session.</p> : null}
        </section>

        <footer className="footer">
          <span>
            Classroom Engagement — a review interface running on one recorded sample session. There is no camera,
            no detector and no model in this build.
          </span>
          <a href="https://github.com/abdo-alhadad/classroom-engagement-detection">Source on GitHub</a>
        </footer>
      </main>

      {open ? <StudentPanel student={open} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}
