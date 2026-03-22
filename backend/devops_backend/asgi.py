import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from django.urls import path
from ctf_api.consumers import TerminalConsumer

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'devops_backend.settings')

application = ProtocolTypeRouter({
    "http": get_asgi_application(),
    "websocket": AuthMiddlewareStack(
        URLRouter([
            path("ws/terminal/", TerminalConsumer.as_asgi()),
        ])
    ),
})
