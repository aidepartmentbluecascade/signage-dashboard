import { useState, useMemo, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area,
} from "recharts";

/* ══════ PRE-COMPUTED DATA FROM PREPROCESSED CSV (4,395 rows) ══════ */
const DATA = {
  total: 4395,
  status: { Won: 397, Lost: 3866, "Cold Lead": 132 },
  stats: {
    Won: { count: 397, avgPrice: 1668, medPrice: 1276, avgRev: 2.64, totalRev: 653744, calls: 1088, emails: 4119, callsPerLead: 2.74, emailsPerLead: 10.38 },
    Lost: { count: 3866, avgPrice: 2695, medPrice: 1797, avgRev: 0.58, totalRev: 0, calls: 5291, emails: 3557, callsPerLead: 1.37, emailsPerLead: 0.92 },
    "Cold Lead": { count: 132, avgPrice: 2436, medPrice: 1615, avgRev: 0.06, totalRev: 0, calls: 39, emails: 13, callsPerLead: 0.30, emailsPerLead: 0.10 },
  },
  locationByCountry: {
    Won: [["United States",355],["Pakistan",22],["Canada",6],["France",2],["Other",12]],
    Lost: [["United States",3305],["Pakistan",421],["Canada",17],["France",10],["Other",113]],
    "Cold Lead": [["United States",119],["Pakistan",9],["Canada",2],["Other",2]],
  },
  locationByState: {
    Won: [["California",8],["Florida",6],["Punjab",5],["New Jersey",3],["Rhode Island",3],["New York",3],["Colorado",3],["Texas",3],["Washington",2],["Indiana",2]],
    Lost: [["Punjab",99],["Florida",50],["California",39],["Texas",34],["New York",30],["Pennsylvania",26],["Georgia",19],["New Jersey",19],["North Carolina",18],["Massachusetts",17]],
  },
  stateSales: [
    { s:"United States (Unspecified)", rev:510268, c:308 },{ s:"Pakistan (Unspecified)", rev:40628, c:17 },
    { s:"Unknown", rev:15924, c:9 },{ s:"California", rev:11950, c:8 },{ s:"Hawaii", rev:10850, c:2 },
    { s:"Florida", rev:9257, c:6 },{ s:"New Jersey", rev:4857, c:3 },{ s:"Rhode Island", rev:4843, c:3 },
    { s:"Punjab", rev:4615, c:5 },{ s:"New York", rev:4611, c:3 },{ s:"Canada", rev:3747, c:6 },
    { s:"Washington", rev:3427, c:2 },{ s:"Colombia", rev:3290, c:1 },{ s:"Michigan", rev:2525, c:2 },
    { s:"Texas", rev:2520, c:3 },{ s:"Colorado", rev:2321, c:3 },{ s:"Indiana", rev:2215, c:2 },
  ],
  countrySales: [
    { c:"United States", rev:583009, n:355 },{ c:"Pakistan", rev:45243, n:22 },
    { c:"Unknown", rev:15924, n:9 },{ c:"Canada", rev:3747, n:6 },
    { c:"Colombia", rev:3290, n:1 },{ c:"France", rev:1420, n:2 },
    { c:"Israel", rev:631, n:1 },{ c:"Italy", rev:480, n:1 },
  ],
  leadEntryWon: [31,28,27,26,18,17,13,11,15,5,10,7,8,4,3,7,5,5,19,18,29,31,30,30],
  leadEntryLost: [254,294,236,249,180,141,123,133,109,104,117,96,141,63,88,126,81,106,114,165,232,204,245,265],
  leadEntryCold: [8,7,6,11,5,3,5,7,3,6,3,12,4,2,2,2,3,4,5,5,10,4,4,11],
  leadEntryAll: [293,329,269,286,203,161,141,151,127,115,130,115,153,69,93,135,89,115,138,188,271,239,279,306],
  signRequests: [
    { t:"3D METAL BACKLIT", c:111 },{ t:"3D Sign", c:96 },{ t:"3D Acrylic frontlit sign", c:93 },
    { t:"2D Metal/Acrylic", c:76 },{ t:"Lightbox", c:65 },{ t:"3D/2D Blade sign", c:41 },
    { t:"2D Letter Signs", c:13 },{ t:"3D Metal backlit Signs", c:12 },{ t:"Channel Letters", c:9 },
    { t:"3D frontlit Signs", c:9 },{ t:"Cabinet Signs", c:8 },{ t:"Push through cabinet", c:7 },
  ],
  signByStatus: {
    Won: [["3D Sign",12],["3D METAL BACKLIT",7],["3D Acrylic frontlit sign",7],["2D Metal/Acrylic",6],["3D/2D Blade sign",4],["Lightbox",3]],
    Lost: [["3D METAL BACKLIT",104],["3D Acrylic frontlit sign",86],["3D Sign",84],["2D Metal/Acrylic",70],["Lightbox",62],["3D/2D Blade sign",37],["2D Letter Signs",13],["3D Metal backlit Signs",12]],
    "Cold Lead": [],
  },
  signSales: [
    { t:"3D Sign", rev:12775, c:12, avg:1065 },{ t:"3D Acrylic frontlit", rev:10115, c:7, avg:1445 },
    { t:"3D METAL BACKLIT", rev:8073, c:7, avg:1153 },{ t:"3D/2D Blade sign", rev:4457, c:4, avg:1114 },
    { t:"2D Metal/Acrylic", rev:2881, c:6, avg:480 },{ t:"Lightbox", rev:1929, c:3, avg:643 },
  ],
  signSalesByLoc: [
    { combo:"3D METAL BACKLIT — US", rev:8073, c:7 },{ combo:"3D Sign — Hawaii", rev:6616, c:1 },
    { combo:"3D Acrylic — Florida", rev:5152, c:2 },{ combo:"3D Acrylic — US", rev:4963, c:5 },
    { combo:"Blade sign — US", rev:4457, c:4 },{ combo:"3D Sign — US", rev:3110, c:8 },
    { combo:"2D Metal — US", rev:2881, c:6 },{ combo:"Lightbox — US", rev:1929, c:3 },
    { combo:"3D Sign — Indiana", rev:950, c:1 },{ combo:"3D Sign — Colorado", rev:819, c:1 },
  ],
  priceRange: { min:135, max:13580, mean:1668, median:1276, q25:854, q75:1942 },
  priceDist: [
    { r:"$0-500", Won:32, Lost:197, Cold:3 },{ r:"$500-1K", Won:109, Lost:599, Cold:31 },
    { r:"$1K-2K", Won:162, Lost:1210, Cold:43 },{ r:"$2K-3K", Won:54, Lost:679, Cold:25 },
    { r:"$3K-5K", Won:20, Lost:506, Cold:11 },{ r:"$5K-10K", Won:13, Lost:260, Cold:14 },
    { r:"$10K+", Won:2, Lost:127, Cold:3 },
  ],
  revConv: [
    { rev:"1", rate:9.7, total:723, won:70 },{ rev:"2", rate:23.5, total:298, won:70 },
    { rev:"3", rate:34.2, total:152, won:52 },{ rev:"4", rate:30.9, total:81, won:25 },
    { rev:"5", rate:29.1, total:55, won:16 },{ rev:"6", rate:34.3, total:35, won:12 },
    { rev:"7", rate:66.7, total:24, won:16 },{ rev:"8", rate:41.7, total:36, won:15 },
    { rev:"9", rate:85.7, total:7, won:6 },{ rev:"10+", rate:64.7, total:17, won:11 },
  ],
  revBehavior: [
    { m:"Zero Revisions", Won:104, Lost:2738, Cold:125 },
    { m:"1+ Revisions", Won:293, Lost:1128, Cold:7 },
    { m:"3+ Revisions", Won:153, Lost:254, Cold:0 },
    { m:"5+ Revisions", Won:76, Lost:98, Cold:0 },
  ],
  leadSource: [
    { src:"Google", Won:257, Lost:2713, Cold:63 },
    { src:"Not a Lead", Won:135, Lost:1114, Cold:66 },
    { src:"Not Available", Won:5, Lost:34, Cold:2 },
    { src:"FaceBook", Won:0, Lost:5, Cold:1 },
  ],
  monthlySales: [
    { m:"Sep'24", rev:13370, c:9 },{ m:"Oct'24", rev:36510, c:29 },{ m:"Nov'24", rev:16981, c:11 },
    { m:"Dec'24", rev:26307, c:24 },{ m:"Jan'25", rev:36856, c:23 },{ m:"Feb'25", rev:22193, c:15 },
    { m:"Mar'25", rev:19614, c:17 },{ m:"Apr'25", rev:47445, c:26 },{ m:"May'25", rev:32578, c:22 },
    { m:"Jun'25", rev:26794, c:12 },{ m:"Jul'25", rev:78855, c:28 },{ m:"Aug'25", rev:53905, c:22 },
    { m:"Sep'25", rev:62901, c:31 },{ m:"Oct'25", rev:59002, c:35 },{ m:"Nov'25", rev:9693, c:7 },
    { m:"Dec'25", rev:20674, c:17 },{ m:"Jan'26", rev:36552, c:25 },{ m:"Feb'26", rev:24953, c:24 },
    { m:"Mar'26", rev:28560, c:15 },
  ],
  dailySales: [
    { d:"Mon", rev:103667, c:56 },{ d:"Tue", rev:117481, c:70 },{ d:"Wed", rev:117030, c:76 },
    { d:"Thu", rev:119653, c:67 },{ d:"Fri", rev:101811, c:60 },{ d:"Sat", rev:58369, c:39 },
    { d:"Sun", rev:35732, c:24 },
  ],
  hourlySales: [
    { h:"8pm", rev:71621, c:28 },{ h:"11pm", rev:58907, c:29 },{ h:"12am", rev:58212, c:31 },
    { h:"10pm", rev:57851, c:30 },{ h:"9pm", rev:43627, c:31 },{ h:"3am", rev:41818, c:25 },
    { h:"1am", rev:39514, c:27 },{ h:"2am", rev:39077, c:27 },{ h:"8am", rev:33575, c:15 },
    { h:"7pm", rev:27471, c:18 },{ h:"5am", rev:27395, c:17 },{ h:"6pm", rev:25656, c:19 },
  ],
  emailType: [
    { cat:"Won", Business:205, Personal:192 },
    { cat:"Lost", Business:1250, Personal:2614 },
    { cat:"Cold Lead", Business:34, Personal:98 },
  ],
  journey: [
    { j:"New", Won:150, Lost:3504, Cold:127 },{ j:"Purchased", Won:215, Lost:9, Cold:0 },
    { j:"Abandoned Cart", Won:12, Lost:131, Cold:4 },{ j:"Added to cart", Won:11, Lost:38, Cold:0 },
    { j:"Not Available", Won:9, Lost:177, Cold:1 },{ j:"Begin Checkout", Won:0, Lost:7, Cold:0 },
  ],
  traffic: [
    { src:"Google Organic", Won:158, Lost:1895, Cold:61 },
    { src:"Google PPC", Won:99, Lost:818, Cold:2 },
    { src:"Not a Lead", Won:135, Lost:1114, Cold:66 },
    { src:"Not Available", Won:5, Lost:34, Cold:2 },
    { src:"Facebook", Won:0, Lost:5, Cold:1 },
  ],
  utmKw: [
    { kw:"company signs", Won:17, Lost:174, t:192 },{ kw:"custom logo sign", Won:9, Lost:32, t:42 },
    { kw:"outdoor building signage", Won:4, Lost:35, t:39 },{ kw:"backlit sign", Won:4, Lost:32, t:36 },
    { kw:"storefront signs", Won:3, Lost:24, t:27 },{ kw:"building lettering signage", Won:1, Lost:14, t:15 },
    { kw:"illuminated signs", Won:3, Lost:11, t:14 },{ kw:"business sign maker", Won:1, Lost:12, t:13 },
    { kw:"corporate signage", Won:3, Lost:9, t:12 },{ kw:"custom lightbox sign", Won:0, Lost:11, t:11 },
  ],
  prefPrice: [
    { r:"$0-500", c:232 },{ r:"$500-1K", c:739 },{ r:"$1K-2K", c:1415 },
    { r:"$2K-3K", c:758 },{ r:"$3K-5K", c:537 },{ r:"$5K-10K", c:287 },{ r:"$10K+", c:132 },
  ],
  convDuration: { avg:26.1, median:10, min:0, max:386 },
};

