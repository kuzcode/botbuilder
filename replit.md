# Telegram Bot Manager

## Overview

A modern SaaS-style dashboard application for managing multiple Telegram bots from a single interface. Users can create, configure, and control multiple bots with custom commands, start/stop them individually, and monitor their status in real-time. The application provides a clean, utility-focused interface inspired by modern platforms like Vercel, Railway, and Replit.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server for fast HMR (Hot Module Replacement)
- **Wouter** for lightweight client-side routing (single-page application with `/` dashboard route)

**UI Component System**
- **shadcn/ui** component library (New York style variant) built on Radix UI primitives
- **Tailwind CSS** for utility-first styling with custom design tokens
- Theme system supporting both dark mode (primary) and light mode with persistent preferences
- Component customization via CSS variables for colors, borders, and elevation states

**State Management**
- **TanStack Query (React Query)** for server state management, caching, and data fetching
- Custom query client configuration with infinite stale time and disabled automatic refetching
- Form state managed via **React Hook Form** with **Zod** schema validation

**Design System Principles**
- Dashboard/control panel pattern prioritizing clarity and efficiency
- Real-time status indicators (success/warning/error states for bot status)
- Hover and active elevation states for interactive elements
- Information density balanced to avoid overwhelming users
- Custom color palette with status colors (green for running, amber for paused, red for failed)

### Backend Architecture

**Runtime & Server**
- **Node.js** with **Express.js** for REST API server
- **TypeScript** with ES modules throughout the codebase
- Development mode uses **tsx** for TypeScript execution; production uses compiled JavaScript

**API Design**
- RESTful API endpoints under `/api` prefix:
  - `GET /api/bots` - Retrieve all bots
  - `GET /api/bots/:id` - Retrieve single bot
  - `POST /api/bots` - Create new bot
  - `PUT /api/bots/:id` - Update existing bot
  - `DELETE /api/bots/:id` - Delete bot
  - `POST /api/bots/:id/toggle` - Start/stop bot
- Request/response validation using Zod schemas shared between client and server
- Centralized error handling middleware

**Bot Management System**
- **BotManager** singleton class managing active Telegram bot instances
- Uses **node-telegram-bot-api** library for Telegram Bot API integration
- Maintains in-memory map of active bot instances by bot ID
- Supports dynamic command registration from stored configurations
- Handles bot lifecycle (start, stop, message handling)

**Data Storage Strategy**
- **In-memory storage implementation** (MemStorage) for development/current state
- Storage interface (IStorage) designed for easy migration to persistent database
- Database schema defined using **Drizzle ORM** with PostgreSQL dialect
- Configuration ready for **Neon Database** (serverless PostgreSQL) via DATABASE_URL environment variable

**Development Workflow**
- Vite middleware integration in development for seamless SSR and client-side routing
- Request logging middleware for API calls with response capture
- Static file serving for production builds
- Replit-specific plugins for error overlays and development banners

### Data Layer

**Database Schema (Drizzle ORM)**
- `bots` table with fields:
  - `id` (varchar, primary key)
  - `name` (text, required)
  - `token` (text, required) - Telegram bot API token
  - `description` (text, optional)
  - `isActive` (boolean, default false)
  - `commands` (text, JSON string of command-response pairs)

**Data Validation**
- Shared Zod schemas between frontend and backend
- Type-safe insert/update operations via `insertBotSchema`
- Command structure validated as array of `{command: string, response: string}` objects
- Drizzle-zod integration for automatic schema generation from database definitions

### External Dependencies

**Third-Party Services**
- **Telegram Bot API** - Core integration for bot functionality via node-telegram-bot-api
- **Neon Database** - Serverless PostgreSQL (configured but not yet actively used; currently using in-memory storage)
- **Google Fonts CDN** - Inter (primary font) and JetBrains Mono (monospace for tokens/commands)

**Key NPM Packages**
- **@tanstack/react-query** - Server state management
- **react-hook-form** + **@hookform/resolvers** - Form handling with validation
- **zod** - Runtime type validation and schema definition
- **drizzle-orm** + **drizzle-kit** - Database ORM and migrations
- **@neondatabase/serverless** - Serverless PostgreSQL driver
- **node-telegram-bot-api** - Telegram Bot API client
- **Radix UI primitives** - Headless accessible UI components (accordion, dialog, dropdown, etc.)
- **class-variance-authority** + **clsx** + **tailwind-merge** - CSS utility composition
- **date-fns** - Date manipulation utilities
- **wouter** - Lightweight routing

**Development Tools**
- **@replit/vite-plugin-runtime-error-modal** - Development error overlays
- **@replit/vite-plugin-cartographer** - Code navigation in Replit
- **@replit/vite-plugin-dev-banner** - Development environment indicators