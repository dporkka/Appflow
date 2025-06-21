# AutoFlow - Workflow Automation Platform

## Overview

AutoFlow is a visual workflow automation platform that allows users to create, design, and execute automated workflows through a drag-and-drop interface. The application combines natural language processing with a node-based visual editor to make workflow automation accessible and intuitive.

## System Architecture

The application follows a full-stack TypeScript architecture with clear separation between client and server concerns:

- **Frontend**: React-based SPA with ReactFlow for visual workflow editing
- **Backend**: Express.js REST API with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **UI Framework**: shadcn/ui components with Tailwind CSS
- **Development**: Vite for build tooling and hot reload

## Key Components

### Frontend Architecture

- **React + TypeScript**: Main application framework
- **ReactFlow**: Visual node-based workflow editor
- **shadcn/ui**: Modern component library with Radix UI primitives
- **TanStack Query**: Server state management and caching
- **Wouter**: Lightweight client-side routing
- **Tailwind CSS**: Utility-first styling

### Backend Architecture

- **Express.js**: REST API server
- **Drizzle ORM**: Type-safe database interactions
- **PostgreSQL**: Primary database using Neon serverless
- **OpenAI Integration**: Natural language to workflow generation
- **Memory Storage**: Development-friendly in-memory data layer

### Database Schema

The application uses four main entities:
- **Users**: Authentication and user management
- **Projects**: Workflow organization containers
- **Workflows**: Visual workflow definitions with nodes and edges
- **Workflow Executions**: Runtime execution tracking and logs

### Node Types

The workflow system supports several node categories:
- **Triggers**: Webhook, Schedule
- **Actions**: Email, HTTP requests, Database operations
- **Logic**: Conditions, Delays

## Data Flow

1. **Workflow Creation**: Users create workflows either through drag-and-drop or natural language descriptions
2. **Visual Editing**: ReactFlow provides the canvas for connecting nodes and defining workflow logic
3. **Configuration**: Property panels allow detailed node configuration
4. **Execution**: Workflows can be triggered manually or through scheduled/webhook events
5. **Monitoring**: Execution history and logs provide runtime visibility

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless database connectivity
- **drizzle-orm**: Type-safe ORM with schema validation
- **reactflow**: Visual workflow editor with drag-and-drop capabilities
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI primitives
- **OpenAI**: Natural language processing for workflow generation

### Development Tools
- **Vite**: Build tool with hot module replacement
- **TypeScript**: Type safety across the stack
- **Tailwind CSS**: Utility-first CSS framework
- **ESBuild**: Fast bundling for production

## Deployment Strategy

The application is configured for Replit deployment with:
- **Development**: `npm run dev` starts both client and server with hot reload
- **Production Build**: Vite builds the client, ESBuild bundles the server
- **Database**: PostgreSQL module automatically provisions Neon database
- **Environment**: All necessary environment variables handled through Replit secrets

The build process creates a unified distribution with the client built to `dist/public` and server bundled to `dist/index.js`, enabling single-command deployment.

## User Preferences

Preferred communication style: Simple, everyday language.

## Changelog

Changelog:
- June 21, 2025. Initial setup