/* ══════ THEME ══════ */
const T = {
  won:"#34d399", lost:"#fb7185", cold:"#fbbf24",
  p:"#818cf8", p2:"#c084fc", acc:"#38bdf8",
  bg:"#020617", card:"#0f172a", card2:"#1e293b",
  tx:"#f1f5f9", tx2:"#94a3b8", brd:"#334155",
  blue:"#60a5fa", org:"#fb923c", pk:"#f472b6",
};

const fmt = n => { if(n>=1e6) return `$${(n/1e6).toFixed(1)}M`; if(n>=1e3) return `$${(n/1e3).toFixed(1)}K`; return `$${n}`; };
const fN = n => n>=1e3 ? `${(n/1e3).toFixed(1)}K` : n;
const pct = (a,b) => b ? `${(a/b*100).toFixed(1)}%` : "0%";

/* ══════ REUSABLE COMPONENTS ══════ */
const KPI = ({label,value,sub,color=T.p}) => (
  <div style={{background:`linear-gradient(160deg,${T.card},${T.card2}88)`,border:`1px solid ${T.brd}44`,borderRadius:12,padding:"16px 20px",flex:1,minWidth:160,borderLeft:`4px solid ${color}`}}>
    <div style={{fontSize:10,color:T.tx2,textTransform:"uppercase",letterSpacing:1.5,marginBottom:5,fontFamily:"'Fira Code',monospace"}}>{label}</div>
    <div style={{fontSize:24,fontWeight:800,color:T.tx,fontFamily:"'Sora',sans-serif",lineHeight:1.1}}>{value}</div>
    {sub&&<div style={{fontSize:10,color,marginTop:4,fontWeight:600}}>{sub}</div>}
  </div>
);

