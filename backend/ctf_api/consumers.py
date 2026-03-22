import json
from channels.generic.websocket import WebsocketConsumer
from .mock_shell import MockShellManager

class TerminalConsumer(WebsocketConsumer):
    def connect(self):
        self.accept()
        self.user_id = "default_user"
        self.shell = MockShellManager(self.user_id, scenario="lvl1")
        
        self.send(text_data="\r\n\033[1;36m[CONNECTED TO CTF MOX-LINUX V1.0]\033[0m\r\n")
        self.send(text_data=self.shell.get_prompt())
        self.buffer = ""

    def disconnect(self, close_code):
        pass

    def receive(self, text_data=None, bytes_data=None):
        if text_data:
            # Handle input for the mock shell
            # xterm.js sends every keystroke
            if text_data == "\r" or text_data == "\n":
                # Enter key
                self.send(text_data="\r\n")
                output = self.shell.execute(self.buffer)
                if output:
                    self.send(text_data=output)
                self.send(text_data=self.shell.get_prompt())
                self.buffer = ""
            elif text_data == "\x7f": # Backspace
                if len(self.buffer) > 0:
                    self.buffer = self.buffer[:-1]
                    self.send(text_data="\b \b") # Erase character in terminal
            else:
                self.buffer += text_data
                self.send(text_data=text_data) # Echo back
