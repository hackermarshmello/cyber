import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal as TerminalIcon, 
  Activity, 
  Cpu, 
  Shield, 
  Database, 
  Globe, 
  AlertCircle,
  Trophy,
  ArrowRight,
  Clock,
  Zap,
  HardDrive,
  Network
} from 'lucide-react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';
import { motion, AnimatePresence } from 'framer-motion';

// --- Data ---
const QUIZ_QUESTIONS = [
  { id: 1, question: "Yangi Git repozitoriyasini yaratish (initialization) buyrug'i nima?", hint: "/home/user/startup_project/config/init_key.txt", flag: "git init" },
  { id: 2, question: "Statusni tekshirish va o'zgarishlarni ko'rish buyrug'i?", hint: "/home/user/web_server/logs/status_check.txt", flag: "git status" },
  { id: 3, question: "Barcha o'zgarishlarni kuting (staging area) buyrug'i?", hint: "/home/user/database_migration/migrations/add_step.txt", flag: "git add" },
  { id: 4, question: "O'zgarishlarni saqlash (commit) va xabar qoldirish buyrug'i?", hint: "/home/user/security_update/audit/commit_log.txt", flag: "git commit -m \"O'zgarishlar haqida qisqacha xabar\"" },
  { id: 5, question: "Loyiha tarixini (commit log) ko'rish buyrug'i?", hint: "/home/user/legacy_system/history/version_info.txt", flag: "git log" }
];

const LEVEL_FILESYSTEMS = [
  {
    fs: {
      "/home/user": ["documents", "startup_project"],
      "/home/user/startup_project": ["config", "assets"],
      "/home/user/startup_project/config": ["init_key.txt"],
      "/home/user/startup_project/assets": ["logo.png"]
    },
    contents: {
      "/home/user/startup_project/config/init_key.txt": "Savol 1: git init"
    }
  },
  {
    fs: {
      "/home/user": ["web_server"],
      "/home/user/web_server": ["www", "logs"],
      "/home/user/web_server/www": ["index.html"],
      "/home/user/web_server/logs": ["status_check.txt"]
    },
    contents: {
      "/home/user/web_server/logs/status_check.txt": "Savol 2: git status"
    }
  },
  {
    fs: {
      "/home/user": ["database_migration"],
      "/home/user/database_migration": ["migrations", "backup"],
      "/home/user/database_migration/migrations": ["add_step.txt"],
      "/home/user/database_migration/backup": ["db_old.sql"]
    },
    contents: {
      "/home/user/database_migration/migrations/add_step.txt": "Savol 3: git add"
    }
  },
  {
    fs: {
      "/home/user": ["security_update"],
      "/home/user/security_update": ["patches", "audit"],
      "/home/user/security_update/patches": ["patch_01.diff"],
      "/home/user/security_update/audit": ["commit_log.txt"]
    },
    contents: {
      "/home/user/security_update/audit/commit_log.txt": "Savol 4: git commit -m \"O'zgarishlar haqida qisqacha xabar\""
    }
  },
  {
    fs: {
      "/home/user": ["legacy_system"],
      "/home/user/legacy_system": ["old_code", "history"],
      "/home/user/legacy_system/old_code": ["core.asm"],
      "/home/user/legacy_system/history": ["version_info.txt"]
    },
    contents: {
      "/home/user/legacy_system/history/version_info.txt": "Savol 5: git log"
    }
  }
];

// --- JS MockShell Logic ---

class JSMockShell {
  constructor(levelIdx) {
    this.cwd = "/home/user";
    this.updateLevel(levelIdx);
  }

  updateLevel(idx) {
    const data = LEVEL_FILESYSTEMS[idx] || LEVEL_FILESYSTEMS[0];
    this.fs = data.fs;
    this.contents = data.contents;
    this.cwd = "/home/user";
  }

  getPrompt() {
    return `\x1b[1;32muser@devops-ctf\x1b[0m:\x1b[1;34m${this.cwd}\x1b[0m$ `;
  }