const Sec = ({num,title,desc}) => (
  <div style={{marginBottom:16,marginTop:36}}>
    <div style={{display:"flex",alignItems:"center",gap:10}}>
      <span style={{background:`linear-gradient(135deg,${T.p},${T.acc})`,color:"#fff",width:28,height:28,borderRadius:7,display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,fontFamily:"'Fira Code',monospace"}}>{num}</span>
      <h2 style={{margin:0,fontSize:17,fontWeight:700,color:T.tx,fontFamily:"'Sora',sans-serif"}}>{title}</h2>
    </div>
    {desc&&<p style={{margin:"3px 0 0 38px",fontSize:11,color:T.tx2}}>{desc}</p>}
  </div>
);

const Card = ({children,span=1}) => (
  <div style={{background:T.card,border:`1px solid ${T.brd}22`,borderRadius:12,padding:20,gridColumn:`span ${span}`}}>{children}</div>
);

const CT = ({children}) => (
  <div style={{fontSize:11,fontWeight:600,color:T.tx2,marginBottom:12,textTransform:"uppercase",letterSpacing:1.2,fontFamily:"'Fira Code',monospace"}}>{children}</div>
);

const Tbl = ({headers,rows}) => (
  <div style={{overflowX:"auto"}}>
    <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
      <thead><tr>{headers.map((h,i)=><th key={i} style={{padding:"6px 8px",textAlign:i===0?"left":"right",color:T.tx2,borderBottom:`1px solid ${T.brd}44`,fontWeight:600,fontFamily:"'Fira Code',monospace",fontSize:10}}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((row,ri)=>(
        <tr key={ri} style={{background:ri%2===0?"transparent":`${T.card2}33`}}>
          {row.map((cell,ci)=>(
            <td key={ci} style={{padding:"6px 8px",textAlign:ci===0?"left":"right",color:ci===0?T.tx:T.tx2,borderBottom:`1px solid ${T.brd}22`,fontFamily:ci>0?"'Fira Code',monospace":"inherit",fontSize:11}}>{cell}</td>
          ))}
        </tr>
      ))}</tbody>
    </table>
  </div>
);

const Bdg = ({text,type="info"}) => {
  const cs = {info:T.acc,success:T.won,warning:T.cold,danger:T.lost};
  return <div style={{display:"inline-flex",alignItems:"center",gap:4,padding:"4px 9px",background:`${cs[type]}12`,border:`1px solid ${cs[type]}33`,borderRadius:5,fontSize:10,color:cs[type],fontWeight:500,marginTop:5,marginRight:5}}>
    <span style={{width:4,height:4,borderRadius:"50%",background:cs[type]}}/>{text}
  </div>;
};

const TT = ({active,payload,label}) => {
  if(!active||!payload?.length) return null;
  return <div style={{background:T.bg,border:`1px solid ${T.brd}`,borderRadius:7,padding:"7px 11px",fontSize:10}}>
    <div style={{color:T.tx,fontWeight:600,marginBottom:2}}>{label}</div>
    {payload.map((p,i)=><div key={i} style={{color:p.color,display:"flex",gap:6,justifyContent:"space-between"}}>
      <span>{p.name}:</span><span style={{fontWeight:600,fontFamily:"'Fira Code',monospace"}}>{typeof p.value==="number"&&p.value>500?fmt(p.value):p.value}</span>
    </div>)}
  </div>;
};

/* ══════ TABS & FILTERS ══════ */
const TABS = ["Overview","Lead Funnel","Sign Types","Revenue & Pricing","Geography","Timing & Sales","UTM & Sources","Insights"];
const PROJECTS = ["All Projects","QuickSignage.com"];

const PRESETS = [
  {label:"All Time", start:"2024-08-01", end:"2026-03-31"},
  {label:"Q3'24", start:"2024-07-01", end:"2024-09-30"},
  {label:"Q4'24", start:"2024-10-01", end:"2024-12-31"},
  {label:"Q1'25", start:"2025-01-01", end:"2025-03-31"},
  {label:"Q2'25", start:"2025-04-01", end:"2025-06-30"},
  {label:"Q3'25", start:"2025-07-01", end:"2025-09-30"},
  {label:"Q4'25", start:"2025-10-01", end:"2025-12-31"},
  {label:"Q1'26", start:"2026-01-01", end:"2026-03-31"},
  {label:"Last 6M", start:"2025-10-01", end:"2026-03-31"},
  {label:"Last 3M", start:"2026-01-01", end:"2026-03-31"},
];

const hrs = ["12am","1am","2am","3am","4am","5am","6am","7am","8am","9am","10am","11am","12pm","1pm","2pm","3pm","4pm","5pm","6pm","7pm","8pm","9pm","10pm","11pm"];

export default function Dashboard() {
  const [tab,setTab] = useState(0);
  const [project,setProject] = useState("All Projects");
  const [startDate,setStartDate] = useState("2024-08-01");
  const [endDate,setEndDate] = useState("2026-03-31");
  const [activePreset,setActivePreset] = useState("All Time");

  const handlePreset = useCallback((s,e)=>{
    setStartDate(s); setEndDate(e);
    const f = PRESETS.find(p=>p.start===s&&p.end===e);
    setActivePreset(f ? f.label : "Custom");
  },[]);

  const handleReset = ()=>{ setStartDate("2024-08-01"); setEndDate("2026-03-31"); setActivePreset("All Time"); };
  const isFiltered = startDate!=="2024-08-01"||endDate!=="2026-03-31";

  const hourlyData = useMemo(()=>hrs.map((h,i)=>({h, Won:DATA.leadEntryWon[i], Lost:DATA.leadEntryLost[i], Cold:DATA.leadEntryCold[i], All:DATA.leadEntryAll[i]})),[]);

  const inpStyle = {background:T.card2,color:T.tx,border:`1px solid ${T.brd}66`,borderRadius:7,padding:"7px 12px",fontSize:11,fontFamily:"'Fira Code',monospace",cursor:"pointer",outline:"none",width:145};

  return (
    <div style={{background:T.bg,minHeight:"100vh",color:T.tx,fontFamily:"'Inter',-apple-system,sans-serif"}}>
      <link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Fira+Code:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />

      {/* ═══ HEADER + FILTERS ═══ */}
      <div style={{background:`linear-gradient(140deg,${T.bg} 0%,#0a0f1f 40%,#110c20 70%,${T.bg} 100%)`,borderBottom:`1px solid ${T.brd}33`,padding:"20px 24px 14px"}}>
        <div style={{maxWidth:1260,margin:"0 auto"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:14}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:38,height:38,borderRadius:9,background:`linear-gradient(135deg,${T.p},${T.acc})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:"#fff"}}>QS</div>
              <div>
                <h1 style={{margin:0,fontSize:18,fontWeight:800,fontFamily:"'Sora',sans-serif",color:T.tx}}>Quick Signage — Analytics Dashboard</h1>
                <p style={{margin:0,fontSize:10,color:T.tx2}}>4,395 leads · Aug 2024 — Mar 2026 · 27 Metrics · Preprocessed</p>
              </div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:2}}>
              <label style={{fontSize:8,color:T.tx2,textTransform:"uppercase",letterSpacing:1.2,fontFamily:"'Fira Code',monospace"}}>Project</label>
              <select value={project} onChange={e=>setProject(e.target.value)} style={{...inpStyle,width:170,fontFamily:"'Sora',sans-serif"}}>
                {PROJECTS.map(p=><option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          {/* Date Range */}
          <div style={{marginTop:10,display:"flex",gap:8,alignItems:"flex-end",flexWrap:"wrap"}}>
            <div style={{display:"flex",flexDirection:"column",gap:2}}>
              <label style={{fontSize:8,color:T.tx2,textTransform:"uppercase",letterSpacing:1.2,fontFamily:"'Fira Code',monospace"}}>From Date</label>
              <input type="date" value={startDate} onChange={e=>{setStartDate(e.target.value);setActivePreset("Custom");}} style={inpStyle} min="2024-08-01" max="2026-03-31" />
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:2}}>
              <label style={{fontSize:8,color:T.tx2,textTransform:"uppercase",letterSpacing:1.2,fontFamily:"'Fira Code',monospace"}}>To Date</label>
              <input type="date" value={endDate} onChange={e=>{setEndDate(e.target.value);setActivePreset("Custom");}} style={inpStyle} min="2024-08-01" max="2026-03-31" />
            </div>
            <button onClick={handleReset} style={{background:`${T.p}22`,color:T.p,border:`1px solid ${T.p}44`,borderRadius:7,padding:"7px 14px",fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"'Fira Code',monospace"}}>Reset</button>
          </div>
          {/* Presets */}
          <div style={{display:"flex",gap:4,flexWrap:"wrap",marginTop:6}}>
            {PRESETS.map(p=>(
              <button key={p.label} onClick={()=>handlePreset(p.start,p.end)} style={{
                background:activePreset===p.label?`${T.acc}33`:`${T.card2}88`,
                color:activePreset===p.label?T.acc:T.tx2,
                border:`1px solid ${activePreset===p.label?T.acc+'66':T.brd+'44'}`,
                borderRadius:5,padding:"4px 10px",fontSize:9,fontWeight:600,
                cursor:"pointer",fontFamily:"'Fira Code',monospace",transition:"all 0.15s",
              }}>{p.label}</button>
            ))}
          </div>
          {isFiltered&&<div style={{marginTop:6,fontSize:10,color:T.cold,fontFamily:"'Fira Code',monospace",background:`${T.cold}12`,padding:"4px 10px",borderRadius:5,display:"inline-block"}}>Filter active: {startDate} → {endDate}</div>}
        </div>
      </div>

      {/* ═══ NAV ═══ */}
      <div style={{background:T.card,borderBottom:`1px solid ${T.brd}33`,padding:"0 24px",overflowX:"auto",whiteSpace:"nowrap"}}>
        <div style={{maxWidth:1260,margin:"0 auto",display:"flex",gap:0}}>
          {TABS.map((t,i)=>(
            <button key={i} onClick={()=>setTab(i)} style={{
              background:"none",border:"none",color:tab===i?T.acc:T.tx2,
              padding:"12px 14px",fontSize:11,fontWeight:600,cursor:"pointer",
              borderBottom:tab===i?`2px solid ${T.acc}`:"2px solid transparent",
              transition:"all 0.2s",fontFamily:"'Sora',sans-serif",
            }}>{t}</button>
          ))}
        </div>
      </div>

      {/* ═══ CONTENT ═══ */}
      <div style={{maxWidth:1260,margin:"0 auto",padding:"18px 24px 50px"}}>

        {/* ── 0: OVERVIEW ── */}
        {tab===0&&(<>
          <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:20}}>
            <KPI label="Total Revenue" value={fmt(653744)} sub="397 deals closed" color={T.won} />
            <KPI label="Total Leads" value={fN(4395)} sub="9.0% conversion" color={T.p} />
            <KPI label="Avg Deal Size" value={fmt(1668)} sub="Median: $1,276" color={T.acc} />
            <KPI label="Avg Days to Close" value="26.1" sub="Median: 10 days" color={T.p2} />
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <Card>
              <CT>Lead Status Pipeline</CT>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={[{name:"Won",value:397},{name:"Lost",value:3866},{name:"Cold Lead",value:132}]} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis type="number" tick={{fill:T.tx2,fontSize:9}}/>
                  <YAxis type="category" dataKey="name" tick={{fill:T.tx,fontSize:10}} width={70}/><Tooltip content={<TT/>}/>
                  <Bar dataKey="value" radius={[0,5,5,0]}>{[T.won,T.lost,T.cold].map((c,i)=><Cell key={i} fill={c}/>)}</Bar>
                </BarChart>
              </ResponsiveContainer>
              <Bdg text="Lost leads: 88% of pipeline" type="warning"/>
            </Card>
            <Card>
              <CT>Won vs Lost vs Cold — Key Stats</CT>
              <Tbl headers={["Metric","Won","Lost","Cold Lead"]} rows={[
                ["Count","397","3,866","132"],["Avg Quote","$1,668","$2,695","$2,436"],
                ["Median Quote","$1,276","$1,797","$1,615"],["Avg Revisions","2.64","0.58","0.06"],
                ["Calls/Lead","2.74","1.37","0.30"],["Emails/Lead","10.38","0.92","0.10"],
                ["Conversion","9.0%","—","—"],["Revenue","$653.7K","—","—"],
              ]}/>
              <Bdg text="Won: 5x more revisions, 10x more emails" type="success"/>
              <Bdg text="Lost quotes 62% higher" type="danger"/>
            </Card>
          </div>
          <Sec num="19" title="Customer Journey Funnel" desc="Journey stage by outcome"/>
          <Card>
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={DATA.journey}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="j" tick={{fill:T.tx2,fontSize:9}}/>
                <YAxis tick={{fill:T.tx2,fontSize:9}}/><Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:9}}/>
                <Bar dataKey="Won" fill={T.won} radius={[3,3,0,0]}/><Bar dataKey="Lost" fill={T.lost} radius={[3,3,0,0]}/><Bar dataKey="Cold" fill={T.cold} radius={[3,3,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
            <Bdg text="'Purchased': 96% win rate (215/224)" type="success"/>
            <Bdg text="'Added to cart': 22.4% — nurture these" type="info"/>
          </Card>
        </>)}

        {/* ── 1: LEAD FUNNEL ── */}
        {tab===1&&(<>
          <Sec num="1" title="Won, Lost & Cold Leads" desc="Status distribution"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <Card>
              <CT>Status Distribution</CT>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart><Pie data={[{name:"Won",value:397},{name:"Lost",value:3866},{name:"Cold Lead",value:132}]} cx="50%" cy="50%" outerRadius={90} innerRadius={48} dataKey="value" paddingAngle={2}>
                  {[T.won,T.lost,T.cold].map((c,i)=><Cell key={i} fill={c}/>)}
                </Pie><Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:10,color:T.tx2}}/></PieChart>
              </ResponsiveContainer>
            </Card>
            <Card>
              <CT>Revision Count → Conversion Rate</CT>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={DATA.revConv}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="rev" tick={{fill:T.tx2,fontSize:9}}/>
                  <YAxis tick={{fill:T.tx2,fontSize:9}}/><Tooltip content={<TT/>}/>
                  <Bar dataKey="rate" name="Conversion %" fill={T.won} radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
              <Bdg text="9 revisions → 85.7% conversion" type="success"/><Bdg text="1 revision = 9.7%" type="warning"/>
            </Card>
          </div>
          <Sec num="13" title="Revision Behavior Impact" desc="Engagement level by outcome"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <Card>
              <CT>Revision Engagement</CT>
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={DATA.revBehavior}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="m" tick={{fill:T.tx2,fontSize:8}}/>
                  <YAxis tick={{fill:T.tx2,fontSize:9}}/><Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:9}}/>
                  <Bar dataKey="Won" fill={T.won} radius={[3,3,0,0]}/><Bar dataKey="Lost" fill={T.lost} radius={[3,3,0,0]}/><Bar dataKey="Cold" fill={T.cold} radius={[3,3,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card>
              <CT>Revision Stats Table</CT>
              <Tbl headers={["Metric","Won","Lost","Cold Lead"]} rows={[
                ["Avg Revisions","2.64","0.58","0.06"],["Zero Revisions","104 (26%)","2,738 (70%)","125 (95%)"],
                ["1+ Revisions","293 (73%)","1,128 (29%)","7 (5%)"],["3+ Revisions","153 (39%)","254 (7%)","0"],
                ["5+ Revisions","76 (19%)","98 (3%)","0"],
              ]}/>
            </Card>
          </div>
          <Sec num="16" title="Business vs Personal Email" desc="Email type by status"/>
          <Card>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={DATA.emailType}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="cat" tick={{fill:T.tx2,fontSize:10}}/>
                <YAxis tick={{fill:T.tx2,fontSize:9}}/><Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:10}}/>
                <Bar dataKey="Business" fill={T.p} radius={[3,3,0,0]}/><Bar dataKey="Personal" fill={T.acc} radius={[3,3,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
            <Bdg text="Won: 52% Business | Lost: 32% | Cold: 26%" type="success"/>
          </Card>
        </>)}

        {/* ── 2: SIGN TYPES ── */}
        {tab===2&&(<>
          <Sec num="6" title="Most Requested Sign Types" desc="All leads"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <Card>
              <CT>Total Requests</CT>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={DATA.signRequests} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis type="number" tick={{fill:T.tx2,fontSize:9}}/>
                  <YAxis type="category" dataKey="t" tick={{fill:T.tx,fontSize:9}} width={150}/><Tooltip content={<TT/>}/>
                  <Bar dataKey="c" name="Requests" fill={T.p} radius={[0,4,4,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card>
              <CT>Won vs Lost by Sign Type (Metric 7)</CT>
              <Tbl headers={["Sign Type","Won","Lost","Win Rate"]} rows={
                DATA.signByStatus.Won.map(([t,w])=>{
                  const l=DATA.signByStatus.Lost.find(([lt])=>lt===t); const lv=l?l[1]:0;
                  return [t,String(w),String(lv),pct(w,w+lv)];
                })
              }/>
              <Bdg text="3D Sign: 12 wins (highest)" type="success"/>
              <Bdg text="Cold leads: NO sign selections" type="warning"/>
            </Card>
          </div>
          <Sec num="8" title="Sign Type Revenue (Won)" desc="Revenue per type"/>
          <Card>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={DATA.signSales}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="t" tick={{fill:T.tx2,fontSize:8}} angle={-10}/>
                <YAxis tick={{fill:T.tx2,fontSize:9}} tickFormatter={v=>`$${(v/1e3).toFixed(0)}K`}/>
                <Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:9}}/>
                <Bar dataKey="rev" name="Revenue" fill={T.won} radius={[4,4,0,0]}/>
                <Bar dataKey="avg" name="Avg Price" fill={T.acc} radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Sec num="9" title="Sign Type Sales by Location" desc="Top combos"/>
          <Card>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={DATA.signSalesByLoc} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis type="number" tick={{fill:T.tx2,fontSize:9}} tickFormatter={v=>`$${(v/1e3).toFixed(1)}K`}/>
                <YAxis type="category" dataKey="combo" tick={{fill:T.tx,fontSize:8}} width={175}/><Tooltip content={<TT/>}/>
                <Bar dataKey="rev" name="Revenue" fill={T.p2} radius={[0,4,4,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </>)}

        {/* ── 3: REVENUE & PRICING ── */}
        {tab===3&&(<>
          <Sec num="15" title="Monthly Revenue Trend" desc="19 months"/>
          <Card>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={DATA.monthlySales}>
                <defs><linearGradient id="rG" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={T.won} stopOpacity={0.3}/><stop offset="95%" stopColor={T.won} stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="m" tick={{fill:T.tx2,fontSize:8}} angle={-30} textAnchor="end" height={45}/>
                <YAxis tick={{fill:T.tx2,fontSize:9}} tickFormatter={v=>`$${(v/1e3).toFixed(0)}K`}/><Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:9}}/>
                <Area type="monotone" dataKey="rev" name="Revenue" stroke={T.won} fill="url(#rG)" strokeWidth={2.5}/>
                <Line type="monotone" dataKey="c" name="Deals" stroke={T.acc} strokeWidth={2} dot={false}/>
              </AreaChart>
            </ResponsiveContainer>
            <Bdg text="Peak: Jul'25 — $78.9K" type="success"/><Bdg text="Low: Nov'25 — $9.7K" type="warning"/>
          </Card>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <Card>
              <CT>Daily Sales</CT>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={DATA.dailySales}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="d" tick={{fill:T.tx2,fontSize:10}}/>
                  <YAxis tick={{fill:T.tx2,fontSize:9}} tickFormatter={v=>`$${(v/1e3).toFixed(0)}K`}/><Tooltip content={<TT/>}/>
                  <Bar dataKey="rev" name="Revenue" fill={T.p} radius={[4,4,0,0]}>
                    {DATA.dailySales.map((d,i)=><Cell key={i} fill={d.d==="Thu"?T.won:i>=5?T.cold:T.p}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <Bdg text="Thu: $119.7K peak" type="success"/><Bdg text="Weekend -58%" type="warning"/>
            </Card>
            <Card>
              <CT>Top Selling Hours (PKT)</CT>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={DATA.hourlySales}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="h" tick={{fill:T.tx2,fontSize:9}}/>
                  <YAxis tick={{fill:T.tx2,fontSize:9}} tickFormatter={v=>`$${(v/1e3).toFixed(0)}K`}/><Tooltip content={<TT/>}/>
                  <Bar dataKey="rev" name="Revenue" fill={T.acc} radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
              <Bdg text="8PM PKT = $71.6K" type="success"/>
            </Card>
          </div>
          <Sec num="11" title="Price Range of Signs Sold" desc="Won deals"/>
          <Card>
            <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:12}}>
              <KPI label="Min" value={fmt(135)} color={T.acc}/><KPI label="Q25" value={fmt(854)} color={T.p}/>
              <KPI label="Median" value={fmt(1276)} color={T.won}/><KPI label="Q75" value={fmt(1942)} color={T.p2}/>
              <KPI label="Max" value={fmt(13580)} color={T.lost}/>
            </div>
          </Card>
          <Sec num="12" title="Price Impact on Lost & Cold" desc="Quote value vs outcome"/>
          <Card>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={DATA.priceDist}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="r" tick={{fill:T.tx2,fontSize:9}}/>
                <YAxis tick={{fill:T.tx2,fontSize:9}}/><Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:9}}/>
                <Bar dataKey="Won" fill={T.won} radius={[3,3,0,0]}/><Bar dataKey="Lost" fill={T.lost} radius={[3,3,0,0]}/><Bar dataKey="Cold" fill={T.cold} radius={[3,3,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
            <Bdg text="$1K-2K: 162 wins (41%)" type="success"/><Bdg text="$3K+: Lost outnumber Won 25:1" type="danger"/>
          </Card>
          <Sec num="23" title="User Preferred Price" desc="All leads"/>
          <Card>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={DATA.prefPrice}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="r" tick={{fill:T.tx2,fontSize:9}}/>
                <YAxis tick={{fill:T.tx2,fontSize:9}}/><Tooltip content={<TT/>}/>
                <Bar dataKey="c" name="Leads" fill={T.blue} radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
            <Bdg text="$1K-2K most popular (1,415 = 34%)" type="info"/>
          </Card>
        </>)}

        {/* ── 4: GEOGRAPHY ── */}
        {tab===4&&(<>
          <Sec num="4" title="Sales by Country (Won)" desc="Revenue breakdown"/>
          <Card>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={DATA.countrySales} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis type="number" tick={{fill:T.tx2,fontSize:9}} tickFormatter={v=>`$${(v/1e3).toFixed(0)}K`}/>
                <YAxis type="category" dataKey="c" tick={{fill:T.tx,fontSize:10}} width={110}/><Tooltip content={<TT/>}/>
                <Bar dataKey="rev" name="Revenue" fill={T.won} radius={[0,4,4,0]}/>
              </BarChart>
            </ResponsiveContainer>
            <Bdg text="US: 89% revenue ($583K)" type="success"/>
          </Card>
          <Sec num="24" title="Sales by State/Region" desc="Top regions"/>
          <Card>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={DATA.stateSales} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis type="number" tick={{fill:T.tx2,fontSize:9}} tickFormatter={v=>`$${(v/1e3).toFixed(0)}K`}/>
                <YAxis type="category" dataKey="s" tick={{fill:T.tx,fontSize:9}} width={180}/><Tooltip content={<TT/>}/>
                <Bar dataKey="rev" name="Revenue" fill={T.p2} radius={[0,4,4,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Sec num="3" title="Location by Country" desc="Status distribution"/>
          <Card>
            <Tbl headers={["Country","Won","Lost","Cold","Total","Win Rate"]} rows={
              ["United States","Pakistan","Canada","France"].map(c=>{
                const w=DATA.locationByCountry.Won.find(([x])=>x===c)?.[1]||0;
                const l=DATA.locationByCountry.Lost.find(([x])=>x===c)?.[1]||0;
                const cl=DATA.locationByCountry["Cold Lead"].find(([x])=>x===c)?.[1]||0;
                const t=w+l+cl; return [c,String(w),String(l),String(cl),String(t),pct(w,t)];
              })
            }/>
            <Bdg text="US: 9.4% win rate" type="info"/><Bdg text="Pakistan: 4.8%" type="warning"/>
          </Card>
        </>)}

        {/* ── 5: TIMING ── */}
        {tab===5&&(<>
          <Sec num="5" title="Lead Entry Time — Won (PKT)" desc="Hourly"/>
          <Card>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={hourlyData}>
                <defs><linearGradient id="tG" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={T.won} stopOpacity={0.4}/><stop offset="95%" stopColor={T.won} stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="h" tick={{fill:T.tx2,fontSize:8}}/><YAxis tick={{fill:T.tx2,fontSize:9}}/><Tooltip content={<TT/>}/>
                <Area type="monotone" dataKey="Won" name="Won" stroke={T.won} fill="url(#tG)" strokeWidth={2}/>
              </AreaChart>
            </ResponsiveContainer>
            <Bdg text="Peak: 8PM–12AM PKT" type="success"/>
          </Card>
          <Sec num="10" title="All Leads Entry Time" desc="Full pipeline"/>
          <Card>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={hourlyData}>
                <defs><linearGradient id="aG" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={T.p} stopOpacity={0.35}/><stop offset="95%" stopColor={T.p} stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="h" tick={{fill:T.tx2,fontSize:8}}/><YAxis tick={{fill:T.tx2,fontSize:9}}/><Tooltip content={<TT/>}/>
                <Area type="monotone" dataKey="All" name="All Leads" stroke={T.p} fill="url(#aG)" strokeWidth={2}/>
              </AreaChart>
            </ResponsiveContainer>
          </Card>
          <Sec num="19" title="Time to Conversion" desc="Days to Won"/>
          <Card>
            <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
              <KPI label="Avg Days" value="26.1" color={T.p}/><KPI label="Median" value="10" sub="50% close in 10d" color={T.won}/>
              <KPI label="Min" value="0" sub="Same-day" color={T.acc}/><KPI label="Max" value="386" sub="Over a year" color={T.cold}/>
            </div>
          </Card>
          <Sec num="27" title="Time Series — Monthly" desc="Revenue + deals"/>
          <Card>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={DATA.monthlySales}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="m" tick={{fill:T.tx2,fontSize:8}} angle={-30} textAnchor="end" height={45}/>
                <YAxis yAxisId="left" tick={{fill:T.tx2,fontSize:9}} tickFormatter={v=>`$${(v/1e3).toFixed(0)}K`}/>
                <YAxis yAxisId="right" orientation="right" tick={{fill:T.tx2,fontSize:9}}/><Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:9}}/>
                <Line yAxisId="left" type="monotone" dataKey="rev" name="Revenue" stroke={T.won} strokeWidth={2.5} dot={{r:3}}/>
                <Line yAxisId="right" type="monotone" dataKey="c" name="Deal Count" stroke={T.acc} strokeWidth={2} dot={{r:3}}/>
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </>)}

        {/* ── 6: UTM & SOURCES ── */}
        {tab===6&&(<>
          <Sec num="20" title="UTM Keywords" desc="Google Ads performance"/>
          <Card>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={DATA.utmKw} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis type="number" tick={{fill:T.tx2,fontSize:9}}/>
                <YAxis type="category" dataKey="kw" tick={{fill:T.tx,fontSize:9}} width={175}/><Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:9}}/>
                <Bar dataKey="Won" fill={T.won} radius={[0,3,3,0]}/><Bar dataKey="Lost" fill={T.lost} radius={[0,3,3,0]}/>
              </BarChart>
            </ResponsiveContainer>
            <Bdg text="'custom logo sign': 21.4% conv (best)" type="success"/>
            <Bdg text="'company signs': 8.9% conv despite top volume" type="warning"/>
            <Bdg text="'custom lightbox sign': 0 wins — cut spend" type="danger"/>
          </Card>
          <Sec num="21" title="Google Paid vs Organic" desc="Traffic source"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <Card>
              <CT>Traffic by Outcome</CT>
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={DATA.traffic.filter(d=>d.src!=="Not Available")}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="src" tick={{fill:T.tx2,fontSize:8}}/>
                  <YAxis tick={{fill:T.tx2,fontSize:9}}/><Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:9}}/>
                  <Bar dataKey="Won" fill={T.won} radius={[3,3,0,0]}/><Bar dataKey="Lost" fill={T.lost} radius={[3,3,0,0]}/><Bar dataKey="Cold" fill={T.cold} radius={[3,3,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card>
              <CT>Source Metrics</CT>
              <Tbl headers={["Source","Won","Lost","Cold","Win%"]} rows={
                DATA.traffic.map(d=>{const t=d.Won+d.Lost+d.Cold; return [d.src,String(d.Won),String(d.Lost),String(d.Cold),pct(d.Won,t)];})
              }/>
              <Bdg text="PPC: 10.8% win rate (best)" type="success"/>
              <Bdg text="Organic: 7.5% — volume leader" type="info"/>
            </Card>
          </div>
          <Sec num="14" title="Lead Source by Outcome" desc="All sources"/>
          <Card>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={DATA.leadSource}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.brd+"33"}/><XAxis dataKey="src" tick={{fill:T.tx2,fontSize:10}}/>
                <YAxis tick={{fill:T.tx2,fontSize:9}}/><Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:9}}/>
                <Bar dataKey="Won" fill={T.won} radius={[3,3,0,0]}/><Bar dataKey="Lost" fill={T.lost} radius={[3,3,0,0]}/><Bar dataKey="Cold" fill={T.cold} radius={[3,3,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
            <Bdg text="Google: 69% of all leads" type="info"/>
          </Card>
          <Sec num="26" title="Lead Source Pie" desc="Distribution"/>
          <Card>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart><Pie data={[{name:"Google",value:3033},{name:"Not a Lead",value:1315},{name:"Not Available",value:41},{name:"Facebook",value:6}]} cx="50%" cy="50%" outerRadius={75} innerRadius={38} dataKey="value" paddingAngle={3}>
                {[T.p,T.card2,T.org,"#3b5998"].map((c,i)=><Cell key={i} fill={c}/>)}
              </Pie><Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:10,color:T.tx2}}/></PieChart>
            </ResponsiveContainer>
          </Card>
        </>)}

        {/* ── 7: INSIGHTS ── */}
        {tab===7&&(<>
          <Sec num="★" title="Key Insights & Recommendations" desc="Data-driven from 27 metrics"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <Card><CT>🎯 Conversion Drivers</CT>
              <div style={{fontSize:11,lineHeight:1.85,color:T.tx2}}>
                <p style={{color:T.tx,fontWeight:600}}>Revisions = #1 predictor</p>
                <p>• 1 rev → 9.7% | 3 rev → 34.2% | 9 rev → 85.7%</p>
                <p>• Won avg: 2.64 revisions vs Lost: 0.58</p>
                <p>• 95% of Cold leads = zero revisions</p>
                <p style={{color:T.won,fontWeight:500,marginTop:5}}>→ Push for 3+ revisions to 3x conversion</p>
              </div>
            </Card>
            <Card><CT>💰 Pricing Sweet Spot</CT>
              <div style={{fontSize:11,lineHeight:1.85,color:T.tx2}}>
                <p style={{color:T.tx,fontWeight:600}}>$1K–$2K = golden range</p>
                <p>• 162 wins (41%) in $1K-2K range</p>
                <p>• Above $3K: Lost:Won = 25:1</p>
                <p>• Won avg $1,668 vs Lost avg $2,695</p>
                <p style={{color:T.cold,fontWeight:500,marginTop:5}}>→ Payment plans for quotes above $3K</p>
              </div>
            </Card>
            <Card><CT>📊 Channel Performance</CT>
              <div style={{fontSize:11,lineHeight:1.85,color:T.tx2}}>
                <p style={{color:T.tx,fontWeight:600}}>PPC outperforms Organic</p>
                <p>• PPC: 10.8% (99/919) | Organic: 7.5% (158/2114)</p>
                <p>• 'custom logo sign': 21.4% conv rate</p>
                <p>• 'custom lightbox sign': 0 wins — wasted spend</p>
                <p style={{color:T.won,fontWeight:500,marginTop:5}}>→ Scale 'custom logo sign', cut underperformers</p>
              </div>
            </Card>
            <Card><CT>📧 Email & Engagement</CT>
              <div style={{fontSize:11,lineHeight:1.85,color:T.tx2}}>
                <p style={{color:T.tx,fontWeight:600}}>Engagement = conversion</p>
                <p>• Won: 10.38 emails/lead vs Lost: 0.92</p>
                <p>• Won: 2.74 calls/lead vs Lost: 1.37</p>
                <p>• Business emails: 52% of Won vs 32% Lost</p>
                <p style={{color:T.won,fontWeight:500,marginTop:5}}>→ Target 10+ emails. Prioritize business emails</p>
              </div>
            </Card>
            <Card><CT>🕐 Timing Patterns</CT>
              <div style={{fontSize:11,lineHeight:1.85,color:T.tx2}}>
                <p style={{color:T.tx,fontWeight:600}}>Peak: 8PM–12AM PKT | Weekdays</p>
                <p>• Best day: Thursday ($119.7K)</p>
                <p>• Weekend drops 58%</p>
                <p>• Median close: 10 days</p>
                <p style={{color:T.acc,fontWeight:500,marginTop:5}}>→ Outreach Thu evening. Follow up within 10 days</p>
              </div>
            </Card>
            <Card><CT>🗺️ Geographic</CT>
              <div style={{fontSize:11,lineHeight:1.85,color:T.tx2}}>
                <p style={{color:T.tx,fontWeight:600}}>US = 89% of revenue</p>
                <p>• California leads US states (8 deals)</p>
                <p>• Pakistan: 4.8% win rate — investigate</p>
                <p>• 'Purchased' journey: 96% win rate</p>
                <p style={{color:T.won,fontWeight:500,marginTop:5}}>→ Double down US. Optimize Pakistan funnel</p>
              </div>
            </Card>
          </div>
          <div style={{marginTop:24,padding:20,background:`linear-gradient(135deg,${T.p}10,${T.acc}10)`,borderRadius:12,border:`1px solid ${T.p}33`}}>
            <h3 style={{margin:"0 0 8px",fontFamily:"'Sora',sans-serif",color:T.tx,fontSize:15}}>Top 7 Actions</h3>
            <ol style={{margin:0,paddingLeft:18,fontSize:12,lineHeight:2,color:T.tx}}>
              <li><strong style={{color:T.won}}>Push for 3+ revisions</strong> — 10% → 34% conversion</li>
              <li><strong style={{color:T.won}}>Price under $2K</strong> — or payment plans above $3K</li>
              <li><strong style={{color:T.won}}>Scale PPC</strong> on 'custom logo sign' (21.4% conv)</li>
              <li><strong style={{color:T.won}}>Cut wasted PPC</strong> — 'custom lightbox sign' 0 wins</li>
              <li><strong style={{color:T.won}}>Business email leads first</strong> — 52% of Won vs 32% Lost</li>
              <li><strong style={{color:T.won}}>10+ email touchpoints</strong> — Won avg 10.38 vs Lost 0.92</li>
              <li><strong style={{color:T.won}}>Follow up within 10 days</strong> — 50% of wins close by then</li>
            </ol>
          </div>
        </>)}

      </div>
    </div>
  );
}
