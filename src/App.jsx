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
  Network,
  Folder,
  File,
  FileText,
  Image as ImageIcon,
  Archive,
  Database as DbIcon,
  ChevronUp,
  Monitor
} from 'lucide-react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';
import { motion, AnimatePresence } from 'framer-motion';

// --- Data ---
const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "[DARAJA 1 - BASE64] /home/user/mission папkасига киринг. 4 та файл бор — биттаси Base64 шифрлаган. `cat` билан ўқинг ва `decode` билан очинг.",
    question_ru: "[УРОВЕНЬ 1 - BASE64] Зайдите в /home/user/mission. Из 4 файлов один содержит Base64-шифр. Читайте через cat, декодируйте через decode.",
    hint: "/home/user/mission/",
    flag: "ADM DILYA"
  },
  {
    id: 2,
    question: "[DARAJA 2 - HEX] /home/user/audit папkасига киринг. 4 та фaйл бор — биттаси Hex шифрлаган. `cat` билан ўқинг ва `hexdecode` билан очинг.",
    question_ru: "[УРОВЕНЬ 2 - HEX] Зайдите в /home/user/audit. Из 4 файлов один — Hex-шифр. Читайте через cat, декодируйте через hexdecode.",
    hint: "/home/user/audit/",
    flag: "ADM AYUBHON"
  },
  {
    id: 3,
    question: "[DARAJA 3 - ROT13] /home/user/secrets папkасига киринг. 4 та файл бор — биттаси ROT13 шифрлаган. `cat` билан ўқинг ва `rot13` билан очинг.",
    question_ru: "[УРОВЕНЬ 3 - ROT13] Зайдите в /home/user/secrets. Из 4 файлов один — ROT13-шифр. Читайте через cat, декодируйте через rot13.",
    hint: "/home/user/secrets/",
    flag: "CTF{r0t13_1z_c001}"
  },
  {
    id: 4,
    question: "[DARAJA 4 - TESKARI BASE64] /home/user/.hidden папkасига киринг. 4 та файл бор — биттаси тескари Base64. `cat` → `rev` → `decode` тартибида ишланг.",
    question_ru: "[УРОВЕНЬ 4 - REVERSE BASE64] Зайдите в /home/user/.hidden. Один из 4 файлов — перевёрнутый Base64. Используйте: cat → rev → decode.",
    hint: "/home/user/.hidden/",
    flag: "CHOOL21"
  },
  {
    id: 5,
    question: "[DARAJA 5 - IKKI KARRA BASE64] /home/user/staged папkасига киринг. 4 та файл бор. Берилган шифрни `decode` билан ОЧИ — олинган натижани яна `decode` қaлинг.",
    question_ru: "[УРОВЕНЬ 5 - ДВОЙНОЙ BASE64] Зайдите в /home/user/staged. Один из 4 файлов дважды закодирован. Примените decode дважды.",
    hint: "/home/user/staged/",
    flag: "SCHOOL21 INTENSIVE"
  },
  {
    id: 6,
    question: "[DARAJA 6 - CAESAR+7 - FINAL] /home/user/vault папkасига киринг. 4 та файл бор — биттаси Caesar шифри. Buyruq: `cat caesar.txt` → keyin `caesar 7 <matn>` (orasida bo'shliq bor!). Natijani flag maydoniga kiriting.",
    question_ru: "[УРОВЕНЬ 6 - ЦЕЗАРЬ+7 - ФИНАЛ] Зайдите в /home/user/vault. Команда: cat caesar.txt → затем caesar 7 <текст> (с пробелом!). Введите результат в поле flag.",
    hint: "/home/user/vault/",
    flag: "CTF{c43s4r_7_FTW}"
  }
];

const DECOY_MSG = "sen shifirni topa olmading school 21 da maqsading sari harakat qilib uqisang albatda school 21 bilan maqsadinga yetasan suz bulsin";

