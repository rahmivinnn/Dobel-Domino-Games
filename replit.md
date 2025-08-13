# Overview

Dobel Domino is an interactive 2D domino game built with React, Three.js, and Express. The application features a comprehensive game engine with manual turn-based gameplay, player progression systems, virtual economies, and competitive gameplay elements. Players can engage in 4 game modes (Casual, XP, Ranked, Competitive) with realistic human-like opponents in a manual play system, earning coins, gems, XP, and climbing leaderboards through an esports-style economy.

# User Preferences

Preferred communication style: Simple, everyday language.
Game preference: Manual turn-based gameplay without automated AI bots. Players should wait for manual actions from other players, creating a more realistic gaming experience.

# System Architecture

## Frontend Architecture

The client uses React with Three.js for 3D rendering, built on Vite for fast development and optimized builds. The architecture follows a component-based design with clear separation between game logic, UI components, and 3D graphics.

**State Management**: Zustand stores handle game state, player data, and audio management. This provides lightweight, performant state management without Redux complexity.

**3D Rendering**: React Three Fiber manages the 3D scene with @react-three/drei for enhanced controls and utilities. The game renders domino tiles, game boards, and interactive elements in real-time 3D space.

**UI Framework**: Shadcn/ui components with Radix UI primitives provide accessible, customizable interface elements. Tailwind CSS handles styling with a design system approach.

**Game Logic**: Modular game systems handle domino rules, manual turn-based gameplay, XP progression, ranking systems, and comprehensive virtual currency mechanics with coins (basic currency) and gems (premium currency) following esports economy workflow.

## Backend Architecture

The server implements a REST API using Express.js with PostgreSQL database integration through Drizzle ORM. The architecture supports both development and production environments with proper middleware for logging, error handling, and static file serving.

**API Design**: RESTful endpoints manage player profiles, game sessions, transactions, leaderboards, and reward systems. Routes are organized by feature with comprehensive error handling.

**Database Layer**: Drizzle ORM provides type-safe database operations with PostgreSQL. The schema supports user management, game tracking, virtual economies, and social features.

**Development Setup**: Vite integration provides hot module replacement in development while serving optimized static assets in production.

## Data Storage Solutions

**Primary Database**: PostgreSQL with Neon serverless hosting for scalable, managed database operations.

**ORM Integration**: Drizzle ORM with TypeScript ensures type safety across database operations and migrations.

**Schema Design**: Comprehensive data models support users, player profiles, game sessions, daily rewards, leaderboards, transactions, store purchases, and tournament entries.

**Migration Strategy**: Drizzle Kit handles database schema changes and migrations with version control.

## Authentication and Authorization

The current implementation focuses on game mechanics rather than complex authentication. User management exists in the database schema but authentication middleware is not yet implemented, suggesting future expansion for user registration and session management.

## External Dependencies

**3D Graphics**: Three.js ecosystem provides WebGL rendering capabilities with React Three Fiber integration for declarative 3D scenes.

**UI Components**: Extensive Radix UI component library ensures accessibility compliance and consistent user experience patterns.

**Development Tools**: TypeScript provides compile-time type checking, while ESBuild and Vite offer fast build processes and development servers.

**Database**: Neon PostgreSQL provides serverless database hosting with connection pooling and automatic scaling.

**Audio Support**: Built-in audio management systems handle game sounds and music with mute/unmute controls.

**Mobile Optimization**: Responsive design with landscape orientation recommendations and touch-friendly controls for mobile gameplay.