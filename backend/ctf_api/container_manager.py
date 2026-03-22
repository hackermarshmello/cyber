import docker
import os

class ContainerManager:
    def __init__(self):
        self.client = docker.from_env()

    def start_container(self, user_id, scenario="lvl1"):
        container_name = f"ctf-{user_id}-{scenario}"
        
        # Cleanup existing if any
        try:
            old = self.client.containers.get(container_name)
            old.remove(force=True)
        except:
            pass

        # Create scenario specific container
        if scenario == "lvl1":
            # Alpine with a hidden flag
            container = self.client.containers.run(
                "alpine:latest",
                command="/bin/sh",
                name=container_name,
                detach=True,
                tty=True,
                stdin_open=True,
                mem_limit="128m",
                cpu_period=100000,
                cpu_quota=10000, # 10% CPU
            )
            
            # Add the flag
            # Note: We use exec_run to create the flag after start
            container.exec_run("touch /root/flag{linux_is_awesome}")
            container.exec_run("mkdir -p /opt/secret && echo 'You found me!' > /opt/secret/hint.txt")
            
            return container
        
        return None

    def stop_container(self, user_id, scenario="lvl1"):
        container_name = f"ctf-{user_id}-{scenario}"
        try:
            container = self.client.containers.get(container_name)
            container.remove(force=True)
            return True
        except:
            return False