const LEVEL_FILESYSTEMS = [
  // Level 1: Base64
  {
    fs: {
      "/": ["home", "var", "opt"],
      "/home": ["user"],
      "/home/user": ["mission", "downloads", ".bashrc"],
      "/home/user/mission": ["readme.txt", "notes.md", "secret.enc", "decoy.log"]
    },
    contents: {
      "/home/user/mission/readme.txt": DECOY_MSG,
      "/home/user/mission/notes.md": DECOY_MSG,
      "/home/user/mission/secret.enc": "QURNIERJTFlB",
      "/home/user/mission/decoy.log": DECOY_MSG
    }
  },
  // Level 2: Hex
  {
    fs: {
      "/": ["home"],
      "/home": ["user"],
      "/home/user": ["audit", "downloads", ".bashrc"],
      "/home/user/audit": ["auth.log", "kernel.log", "flag.hex", "events.log"]
    },
    contents: {
      "/home/user/audit/auth.log": DECOY_MSG,
      "/home/user/audit/kernel.log": DECOY_MSG,
      "/home/user/audit/flag.hex": "41444d2041595542484f4e",
      "/home/user/audit/events.log": DECOY_MSG
    }
  },
  // Level 3: ROT13
  {
    fs: {
      "/": ["home"],
      "/home": ["user"],
      "/home/user": ["secrets", "downloads", ".bashrc"],
      "/home/user/secrets": ["config.bak", "cipher.txt", "access.key", "users.db"]
    },
    contents: {
      "/home/user/secrets/config.bak": DECOY_MSG,
      "/home/user/secrets/cipher.txt": "PGS{e0g13_1m_p001}",
      "/home/user/secrets/access.key": DECOY_MSG,
      "/home/user/secrets/users.db": DECOY_MSG
    }
  },
  // Level 4: Reversed Base64
  {
    fs: {
      "/": ["home"],
      "/home": ["user"],
      "/home/user": [".hidden", "downloads", ".bashrc"],
      "/home/user/.hidden": ["trap.txt", "encoded.dat", "empty.bin", "notes.enc"]
    },
    contents: {
      "/home/user/.hidden/trap.txt": DECOY_MSG,
      "/home/user/.hidden/encoded.dat": "==QMyw0TPh0Q",
      "/home/user/.hidden/empty.bin": DECOY_MSG,
      "/home/user/.hidden/notes.enc": DECOY_MSG
    }
  },
  // Level 5: Double Base64
  {
    fs: {
      "/": ["home"],
      "/home": ["user"],
      "/home/user": ["staged", "downloads", ".bashrc"],
      "/home/user/staged": ["payload.bin", "cmd.sh", "dbl.b64", "readme"]
    },
    contents: {
      "/home/user/staged/payload.bin": DECOY_MSG,
      "/home/user/staged/cmd.sh": DECOY_MSG,
      "/home/user/staged/dbl.b64": "VTBOSVQwOU1NakVnU1U1VVJVNVRTVlpG",
      "/home/user/staged/readme": DECOY_MSG
    }
  },
  // Level 6: Caesar+7
  {
    fs: {
      "/": ["home"],
      "/home": ["user"],
      "/home/user": ["vault", "downloads", ".bashrc"],
      "/home/user/vault": ["manifest.txt", "vault.key", "caesar.txt", "checksum.md5"]
    },
    contents: {
      "/home/user/vault/manifest.txt": DECOY_MSG,
      "/home/user/vault/vault.key": DECOY_MSG,
      "/home/user/vault/caesar.txt": "JAM{j43z4y_7_MAD}",
      "/home/user/vault/checksum.md5": DECOY_MSG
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
    const displayCwd = this.cwd.replace("/home/user", "~");
    return `\x1b[1;32mhacker@cyber-ctf\x1b[0m:\x1b[1;34m${displayCwd}$\x1b[0m `;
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

    if (cmd === "nmap" || cmd === "ssh" || cmd === "grep") {
      return `\x1b[31m[!] Command execution blocked in this sandbox.\x1b[0m\r\n`;
    }

    if (cmd === "decode") {
      const input = args.join(" ");
      if (!input) return `Usage: decode <base64_string>\r\n`;
      try { return `\x1b[33m[BASE64]\x1b[0m ${atob(input)}\r\n`; }
      catch (e) { return `\x1b[31m[!] Invalid Base64. Check the string.\x1b[0m\r\n`; }
    }

    if (cmd === "hexdecode") {
      const hex = args.join("").replace(/\s/g, "");
      if (!hex) return `Usage: hexdecode <hex_string>\r\n`;
      try {
        const bytes = hex.match(/.{1,2}/g) || [];
        const text = bytes.map(b => String.fromCharCode(parseInt(b, 16))).join("");
        return `\x1b[33m[HEX]\x1b[0m ${text}\r\n`;
      } catch (e) { return `\x1b[31m[!] Invalid hex string.\x1b[0m\r\n`; }
    }

    if (cmd === "rot13") {
      const input = args.join(" ");
      if (!input) return `Usage: rot13 <text>\r\n`;
      const result = input.replace(/[a-zA-Z]/g, c => {
        const base = c <= 'Z' ? 65 : 97;
        return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
      });
      return `\x1b[33m[ROT13]\x1b[0m ${result}\r\n`;
    }

    if (cmd === "rev") {
      const input = args.join(" ");
      if (!input) return `Usage: rev <text>\r\n`;
      return `\x1b[33m[REV]\x1b[0m ${input.split("").reverse().join("")}\r\n`;
    }

    if (cmd === "caesar" || cmd === "caesar7") {
      let shift, text;
      if (cmd === "caesar7") {
        shift = 7;
        text = args.join(" ");
      } else {
        shift = parseInt(args[0]);
        text = args.slice(1).join(" ");
      }
      if (isNaN(shift) || !text) return `Usage: caesar <shift> <text>\r\n`;
      const result = text.replace(/[a-zA-Z]/g, c => {
        const base = c <= 'Z' ? 65 : 97;
        return String.fromCharCode(((c.charCodeAt(0) - base - shift + 26 * 4) % 26) + base);
      });
      return `\x1b[33m[CAESAR-${shift}]\x1b[0m ${result}\r\n`;
    }

    if (cmd === "strings") {
      const target = this.resolvePath(args[0]);
      if (this.contents[target]) {
        const lines = this.contents[target].split('\n').filter(l => l.trim().length > 3);
        return lines.join('\r\n') + '\r\n';
      }
      return `strings: ${args[0]}: No such file or directory\r\n`;
    }

    if (cmd === "file") {
      const target = this.resolvePath(args[0]);
      if (this.contents[target]) return `${args[0]}: ASCII text\r\n`;
      if (this.fs[target]) return `${args[0]}: directory\r\n`;
      return `${args[0]}: cannot open (No such file or directory)\r\n`;
    }

    if (cmd === "clear") return "\x1b[2J\x1b[H";
    if (cmd === "pwd") return this.cwd + "\r\n";
    if (cmd === "whoami") return "user\r\n";
    if (cmd === "echo") return args.join(" ") + "\r\n";
    if (cmd === "id") return "uid=1000(user) gid=1000(user) groups=1000(user),4(adm),27(sudo)\r\n";

    return `${cmd}: command not found\r\n`;
  }

  getCompletions(line) {
    const parts = line.split(/\s+/);
    const lastPart = parts[parts.length - 1] || "";
    const targetPath = this.resolvePath(".");
    const entries = this.fs[targetPath] || [];

    // Commands completion if it's the first part
    if (parts.length === 1) {
      const cmds = ["ls", "cd", "cat", "clear", "pwd", "whoami", "decode", "strings", "file", "echo", "id"];
      return cmds.filter(c => c.startsWith(lastPart));
    }

    let matches = entries.filter(e => e.startsWith(lastPart));

    // Only suggest directories for 'cd'
    if (parts[0] === "cd") {
      matches = matches.filter(e => this.fs[this.resolvePath(e)]);
    }

    // Append / to directories
    return matches.map(m => {
      const fullPath = this.resolvePath(m);
      return this.fs[fullPath] ? m + "/" : m;
    });
  }
}

// --- Components ---

const WaveChart = ({ color = "#00f2ff", height = 40 }) => {
  const points = [20, 45, 10, 60, 30, 75, 15, 50, 25, 65, 10, 40, 55, 20, 70, 30];
  const pathData = `M 0 ${points[0]} ${points.map((p, i) => `L ${(i + 1) * 15} ${p}`).join(' ')}`;

  return (
    <div className="w-full overflow-hidden" style={{ height }}>
      <svg width="100%" height="100%" viewBox="0 0 240 80" preserveAspectRatio="none">
        {/* Static Wave - draws once on mount, no repeat */}
        <motion.path
          d={pathData}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          filter="blur(0.5px)"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
        {/* Ghost */}
        <path d={pathData} fill="none" stroke={color} strokeWidth="0.5" opacity="0.08" />
      </svg>
    </div>
  );
};

const HudPanel = ({ children, title, className = "", noPadding = false }) => {
  const delay = useRef(Math.random() * 1.2).current;
  return (
    <motion.div
      className={`hud-panel flex flex-col overflow-hidden ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay }}
    >
      <div className="hud-corner-tr" />
      <div className="hud-corner-bl" />
      {title && <div className="hud-title">{title}</div>}
      <div className={`flex-1 relative overflow-hidden ${noPadding ? '' : 'p-3'}`}>
        {children}
      </div>
    </motion.div>
  );
};

const TopBar = ({ time }) => (
  <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.1 }} className="flex items-stretch gap-0 h-10 border-b border-ctf-border bg-black/60 z-50">
    <div className="flex flex-col justify-center px-4 border-r border-ctf-border min-w-[180px]">
      <div className="text-[14px] font-black neon-text text-white tracking-widest leading-none">{time}</div>
      <div className="text-[8px] text-slate-500 uppercase font-bold tracking-[0.2em] mt-1">System Operational</div>
    </div>
    <div className="flex-1 flex items-center gap-0">
      {['MAIN -', 'EMPTY', 'EMPTY', 'EMPTY', 'EMPTY'].map((tab, i) => (
        <div key={i} className={`h-full flex items-center px-8 text-[10px] font-black tracking-[0.3em] cursor-pointer transition-all slanted-tab ${i === 0 ? 'slanted-tab-active' : 'text-slate-500 hover:text-ctf-accent'}`}>
          {tab}
        </div>
      ))}
    </div>
    <div className="flex items-center px-6 gap-6 text-[9px] font-black uppercase text-slate-500 tracking-widest border-l border-ctf-border">
      <span className="hover:text-ctf-accent cursor-pointer">Panel</span>
      <span className="hover:text-ctf-accent cursor-pointer text-ctf-accent">Network</span>
    </div>
  </motion.div>
);

const SideBarLeft = () => {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' }).toUpperCase().split(' ');

  return (
    <motion.aside initial={{ x: -250, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }} className="w-60 border-r border-ctf-border flex flex-col gap-1 p-1 bg-black/40 overflow-y-auto">
      <HudPanel title="System Info" className="h-[220px]" noPadding>
        <div className="p-3 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div className="flex flex-col">
              <span className="text-2xl font-black neon-text tracking-tighter">{now.getHours()}:{now.getMinutes().toString().padStart(2, '0')}:{now.getSeconds().toString().padStart(2, '0')}</span>
              <div className="mt-1 text-[9px] text-slate-500 font-bold leading-tight">
                {dateStr[2]} {dateStr[0]} {dateStr[1]}
              </div>
            </div>
            <div className="flex flex-col text-[7px] text-slate-500 font-black text-right gap-[2px] uppercase tracking-tighter">
              <div>Uptime: 1d 00:57</div>
              <div>OS: Kali Linux</div>
              <div>Arch: x86_64</div>
            </div>
          </div>

          <div className="border-t border-ctf-border/20 pt-3">
            <div className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-2 flex justify-between">
              <span>CPU USAGE</span>
              <span className="text-ctf-accent text-[8px]">Apple M4</span>
            </div>
            <div className="flex flex-col gap-2">
              <div>
                <div className="text-[7px] text-slate-500 mb-1 uppercase font-bold tracking-tighter"># 1-5  Avg. 48%</div>
                <WaveChart height={30} />
              </div>
              <div>
                <div className="text-[7px] text-slate-500 mb-1 uppercase font-bold tracking-tighter"># 6-10 Avg. 57%</div>
                <WaveChart height={30} color="#00a2ff" />
              </div>
            </div>
          </div>
        </div>
      </HudPanel>

      <HudPanel title="Memory" className="h-20">
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[9px] font-black text-slate-500 uppercase tracking-tighter">
            <span>SWAP</span>
            <span>10.0 GIB</span>
          </div>
          <div className="h-[2px] bg-white/5 w-full relative mt-1">
            <div className="absolute top-0 left-0 h-full bg-ctf-accent shadow-glow-accent" style={{ width: '40%' }} />
          </div>
          <div className="mt-2 flex justify-between text-[9px] font-black text-slate-500 uppercase tracking-tighter">
            <span>MEMORY</span>
            <span>68% USED</span>
          </div>
        </div>
      </HudPanel>

      <HudPanel title="Top Processes" className="flex-1 overflow-hidden">
        <div className="text-[8px] font-mono leading-none h-full overflow-y-auto pr-1">
          <div className="flex justify-between border-b border-ctf-border/30 pb-1 mb-1 text-slate-500 uppercase font-black tracking-tighter">
            <span>Name</span>
            <span>CPU</span>
            <span className="hidden xl:inline">MEM</span>
          </div>
          {[
            { p: 'eDEX-UI Helper', c: '120.4%', m: '2.4%' },
            { p: 'systemd', c: '75.8%', m: '0.1%' },
            { p: 'dockerd', c: '28.4%', m: '0.3%' },
            { p: 'Xorg', c: '25.6%', m: '0.5%' },
            { p: 'firefox', c: '15.2%', m: '4.8%' },
            { p: 'node', c: '12.4%', m: '1.2%' },
            { p: 'bash', c: '2.1%', m: '0.1%' },
          ].map((proc, i) => (
            <div key={i} className="flex justify-between py-[4px] border-b border-white/5 opacity-80 hover:opacity-100 transition-opacity">
              <span className="truncate pr-1 w-24 uppercase">{proc.p}</span>
              <span className="text-ctf-accent">{proc.c}</span>
              <span className="hidden xl:inline">{proc.m}</span>
            </div>
          ))}
        </div>
      </HudPanel>
    </motion.aside>
  );
};

const SideBarRight = () => (
  <motion.aside initial={{ x: 250, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8, ease: 'easeOut', delay: 0.5 }} className="w-60 border-l border-ctf-border flex flex-col gap-1 p-1 bg-black/40 overflow-hidden">
    <HudPanel title="NETWORK STATUS Interface: en0" className="h-32">
      <div className="text-[8px] font-black uppercase text-slate-500 space-y-1 tracking-tighter">
        <div className="flex justify-between border-b border-white/5 pb-1"><span>STATE</span><span className="text-ctf-accent">IPv4</span><span className="text-slate-700">PING</span></div>
        <div className="flex justify-between border-b border-white/5 pb-1"><span>ONLINE</span><span className="text-ctf-accent">217.30.173.201</span><span className="text-ctf-accent">05ms</span></div>
      </div>
    </HudPanel>

    <HudPanel title="WORLD VIEW GLOBAL NETWORK MAP" className="h-56 flex flex-col items-center justify-center p-2 overflow-hidden">
      <div className="w-full aspect-square border border-ctf-accent/20 rounded-full flex items-center justify-center relative overflow-hidden bg-ctf-accent/5 shadow-[inset_0_0_20px_rgba(0,242,255,0.1)]">
        <Globe size={80} className="text-ctf-accent/30" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.8)_100%)]" />
        {/* Static dashed ring - no rotation */}
        <div className="absolute inset-0 border border-dashed border-ctf-accent/10 rounded-full" />
      </div>
      <div className="mt-3 text-[8px] text-slate-600 font-bold uppercase tracking-[0.3em] text-center">ENDPOINT LAT/LON - 41.2815, 69.2177</div>
    </HudPanel>

    <HudPanel title="NETWORK TRAFFIC 0.02 DOWN 0.01" className="flex-1">
      <div className="flex flex-col h-full">
        <div className="flex-1 flex flex-col gap-4 py-2">
          <WaveChart color="#00a2ff" height={60} />
        </div>
        <div className="text-[8px] text-slate-500 font-black flex flex-col gap-1 uppercase border-t border-white/5 pt-2 tracking-tighter">
          <div className="flex justify-between"><span>TOTAL</span><span>8.62 GB OUT, 6.8 GB IN</span></div>
        </div>
      </div>
    </HudPanel>
  </motion.aside>
);


const FilesystemBrowser = () => {
  const items = [
    { n: 'Disks', i: <DbIcon size={18} /> },
    { n: 'Up', i: <ChevronUp size={18} /> },
    { n: 'blob_storage', i: <Folder size={18} /> },
    { n: 'Cache', i: <Folder size={18} /> },
    { n: 'Dictionaries', i: <FileText size={18} /> },
    { n: 'fonts', i: <Folder size={18} /> },
    { n: 'GPUMem', i: <Monitor size={18} /> },
    { n: 'Backup', i: <Archive size={18} /> },
    { n: 'config.json', i: <File size={18} /> },
    { n: 'assets', i: <ImageIcon size={18} /> },
    { n: 'logs.txt', i: <FileText size={18} /> },
    { n: 'bin', i: <Folder size={18} /> }
  ];

  return (
    <HudPanel title="FILESYSTEM /var/lib/docker/overlay2" className="flex-1 h-full" noPadding>
      <div className="p-2 grid grid-cols-6 gap-x-2 gap-y-4 overflow-y-auto h-full content-start">
        {items.map((item, i) => (
          <div key={i} className="flex flex-col items-center gap-[2px] group cursor-pointer">
            <div className="w-10 h-10 bg-ctf-accent/5 border border-ctf-border/30 flex items-center justify-center group-hover:bg-ctf-accent/20 group-hover:border-ctf-accent/50 transition-all text-ctf-accent">
              {item.i}
            </div>
            <span className="text-[7px] text-white/70 font-black uppercase tracking-tighter truncate w-full text-center group-hover:text-white">{item.n}</span>
          </div>
        ))}
      </div>
    </HudPanel>
  );
};

const VirtualKeyboard = () => {
  const rows = [
    ["ESC", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "DELETE"],
    ["TAB", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"],
    ["CAPS", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "ENTER"],
    ["SHIFT", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "SHIFT"],
    ["CTRL", "FN", "COMMAND", "SPACE", "ALT", "FN", "CTRL"]
  ];

  return (
    <HudPanel title="KEYBOARD / QWERTY / US-ASCII" className="w-[600px] h-full" noPadding>
      <div className="p-2 flex flex-col gap-1 h-full select-none">
        {rows.map((row, i) => (
          <div key={i} className="flex gap-[2px] h-full">
            {row.map((key, j) => (
              <div
                key={j}
                className={`key-cap border border-ctf-border/30 bg-transparent flex items-center justify-center text-[7px] font-black uppercase text-slate-500 cursor-pointer hover:bg-ctf-accent/5 hover:text-white hover:border-ctf-accent/50 ${key === 'SPACE' ? 'flex-[6]' : key === 'ENTER' || key === 'SHIFT' || key === 'DELETE' || key === 'TAB' || key === 'CAPS' || key === 'COMMAND' ? 'flex-[2]' : 'flex-1'}`}
              >
                {key}
              </div>
            ))}
          </div>
        ))}
      </div>
    </HudPanel>
  );
};

const TerminalPanel = ({ levelIdx }) => {
  const terminalRef = useRef(null);
  const xtermRef = useRef(null);
  const shellRef = useRef(new JSMockShell(levelIdx));
  const bufferRef = useRef("");
  const historyRef = useRef([]);
  const hIdxRef = useRef(-1);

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

    term.writeln('\x1b[1;37mWelcome to eDEX-UI v2.2.8 - Electron v12.2.2\x1b[0m');
    setTimeout(() => term.focus(), 100);
    term.write(shellRef.current.getPrompt());

    term.onData((data) => {
      if (data === "\r") {
        term.write("\r\n");
        const line = bufferRef.current.trim();
        if (line) {
          historyRef.current = [line, ...historyRef.current.filter(h => h !== line)].slice(0, 50);
        }
        hIdxRef.current = -1;
        const output = shellRef.current.execute(bufferRef.current);
        term.write(output);
        term.write(shellRef.current.getPrompt());
        bufferRef.current = "";
      } else if (data === "\x03") { // Ctrl+C — copy selected text
        const sel = term.getSelection();
        if (sel) {
          navigator.clipboard.writeText(sel).then(() => {
            term.write("\r\n\x1b[32m[COPIED]\x1b[0m\r\n");
            term.write(shellRef.current.getPrompt() + bufferRef.current);
          });
        }
        // If nothing is selected, do nothing (don't clear buffer)
      } else if (data === "\x16") { // Ctrl+V — paste from clipboard
        navigator.clipboard.readText().then(text => {
          if (!text) return;
          const clean = text.replace(/\r?\n/g, " ").trim();
          bufferRef.current += clean;
          term.write(clean);
        });
      } else if (data === "\x1b[A") { // Up Arrow
        if (historyRef.current.length > 0 && hIdxRef.current < historyRef.current.length - 1) {
          hIdxRef.current++;
          const cmd = historyRef.current[hIdxRef.current];
          // Clear current line
          term.write("\b \b".repeat(bufferRef.current.length));
          bufferRef.current = cmd;
          term.write(cmd);
        }
      } else if (data === "\x1b[B") { // Down Arrow
        if (hIdxRef.current > 0) {
          hIdxRef.current--;
          const cmd = historyRef.current[hIdxRef.current];
          term.write("\b \b".repeat(bufferRef.current.length));
          bufferRef.current = cmd;
          term.write(cmd);
        } else if (hIdxRef.current === 0) {
          hIdxRef.current = -1;
          term.write("\b \b".repeat(bufferRef.current.length));
          bufferRef.current = "";
        }
      } else if (data === "\x7f" || data === "\b") { // Backspace
        if (bufferRef.current.length > 0) {
          bufferRef.current = bufferRef.current.slice(0, -1);
          term.write("\b \b");
        }
      } else if (data === "\t") { // Tab
        const completions = shellRef.current.getCompletions(bufferRef.current);
        if (completions.length === 1) {
          const parts = bufferRef.current.split(/\s+/);
          const lastPart = parts[parts.length - 1] || "";
          const completion = completions[0].slice(lastPart.length);
          bufferRef.current += completion;
          term.write(completion);
        } else if (completions.length > 1) {
          term.write("\r\n" + completions.join("  ") + "\r\n");
          term.write(shellRef.current.getPrompt() + bufferRef.current);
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
    <HudPanel title="Center Console (Terminal)" noPadding className="flex-1 border-ctf-border/50">
      <div
        ref={terminalRef}
        className="h-full w-full bg-black/5 cursor-text"
        onClick={() => xtermRef.current?.focus()}
      />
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
    <div className="h-screen flex flex-col bg-black text-white relative overflow-hidden">
      {/* CRT Effects */}
      <div className="crt-overlay" />
      <div className="crt-flicker" />

      <div className="fixed inset-0 grid-motif pointer-events-none z-0" />

      <TopBar time={time} />

      <div className="flex-1 flex overflow-hidden min-h-0 z-10">
        <SideBarLeft />

        <motion.main initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }} className="flex-1 flex flex-col p-1 gap-1 overflow-hidden min-w-0">
          <div className="flex-1 flex gap-1 min-h-0">
            <TerminalPanel levelIdx={currentIdx} />

            <div className="w-80 flex flex-col gap-1 shrink-0">
              <HudPanel title={`MISSION CONTROL [LVL 0${currentIdx + 1}]`} className="flex-1">
                <div className="flex flex-col gap-4 h-full p-2">
                  <p className="text-[14px] font-black text-white leading-tight uppercase tracking-tight neon-text">
                    {currentQ.question}
                  </p>
                  <p className="text-[10px] text-slate-500 italic uppercase font-bold">
                    {currentQ.question_ru}
                  </p>

                  <div className="mt-auto flex flex-col gap-2 pt-4 border-t border-ctf-border/20">
                    {!solved ? (
                      <>
                        <div className="flex flex-col gap-1">
                          <span className="text-[8px] font-black text-slate-600 uppercase">Input Buffer</span>
                          <input
                            type="text" value={flag} onChange={(e) => setFlag(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSubmitFlag()}
                            placeholder="FLAG_SEQ_"
                            className="w-full bg-ctf-accent/5 border border-ctf-border p-3 text-[12px] font-mono text-ctf-accent focus:outline-none focus:border-ctf-accent focus:bg-ctf-accent/10 placeholder:opacity-20 uppercase"
                          />
                        </div>
                        <button
                          onClick={handleSubmitFlag}
                          className="w-full py-3 bg-ctf-accent/10 border border-ctf-accent/40 text-ctf-accent font-black uppercase tracking-[0.4em] text-[10px] hover:bg-ctf-accent/30 transition-all active:scale-[0.98]"
                        >
                          EXEC_ESTABLISH
                        </button>
                      </>
                    ) : (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                        onClick={handleNext}
                        className="w-full py-4 bg-ctf-accent text-black font-black uppercase tracking-[0.5em] text-[11px] hover:brightness-110 shadow-glow-accent"
                      >
                        SECTOR_NEXT &gt;&gt;
                      </motion.button>
                    )}
                  </div>
                </div>
              </HudPanel>

              <HudPanel title="Quick Cmds" className="h-40 overflow-y-auto">
                <div className="text-[8px] uppercase font-black space-y-[6px]">
                  {["ls -la", "cat <file>", "decode <b64>", "strings <file>", "file <name>", "whoami", "id"].map((c, i) => (
                    <div key={i} className="flex justify-between border-b border-white/5 pb-1 opacity-60">
                      <span className="text-ctf-accent">{c}</span>
                    </div>
                  ))}
                </div>
              </HudPanel>
            </div>
          </div>

          <div className="h-48 flex gap-1 shrink-0">
            <FilesystemBrowser />
            <VirtualKeyboard />
          </div>
        </motion.main>

        <SideBarRight />
      </div>

      <AnimatePresence>
        {quizFinished && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="hud-panel p-12 flex flex-col items-center gap-6 border-ctf-accent/40 shadow-glow-accent text-center max-w-md">
              <Trophy size={60} className="text-ctf-accent" />
              <h2 className="text-3xl font-black uppercase tracking-[0.3em] neon-text">OPERATION COMPLETE</h2>
              <div className="flex gap-8 text-[11px] font-black uppercase tracking-widest text-slate-400">
                <div>Score: <span className="text-white text-lg">{totalScore}</span></div>
                <div>Grade: <span className="text-ctf-accent text-lg">{getGrade()}</span></div>
              </div>
              <button onClick={() => window.location.reload()} className="px-10 py-3 bg-ctf-accent text-black font-black uppercase tracking-[0.2em] text-xs hover:brightness-110 transition-all">SYSTEM_REBOOT</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
