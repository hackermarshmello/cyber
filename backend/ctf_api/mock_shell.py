import os

class MockShellManager:
    """
    Simulates a Linux shell environment for the CTF.
    This replaces the Docker-based implementation when Docker is unavailable.
    """
    def __init__(self, user_id, scenario="lvl1"):
        self.user_id = user_id
        self.scenario = scenario
        self.cwd = "/home/user"
        self.fs = {
            "/home/user": ["documents", "scripts", "permissions", "mission1", ".bashrc"],
            "/home/user/documents": ["notes.txt", "todo.md"],
            "/home/user/scripts": ["backup.sh"],
            "/home/user/permissions": ["chmod_flag"],
            "/home/user/mission1": ["secret.txt"],
            "/home/user/git_hints": ["status_flag.txt", "add_flag.txt", "commit_flag.txt", "log_flag.txt"],
            "/root": ["flag{linux_is_awesome}"],
            "/etc": ["os-release", "hosts", "nginx"],
            "/etc/nginx": ["reload_flag.conf"],
            "/var": ["lib", "log"],
            "/var/lib": ["docker"],
            "/var/lib/docker": ["ps_flag.txt"],
            "/var/log": ["connections.log"],
            "/usr": ["local"],
            "/usr/local": ["bin"],
            "/usr/local/bin": ["kubectl_flag"],
            "/opt/secret": ["hint.txt"]
        }
        self.file_contents = {
            "/home/user/documents/notes.txt": "Welcome to the DevOps CTF! Savollarning javoblarini terminaldan qidiring.",
            "/etc/os-release": "NAME=\"DevOps CTF Ubuntu\"\nVERSION=\"24.04 LTS\"\nID=devops-ctf",
            "/opt/secret/hint.txt": "Qidiruvni '/var/lib/docker' yoki '/etc/nginx' kabi kataloglardan boshlang.",
            "/var/lib/docker/ps_flag.txt": "Savol 1 javobi: docker_ps_a",
            "/etc/nginx/reload_flag.conf": "# Nginx config\n# Savol 2 javobi: nginx_reload",
            "/home/user/permissions/chmod_flag": "Savol 3 javobi: chmod",
            "/usr/local/bin/kubectl_flag": "Savol 4 javobi: kubectl_all",
            "/var/log/connections.log": "2026-03-22 01:52:10 - Connection established. Savol 5 javobi: lsof",
            "/root/flag{linux_is_awesome}": "flag{linux_is_awesome}",
            "/home/user/mission1/secret.txt": "Savol 1: git init now",
            "/home/user/git_hints/status_flag.txt": "Savol 2: git status check",
            "/home/user/git_hints/add_flag.txt": "Savol 3: git add all",
            "/home/user/git_hints/commit_flag.txt": "Savol 4: git commit m",
            "/home/user/git_hints/log_flag.txt": "Savol 5: git log history"
        }

    def execute(self, cmd_line):
        cmd_line = cmd_line.strip()
        if not cmd_line:
            return ""

        parts = cmd_line.split()
        cmd = parts[0]
        args = parts[1:]

        if cmd == "ls":
            flags = [a for a in args if a.startswith("-")]
            paths = [a for a in args if not a.startswith("-")]
            path_str = paths[0] if paths else "."
            path = self._resolve_path(path_str)
            
            if path in self.fs:
                entries = list(self.fs[path])
                # Filter hidden files unless -a is present
                show_all = any("a" in f for f in flags)
                if not show_all:
                    entries = [e for e in entries if not e.startswith(".")]
                
                if any("l" in f for f in flags):
                    # Simple long format simulation
                    return "\r\n".join([f"drwxr-xr-x  2 user user  4096 Mar 22 10:00 {e}" for e in entries]) + "\r\n"
                return "  ".join(entries) + "\r\n"
            else:
                return f"ls: {path_str}: No such file or directory\r\n"

        elif cmd == "git":
            if not args:
                return "usage: git <command> [<args>]\r\n"
            sub_cmd = args[0]
            if sub_cmd == "status":
                return "On branch main\r\nYour branch is up to date with 'origin/main'.\r\n\r\nnothing to commit, working tree clean\r\n"
            elif sub_cmd == "log":
                return "commit a1b2c3d4e5f6g7h8i9j0\r\nAuthor: DevOps User <user@devops-ctf>\r\nDate:   Sun Mar 22 11:30:00 2026 +0500\r\n\r\n    Initial commit\r\n"
            elif sub_cmd in ["init", "add", "commit", "push", "pull"]:
                return f"Successfully executed git {sub_cmd}.\r\n"
            else:
                return f"git: '{sub_cmd}' is not a git command. See 'git --help'.\r\n"

        elif cmd == "cat":
            if not args:
                return "cat: missing operand\r\n"
            path = self._resolve_path(args[0])
            if "/root" in path:
                return "cat: /root: Permission denied. 'sudo cat' ishlatib ko'ring.\r\n"
            if path in self.file_contents:
                return self.file_contents[path].replace("\n", "\r\n") + "\r\n"
            else:
                return f"cat: {path}: No such file or directory\r\n"

        elif cmd == "cd":
            if not args:
                self.cwd = "/home/user"
                return ""
            new_path = self._resolve_path(args[0])
            if new_path in self.fs:
                self.cwd = new_path
                return ""
            else:
                return f"cd: {args[0]}: No such file or directory\r\n"

        elif cmd == "whoami":
            return "user\r\n"

        elif cmd == "pwd":
            return self.cwd + "\r\n"

        elif cmd == "sudo":
            if not args:
                return "usage: sudo <command>\r\n"
            sub_cmd = args[0]
            if sub_cmd == "cat" and len(args) > 1:
                path = self._resolve_path(args[1])
                if path in self.file_contents:
                    return self.file_contents[path].replace("\n", "\r\n") + "\r\n"
            return f"sudo: password required for {sub_cmd}\r\n"

        elif cmd == "clear":
            return "\x1b[2J\x1b[H"

        elif cmd == "help":
            return "Available commands: ls, cd, cat, pwd, whoami, clear, help, sudo\r\n"

        return f"{cmd}: command not found\r\n"

    def _resolve_path(self, path):
        if path == ".":
            return self.cwd
        if path == "..":
            return os.path.dirname(self.cwd) if self.cwd != "/" else "/"
        if path.startswith("/"):
            return path
        return os.path.join(self.cwd, path).replace("//", "/").rstrip("/")

    def get_prompt(self):
        return f"\033[1;32muser@devops-ctf\033[0m:\033[1;34m{self.cwd}\033[0m$ "
