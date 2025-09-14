# Food & Exercise Calculator

## Overview

This is a React-based web application that helps users understand the relationship between food consumption and exercise needed to burn calories. Users can select food items, estimate how long they take to eat, and calculate how much walking/exercise would be required to burn off those calories. The app provides visual results showing the calorie-to-exercise ratio to help make informed dietary decisions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite for build tooling
- **UI Library**: shadcn/ui components built on Radix UI primitives for accessibility and consistency
- **Styling**: Tailwind CSS with CSS variables for theming support (light/dark modes)
- **State Management**: React Query (@tanstack/react-query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation via @hookform/resolvers

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful endpoints for food data retrieval
- **Data Storage**: Currently using in-memory storage with hardcoded food items (MemStorage class)
- **Development Setup**: tsx for TypeScript execution in development, esbuild for production builds

### Database & Data Layer
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Database**: PostgreSQL via Neon Database (@neondatabase/serverless)
- **Schema Management**: Drizzle migrations with shared schema definitions
- **Validation**: Zod schemas for runtime type checking and validation

### Key Design Patterns
- **Shared Types**: Common TypeScript interfaces and Zod schemas in `/shared` directory
- **Component Architecture**: Reusable UI components with consistent prop interfaces
- **Query Management**: Centralized API request handling with error boundaries
- **Responsive Design**: Mobile-first approach with responsive breakpoints

### Development Tooling
- **Build System**: Vite for fast development and optimized production builds
- **Type Checking**: Strict TypeScript configuration with path mapping
- **Code Quality**: ESLint configuration for code consistency
- **Hot Reload**: Vite HMR for rapid development cycles

## External Dependencies

### UI & Styling
- **Radix UI**: Accessible component primitives (@radix-ui/react-*)
- **Tailwind CSS**: Utility-first CSS framework with PostCSS processing
- **Lucide React**: Icon library for consistent iconography
- **class-variance-authority**: Type-safe variant handling for components

### Data & State Management
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management and validation
- **Zod**: Schema validation for runtime type safety
- **date-fns**: Date manipulation utilities

### Database & Backend
- **Neon Database**: Serverless PostgreSQL database hosting
- **Drizzle ORM**: Type-safe database ORM with migration support
- **Express.js**: Web application framework for Node.js

### Development & Build Tools
- **Vite**: Build tool and development server
- **esbuild**: Fast JavaScript bundler for production
- **tsx**: TypeScript execution for Node.js development
- **Replit Plugins**: Development enhancement tools for Replit environment