import { requireUser } from "@/lib/auth";
import LogoutButton from "@/components/logout-button";
import { Activity, BookOpen, BriefcaseBusiness, Building2, CalendarDays, ChartNoAxesCombined, ClipboardCheck, GraduationCap, Library, Microscope, ShieldCheck, Users, Wallet, FileCheck2, HeartHandshake, Settings, ArrowUpRight, Bell, Search, Layers3 } from "lucide-react";

const modules = [
  {name:"Admissions",desc:"Enquiries, applications and enrolment",icon:Users,href:"#admissions"},
  {name:"Student Information",desc:"Profiles, records and lifecycle",icon:GraduationCap,href:"#students"},
  {name:"Academics",desc:"Programmes, courses and timetable",icon:BookOpen,href:"#academics"},
  {name:"LMS & Learning",desc:"Courses, content and assignments",icon:Layers3,href:"#lms"},
  {name:"Examinations",desc:"Schedules, marks and results",icon:ClipboardCheck,href:"#exams"},
  {name:"Faculty & HR",desc:"People, workload and development",icon:Users,href:"#hr"},
  {name:"Research & IPR",desc:"Projects, scholars and innovation",icon:Microscope,href:"#research"},
  {name:"IQAC & Accreditation",desc:"NAAC, NBA, evidence and ATR",icon:FileCheck2,href:"#quality"},
  {name:"Student Development",desc:"Skills, activities and mentoring",icon:HeartHandshake,href:"#development"},
  {name:"Placements",desc:"Companies, internships and hiring",icon:BriefcaseBusiness,href:"#placements"},
  {name:"Finance",desc:"Fees, budgets and transactions",icon:Wallet,href:"#finance"},
  {name:"Library",desc:"Catalogues and circulation",icon:Library,href:"#library"},
  {name:"Campus Operations",desc:"Assets, facilities and maintenance",icon:Building2,href:"#campus"},
  {name:"Alumni",desc:"Engagement and graduate outcomes",icon:Users,href:"#alumni"},
  {name:"Analytics & Reports",desc:"Institutional insights and MIS",icon:ChartNoAxesCombined,href:"#analytics"},
  {name:"Privacy & Security",desc:"Access, audit and governance",icon:ShieldCheck,href:"#security"}
];

export default async function Home() {
  const user = await requireUser();
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">OCEANSKY</div><small>CAMPUS · INSTITUTIONAL OS</small></div>
      <div><div className="nav-label">Workspace</div><nav className="nav-list">
        <a className="nav-item active" href="#"><Activity size={16}/> Overview</a>
        <a className="nav-item" href="#modules"><Layers3 size={16}/> All modules</a>
        <a className="nav-item" href="#activity"><CalendarDays size={16}/> Activity centre</a>
        <a className="nav-item" href="#reports"><ChartNoAxesCombined size={16}/> Reports</a>
      </nav></div>
      <div><div className="nav-label">Administration</div><nav className="nav-list">
        <a className="nav-item" href="/institution"><Building2 size={16}/> Institution setup</a>
        <a className="nav-item" href="/admin/access"><Users size={16}/> Users & roles</a>
        <a className="nav-item" href="#security"><ShieldCheck size={16}/> Security & privacy</a>
        <a className="nav-item" href="#settings"><Settings size={16}/> Settings</a>
      </nav></div>
      <div className="sidebar-foot">Single-institution deployment<br/>OceanSky Labs LLP · v0.1 foundation</div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="crumb">Institution workspace / <strong>Overview</strong></div><div className="user-chip"><Search size={16}/><Bell size={16}/><div className="avatar">{user.displayName.slice(0,1).toUpperCase()}</div><span>{user.displayName}</span><LogoutButton /></div></header>
      <div className="content">
        <section className="welcome"><div><div className="eyebrow">Institutional command centre</div><h1 className="page-title">Welcome, {user.displayName}</h1><div className="sub">A connected view of your institution's operations and priorities.</div></div><div className="date-pill">Academic year · Configure in settings</div></section>
        <section className="stats">
          {[["Student records","Not configured","Connect SIS to populate"],["Faculty members","Not configured","Set up HR and faculty"],["Active programmes","Not configured","Configure academic structure"],["Quality evidence","Not configured","Start IQAC evidence mapping"]].map(([label,value,note])=><div className="card" key={label}><div className="stat-label">{label}</div><div className="stat-value" style={{fontSize:22}}>{value}</div><div className="stat-note">{note}</div></div>)}
        </section>
        <div className="grid-main">
          <section className="card" id="modules"><div className="section-head"><h2>Institution modules</h2><span className="muted">16 connected workspaces</span></div><div className="module-grid">{modules.map(({name,desc,icon:Icon,href})=><a className="module" href={href} key={name}><div className="module-icon"><Icon size={17}/></div><strong>{name}</strong><span>{desc}</span></a>)}</div><div className="notice"><strong>Getting started:</strong> Configure institution profile, academic structure, user roles and access policies before importing real student or staff information.</div></section>
          <aside className="card" id="activity"><div className="section-head"><h2>Setup checklist</h2><span className="status">Foundation</span></div><div className="activity">
            {[["Institution profile","Pending configuration"],["Departments & programmes","Pending configuration"],["User roles & permissions","Security setup required"],["Academic calendar","Pending configuration"],["Privacy notices & retention","Policy approval required"],["Data migration & validation","Not started"]].map(([title,detail])=><div className="activity-row" key={title}><div className="dot"/><div><strong>{title}</strong><span>{detail}</span></div></div>)}
          </div><div className="notice">This initial release is a development foundation. Live workflows, integrations and production security controls must be implemented and verified before operational use.</div></aside>
        </div>
        <div className="footer">OceanSky Campus · Unified Institutional Management Platform · Built for one institution · <a href="https://oceanskylabs.in">OceanSky Labs</a></div>
      </div>
    </main>
  </div>;
}