# Website Preview Dashboard

## Overview

This is a React-based website preview dashboard application that allows users to monitor multiple websites in a grid layout. Users can add up to 20 preview boxes, each displaying a website with configurable refresh intervals. The application features real-time monitoring, error handling, and dashboard customization options including different grid layouts and import/export functionality for settings.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for type safety and modern React features
- **Vite** as the build tool and development server for fast development experience
- **Wouter** for lightweight client-side routing instead of React Router
- **TanStack Query (React Query)** for server state management and caching
- **Tailwind CSS** with custom CSS variables for consistent theming
- **shadcn/ui** component library built on Radix UI primitives for accessible, customizable components

### Backend Architecture
- **Express.js** server with TypeScript support for API endpoints
- **In-memory storage** implementation using a Map-based storage class for development
- **Modular route registration** system for organizing API endpoints
- **Custom middleware** for request logging and error handling
- **Development/production** environment configuration with different build processes

### Data Storage
- **Browser localStorage** for persisting dashboard settings and preview box configurations
- **Memory-based storage interface** on the server side with prepared CRUD operations
- **Drizzle ORM** configured for PostgreSQL with schema definitions (ready for database integration)
- **Migration system** set up through Drizzle Kit for database schema management

### State Management
- **Custom React hooks** for managing preview box state, dashboard settings, and local storage persistence
- **TanStack Query** for server state caching and synchronization
- **Local component state** for UI interactions and form handling
- **Zustand-like pattern** in custom hooks for complex state logic

### UI/UX Design Patterns
- **Responsive grid system** with configurable layouts (auto, 2x2, 3x3, 2x5)
- **Component composition** using shadcn/ui for consistent design language
- **Dark theme** with CSS custom properties for theming
- **Toast notifications** for user feedback using Radix UI Toast primitives
- **Form validation** with React Hook Form and Zod schema validation

### Development Tools
- **TypeScript** configuration with path mapping for clean imports
- **ESLint and Prettier** for code quality and formatting
- **Vite plugins** for development enhancement including error overlay and cartographer
- **PostCSS** with Tailwind CSS for utility-first styling

## External Dependencies

### Core Framework Dependencies
- **React 18** - Frontend framework with hooks and modern features
- **Express.js** - Backend web framework for Node.js
- **TypeScript** - Type safety across frontend and backend
- **Vite** - Build tool and development server

### Database and ORM
- **Drizzle ORM** - Type-safe ORM for database operations
- **@neondatabase/serverless** - Serverless PostgreSQL driver
- **Drizzle Kit** - Database migration and introspection tool

### UI Component Libraries
- **Radix UI** - Unstyled, accessible UI primitives
- **shadcn/ui** - Pre-styled components built on Radix UI
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library for consistent iconography

### State Management and Data Fetching
- **TanStack React Query** - Server state management and caching
- **React Hook Form** - Form state management with minimal re-renders
- **Zod** - Schema validation for type-safe data parsing

### Routing and Navigation
- **Wouter** - Minimalist routing library for React

### Development and Build Tools
- **tsx** - TypeScript execution for Node.js development
- **esbuild** - Fast JavaScript bundler for production builds
- **PostCSS** - CSS processing with Tailwind CSS integration

### Utility Libraries
- **nanoid** - Secure URL-friendly unique ID generator
- **date-fns** - Date utility library for formatting and manipulation
- **clsx** - Utility for constructing className strings conditionally
- **class-variance-authority** - For creating variant-based component APIs