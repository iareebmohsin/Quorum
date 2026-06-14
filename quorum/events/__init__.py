"""Event-driven workflow triggers — Redis Streams + Kafka adapters."""

from quorum.events.dispatcher import EventDispatcher, WorkflowTrigger
from quorum.events.redis_consumer import RedisStreamsConsumer

__all__ = ["EventDispatcher", "RedisStreamsConsumer", "WorkflowTrigger"]
