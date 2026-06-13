
<div align="center">

# Scalable Real-Time Messaging Platform

Production-style real-time messaging infrastructure simulating clustered WebSocket communication using Java Spring Boot, Redis Pub/Sub, PostgreSQL persistence, and distributed telemetry.

<img src="assets/messaging-dashboard.png" width="100%">

</div>

---

## Overview

Scalable Real-Time Messaging Platform is a distributed messaging system built to simulate enterprise-grade chat and event-stream communication architectures.

The platform enables low-latency, real-time messaging between users through WebSocket communication, Redis Pub/Sub broadcasting, PostgreSQL persistence, and clustered Spring Boot microservice nodes.

It demonstrates how modern messaging systems achieve horizontal scalability, fault tolerance, low latency, and persistent communication while maintaining high throughput under concurrent workloads.

The system includes:

- Real-time WebSocket messaging
- Redis-based pub/sub broadcasting
- PostgreSQL message persistence
- JWT-secured communication
- Clustered node simulation
- Latency telemetry dashboards
- Distributed messaging analytics
- Spring Boot infrastructure visualization

---

## Key Features

- Real-time bidirectional messaging
- WebSocket communication engine
- Redis Pub/Sub distributed broadcasting
- PostgreSQL persistent message storage
- JWT-secured session authentication
- Multi-node Spring Boot simulation
- Message latency monitoring
- Cluster telemetry dashboard
- Database vs cache performance comparison
- Persistent chat session handling
- Infrastructure topology visualization
- Performance benchmarking dashboard

---

## Real-Time Messaging Engine

The platform simulates enterprise-grade chat infrastructure using persistent WebSocket connections.

Features include:

- Instant message broadcasting
- Multi-user communication
- Persistent TCP upgrades
- Stateful messaging sessions
- Real-time synchronization
- Cluster-wide communication

<img src="assets/messaging-chat-console.png" width="100%">

---

## Distributed Architecture

The messaging platform simulates a horizontally scalable distributed system architecture.

### Communication Flow

Client → WebSocket Gateway → Spring Boot Cluster → Redis Pub/Sub → PostgreSQL Persistence

System components include:

### WebSocket Gateway
Handles:

- Bidirectional communication
- Session management
- JWT verification
- Client authentication

### Spring Boot Cluster Nodes
Responsible for:

- Message orchestration
- Session broadcasting
- Service coordination
- Load distribution

### Redis Pub/Sub
Used for:

- Cross-node message propagation
- In-memory event broadcasting
- Ultra-low latency communication
- Distributed synchronization

### PostgreSQL Persistence Layer
Provides:

- Durable message storage
- Chat history persistence
- Recovery support
- Transaction durability

<img src="assets/messaging-architecture.png" width="100%">

---

## Performance Telemetry Dashboard

The platform includes a real-time observability dashboard to monitor messaging performance.

Tracked metrics include:

### WebSocket Sessions
Monitors:

- Active user sessions
- Concurrent upgrades
- Connection stability

### Database Latency
Tracks:

- PostgreSQL insert latency
- Write performance
- Persistent transaction delays

### Cache Latency
Measures:

- Redis lookup speed
- Pub/Sub delivery efficiency
- In-memory communication latency

### Cluster Latency Reduction
Visualizes performance gains achieved through Redis-based communication optimization.

Observed reduction:

**~35% lower average latency** using Redis Pub/Sub compared to direct database-based synchronization.

<img src="assets/messaging-dashboard.png" width="100%">

---

## Security Layer

Implemented JWT-secured communication for authenticated messaging sessions.

Security capabilities:

- JWT token validation
- Secure WebSocket handshake
- Role-aware authorization
- Session verification
- Protected channel access

---

## System Telemetry

The platform includes Spring Cluster Telemetry for observability.

Tracks:

- WebSocket session lifecycle
- JWT verification logs
- Redis communication events
- PostgreSQL write telemetry
- Cluster node activity
- Service-level monitoring

---

## Technology Stack

### Backend
- Java
- Spring Boot
- Spring WebSocket
- REST APIs

### Messaging Infrastructure
- Redis Pub/Sub
- WebSockets
- Event Broadcasting

### Database
- PostgreSQL

### Authentication
- JWT Authentication

### Monitoring
- Real-Time Telemetry
- Latency Tracking
- Distributed Metrics

---

## Production Use Cases

### Enterprise Chat Systems
Real-time internal communication systems for organizations.

### Live Collaboration Platforms
Enable synchronous collaboration between distributed users.

### Notification Infrastructure
Broadcast real-time updates to multiple subscribers.

### Distributed Event Streaming
Support scalable messaging across clustered services.

### Multiplayer Communication Systems
Provide low-latency communication infrastructure.

---

## Performance Highlights

- Supports real-time bidirectional communication
- Redis Pub/Sub reduces communication latency by ~35%
- Persistent PostgreSQL-backed messaging
- JWT-secured WebSocket sessions
- Distributed Spring Boot cluster simulation
- Real-time telemetry and infrastructure visibility
- Low-latency message synchronization across nodes

---

## Screenshots

### Performance Dashboard
<img src="assets/messaging-dashboard.png" width="100%">

### Real-Time Messaging Console
<img src="assets/messaging-chat-console.png" width="100%">

### Distributed Architecture Visualization
<img src="assets/messaging-architecture.png" width="100%">

---

## Future Enhancements

- Kafka-based event streaming
- Kubernetes deployment
- Horizontal autoscaling
- End-to-end encryption
- Voice/video signaling
- Multi-region message replication
- Prometheus + Grafana monitoring
- Rate limiting and abuse prevention

---

## Author

**Sankeerthana Verneni**

Software Engineering • Distributed Systems • Backend Engineering • Real-Time Systems