  resolvePath(path) {
    if (!path || path === ".") return this.cwd;
    if (path === "..") return this.cwd === "/" ? "/" : this.cwd.split('/').slice(0, -1).join('/') || "/";
    if (path.startsWith("/")) return path.replace(/\/$/, "");
    return `${this.cwd}/${path}`.replace(/\/$/, "").replace(/\/\//g, "/");
  }

  execute(cmdLine) {
    const line = cmdLine.trim();
    if (!line) return "";

    const parts = line.split(/\s+/);
    const cmd = parts[0];
    const args = parts.slice(1);

    if (cmd === "ls") {
      const flags = args.filter(a => a.startsWith("-"));
      const paths = args.filter(a => !a.startsWith("-"));
      const targetPath = this.resolvePath(paths[0] || ".");
      
      if (this.fs[targetPath]) {
        let entries = [...this.fs[targetPath]];
        if (!flags.some(f => f.includes("a"))) {
          entries = entries.filter(e => !e.startsWith("."));
        }
        if (flags.some(f => f.includes("l"))) {
          return entries.map(e => `drwxr-xr-x  2 user user  4096 Mar 22 15:00 ${e}`).join("\r\n") + "\r\n";
        }
        return entries.join("  ") + "\r\n";
      }
      return `ls: ${targetPath}: No such file or directory\r\n`;
    }

    if (cmd === "cd") {
      const target = this.resolvePath(args[0] || "~");
      if (target === "~") { this.cwd = "/home/user"; return ""; }
      if (this.fs[target]) { this.cwd = target; return ""; }
      return `cd: ${args[0]}: No such file or directory\r\n`;
    }

    if (cmd === "cat") {
      const target = this.resolvePath(args[0]);
      if (this.contents[target]) return this.contents[target] + "\r\n";
      return `cat: ${args[0]}: No such file or directory\r\n`;
    }

    if (cmd === "git") {
      const sub = args[0];
      if (sub === "status") return "On branch main\r\nnothing to commit, working tree clean\r\n";
      if (sub === "log") return "commit a1b2c3d4...\r\nAuthor: User <user@ctf>\r\n\r\n    Initial commit\r\n";
      if (["init", "add", "commit", "push", "pull"].includes(sub)) return `Successfully executed git ${sub}.\r\n`;
      return "usage: git <command> [<args>]\r\n";
    }

    if (cmd === "clear") return "\x1b[2J\x1b[H";
    if (cmd === "pwd") return this.cwd + "\r\n";
    if (cmd === "whoami") return "user\r\n";

    return `${cmd}: command not found\r\n`;
  }
}

// --- Components ---

const HudPanel = ({ children, title, className = "", noPadding = false }) => (
  <div className={`hud-panel flex flex-col overflow-hidden ${className}`}>
    {title && <div className="hud-title">{title}</div>}
    <div className={`flex-1 relative ${noPadding ? '' : 'p-6'}`}>
      {children}
    </div>
  </div>
);

const LineChart = ({ color = "#00f2ff" }) => (
  <div className="flex items-end gap-1 h-12 w-32">
    {[30, 70, 45, 90, 65, 80, 50, 95].map((h, i) => (
      <motion.div 
        key={i} 
        initial={{ height: 0 }} animate={{ height: `${h}%` }}
        transition={{ duration: 0.5, delay: i * 0.1, repeat: Infinity, repeatType: "reverse" }}
        className="w-full" style={{ backgroundColor: color, opacity: 0.4 }} 
      />
    ))}
  </div>
);

const TerminalPanel = ({ levelIdx }) => {
  const terminalRef = useRef(null);
  const xtermRef = useRef(null);
  const shellRef = useRef(new JSMockShell(levelIdx));
  const bufferRef = useRef("");

  useEffect(() => {
    shellRef.current.updateLevel(levelIdx);
    bufferRef.current = ""; 
    if (xtermRef.current) {
        const term = xtermRef.current;
        term.reset(); // Aggressive reset
        term.clear(); // Clear all lines
        term.write("\x1b[33m[SYSTEM] Sector synchronized. New mission parameters loaded.\x1b[0m\r\n");
        term.write(shellRef.current.getPrompt());
    }
  }, [levelIdx]);

  useEffect(() => {
    if (!terminalRef.current) return;
    const term = new Terminal({
      cursorBlink: true,
      fontFamily: '"JetBrains Mono", monospace',
      fontSize: 20,
      convertEol: true,
      theme: { background: 'transparent', foreground: '#00f2ff', cursor: '#00f2ff', selectionBackground: 'rgba(0, 242, 255, 0.3)' },
    });
    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(terminalRef.current);
    fitAddon.fit();
    xtermRef.current = term;

    term.writeln('\x1b[36m[AUTHENTICATED] Welcome to eDEX-Shell v3.0 (LOCAL_MODE)\x1b[0m\r\n');
    term.write(shellRef.current.getPrompt());

    term.onData((data) => {
      if (data === "\r") {
        term.write("\r\n");
        const output = shellRef.current.execute(bufferRef.current);
        term.write(output);
        term.write(shellRef.current.getPrompt());
        bufferRef.current = "";
      } else if (data === "\x7f") { // Backspace
        if (bufferRef.current.length > 0) {
          bufferRef.current = bufferRef.current.slice(0, -1);
          term.write("\b \b");
        }
      } else {
        bufferRef.current += data;
        term.write(data);
      }
    });

    const handleResize = () => fitAddon.fit();
    window.addEventListener('resize', handleResize);
    return () => { window.removeEventListener('resize', handleResize); term.dispose(); };
  }, []);

  return (
    <HudPanel title="System Core Terminal" noPadding className="flex-1 border-ctf-accent/30">
      <div ref={terminalRef} className="h-full w-full" />
    </HudPanel>
  );
};

const App = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flag, setFlag] = useState("");
  const [solved, setSolved] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  const currentQ = QUIZ_QUESTIONS[currentIdx];

  const getGrade = () => {
    const ratio = (correctCount * 100) / (correctCount + wrongCount || 1);
    if (ratio >= 90) return "A++";
    if (ratio >= 80) return "A";
    if (ratio >= 65) return "B";
    if (ratio >= 50) return "C";
    return "D";
  };

  const handleSubmitFlag = () => {
    if (flag.trim() === currentQ.flag) {
      setSolved(true);
      setCorrectCount(prev => prev + 1);
      setTotalScore(prev => prev + 1000);
    } else {
      setWrongCount(prev => prev + 1);
      alert("XATO! Maslahatga (Yordam bo'limiga) qarang.");
    }
  };

  const handleNext = () => {
    if (currentIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setFlag("");
      setSolved(false);
    } else {
      setQuizFinished(true);
    }
  };

  return (
    <div className="h-screen bg-[#05080a] p-6 flex flex-col gap-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="fixed inset-0 grid-motif pointer-events-none" />
      
      {/* Top Header Section */}
      <header className="flex items-center justify-between gap-6 z-20">
        <div className="hud-panel flex items-center px-6 py-4 gap-6 bg-ctf-accent/5 flex-1 relative overflow-hidden">
          <div className="flex items-center gap-6 border-r border-white/10 pr-6">
            <div className="p-3 bg-ctf-accent/10 border border-ctf-accent/30 rounded-lg shadow-glow-accent">
               <Trophy size={28} className="text-ctf-accent" />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black neon-text text-white tracking-widest uppercase">DEVOPS CTF</span>
              <span className="text-[10px] font-bold text-ctf-accent tracking-[0.4em] uppercase opacity-70">Operation: Sector Zero</span>
            </div>
          </div>
          <div className="flex items-center gap-4 border-r border-white/10 pr-6">
            <Clock className="text-ctf-accent" size={20} />
            <span className="text-2xl font-black neon-text text-white tracking-widest uppercase">{time}</span>
          </div>
          <div className="flex items-center gap-6 overflow-hidden">
            <div className="flex flex-col gap-1">
              <span className="text-[12px] font-black text-slate-500 tracking-widest uppercase">System Load</span>
              <LineChart />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[12px] font-black text-slate-500 tracking-widest uppercase">Network Traffic</span>
              <LineChart color="#00a2ff" />
            </div>
          </div>
        </div>

        <div className="hud-panel px-10 py-4 flex items-center gap-8 bg-ctf-accent/5 border-ctf-accent/40">
           <div className="flex flex-col items-center">
             <span className="text-[12px] font-black text-slate-500 tracking-widest uppercase mb-1">Scenario</span>
             <span className="text-sm font-black text-white uppercase tracking-widest">GIT_SERVERLESS_MODE</span>
           </div>
           <div className="flex gap-3">
              {QUIZ_QUESTIONS.map((q, idx) => (
                <div key={q.id} className={`w-3 h-3 border ${idx === currentIdx ? 'bg-ctf-accent border-ctf-accent shadow-glow-accent' : idx < currentIdx ? 'bg-white/40 border-white/20' : 'border-white/10'}`} />
              ))}
           </div>
        </div>
      </header>

      {/* Main Layout Area */}
      <div className="flex-1 flex gap-6 min-h-0 relative z-10 w-full">
        
        {/* Left Side: MISSION CONTROL */}
        <aside className="w-[480px] flex flex-col gap-6 shrink-0">
          <HudPanel title="Mission Control (Qidiruv)">
             <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                   <h2 className="text-xl font-black text-white tracking-widest neon-text">LEVEL 0{currentIdx + 1}</h2>
                   <div className="text-[11px] font-bold text-ctf-accent tracking-[0.3em] uppercase opacity-70">Sector: 0{currentIdx + 1}X</div>
                </div>

                <div className="py-4">
                  <p className="text-[22px] font-bold leading-relaxed text-white font-outfit">
                    {currentQ.question}
                  </p>
                </div>

                <div className="flex flex-col gap-6 mt-2">
                   {!solved ? (
                      <>
                        <div className="flex flex-col gap-2">
                          <label className="text-[12px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                             <Database size={12} /> Data Extraction
                          </label>
                          <input 
                            type="text" value={flag} onChange={(e) => setFlag(e.target.value)}
                            placeholder="Insert Flag..." 
                            className="w-full bg-white/[0.04] border border-white/10 p-5 text-base font-mono text-ctf-accent focus:outline-none focus:border-ctf-accent/40 placeholder:text-slate-800"
                          />
                        </div>
                        <button 
                          onClick={handleSubmitFlag}
                          className="w-full py-6 bg-ctf-accent/10 border border-ctf-accent/30 text-ctf-accent font-black uppercase tracking-[0.4em] text-sm hover:bg-ctf-accent/20 transition-all active:scale-[0.98] hud-panel::after"
                        >
                          Establish Access
                        </button>
                      </>
                   ) : (
                      <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                         <div className="p-6 bg-ctf-accent/10 border border-ctf-accent/40 rounded flex flex-col items-center gap-3">
                            <Zap className="text-ctf-accent animate-pulse" size={40} />
                            <span className="text-xs font-black text-ctf-accent tracking-[0.4em] uppercase">Access Granted</span>
                         </div>
                         <button 
                          onClick={handleNext}
                          className="w-full py-8 bg-ctf-accent text-black font-black uppercase tracking-[0.5em] text-md hover:brightness-110 shadow-[0_0_30px_rgba(0,242,255,0.4)]"
                        >
                          Next Sector
                        </button>
                      </div>
                   )}
                </div>
             </div>
          </HudPanel>

          <HudPanel title="Available Commands (Yordam)">
             <div className="flex flex-col gap-4">
                {[
                  { cmd: "ls", desc: "Fayllarni ko'rish" },
                  { cmd: "cd [path]", desc: "Papkani o'zgartirish" },
                  { cmd: "cat [file]", desc: "Fayl ichini o'qish" },
                  { cmd: "sudo [cmd]", desc: "Admin ruxsati bilan" },
                  { cmd: "clear", desc: "Terminalni tozalash" },
                  { cmd: "git init", desc: "Yangi repo yaratish" },
                  { cmd: "git clone [url]", desc: "Reponi nusxalash" },
                  { cmd: "git status", desc: "Git holatni ko'rish" },
                  { cmd: "git add .", desc: "O'zgarishlarni qo'shish" },
                  { cmd: "git commit", desc: "Versiyani saqlash" },
                  { cmd: "git pull", desc: "Yangilanishlarni olish" },
                  { cmd: "git push", desc: "O'zgarishlarni yuborish" },
                  { cmd: "git log", desc: "Tarixni ko'rish" }
                ].map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-ctf-accent font-mono text-[16px] font-bold uppercase tracking-wider">{item.cmd}</span>
                    <span className="text-[13px] text-slate-400 uppercase font-bold tracking-widest">{item.desc}</span>
                  </div>
                ))}
                <div className="mt-2 p-3 bg-ctf-accent/5 border border-ctf-accent/20 text-[11px] text-slate-400 uppercase tracking-widest leading-relaxed">
                   Maslahat: Har bir darajaga o'tganingizda terminaldagi fayllar yangilanadi. `ls` qilib tekshirib turing!
                </div>
             </div>
          </HudPanel>
        </aside>

        {/* Center Panel: TERMINAL */}
        <div className="flex-1 flex flex-col">
           <TerminalPanel levelIdx={currentIdx} />
        </div>

        {/* Right Side: ANALYTICS */}
        <aside className="w-[320px] flex flex-col gap-6 shrink-0">
           <HudPanel title="Performance Metrics">
              <div className="flex flex-col gap-8">
                 <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-end">
                       <span className="text-[12px] font-black text-slate-500 tracking-widest uppercase">Quiz Grade</span>
                       <span className="text-4xl font-black text-ctf-accent neon-text">{getGrade()}</span>
                    </div>
                    <div className="hud-progress mt-2"><div className="hud-progress-fill" style={{ width: `${(correctCount * 100) / 5}%` }} /></div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="hud-panel p-4 bg-white/5">
                       <div className="text-[12px] font-black text-slate-500 uppercase tracking-widest mb-2">Validated</div>
                       <div className="text-3xl font-black text-white">{correctCount}</div>
                    </div>
                    <div className="hud-panel p-4 bg-white/5 border-red-500/20">
                       <div className="text-[12px] font-black text-slate-500 uppercase tracking-widest mb-2">Errors</div>
                       <div className="text-3xl font-black text-red-400">{wrongCount}</div>
                    </div>
                 </div>

                 <div className="flex flex-col gap-4">
                    <div className="flex justify-between text-[14px] font-bold uppercase tracking-widest text-slate-400">
                       <span>Data Integrity</span>
                       <span className="text-ctf-accent">{Math.max(100 - (wrongCount * 10), 0)}%</span>
                    </div>
                    <div className="flex justify-between text-[14px] font-bold uppercase tracking-widest text-slate-400">
                       <span>Score Multiplier</span>
                       <span className="text-ctf-accent">x{1.0 + (correctCount * 0.2)}</span>
                    </div>
                 </div>
              </div>
           </HudPanel>

           <HudPanel title="Terminal Feed" className="flex-1">
              <div className="flex flex-col gap-4 overflow-hidden">
                 {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex gap-4 border-l-2 border-ctf-accent/30 pl-4 py-1">
                       <div className="w-8 h-8 flex items-center justify-center bg-ctf-accent/5">
                          <AlertCircle size={14} className="text-ctf-accent" />
                       </div>
                       <div className="flex flex-col">
                          <span className="text-[12px] font-black text-slate-500 uppercase tracking-widest">Entry 0{i}X</span>
                          <span className="text-[13px] text-white/50 truncate">Syncing with sector 0{i+1}...</span>
                       </div>
                    </div>
                 ))}
              </div>
           </HudPanel>
        </aside>
      </div>

      <AnimatePresence>
        {quizFinished && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-3xl">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="hud-panel p-20 flex flex-col items-center gap-10 border-ctf-accent/40 shadow-glow-accent max-w-xl text-center">
              <Trophy size={100} className="text-ctf-accent animate-bounce" />
              <div className="flex flex-col gap-4">
                <h2 className="text-5xl font-black uppercase tracking-[0.3em] neon-text">COMPLETED</h2>
                <p className="text-slate-400 text-sm font-medium tracking-[0.1em] leading-relaxed uppercase">Operation DevOps_Quiz: Success</p>
              </div>
              <div className="flex gap-10">
                 <div className="flex flex-col"><span className="text-[12px] text-slate-500 uppercase font-black">Score</span><span className="text-3xl font-black text-white">{totalScore}</span></div>
                 <div className="flex flex-col"><span className="text-[12px] text-slate-500 uppercase font-black">Grade</span><span className="text-3xl font-black text-ctf-accent">{getGrade()}</span></div>
                 <div className="flex flex-col"><span className="text-[12px] text-slate-500 uppercase font-black">Errors</span><span className="text-3xl font-black text-red-400">{wrongCount}</span></div>
              </div>
              <button onClick={() => window.location.reload()} className="w-full py-5 bg-ctf-accent text-black font-black rounded uppercase tracking-[0.4em] hover:brightness-110 transition-all">Re-initialize</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
