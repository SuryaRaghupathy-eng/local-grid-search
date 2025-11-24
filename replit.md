# Local Search Grid Mapping Application

## Overview

This is a geospatial analysis tool for mapping and analyzing local search presence across geographic areas. The application allows users to create customizable grid overlays on interactive maps, geocode addresses, and visualize location-based data. It's designed for professionals who need to analyze geographic coverage patterns, plan service areas, or evaluate local search visibility across specific regions.

The application uses a modern full-stack architecture with React on the frontend, Express on the backend, and interactive mapping capabilities powered by Leaflet.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool and development server.

**UI Component System**: shadcn/ui components built on Radix UI primitives, following Material Design 3 principles. The design emphasizes spatial clarity, efficient workflows, and professional precision for data-intensive geospatial work.

**Styling**: Tailwind CSS with custom theming defined through CSS variables. Uses the "new-york" style variant from shadcn/ui with a neutral base color palette. Typography leverages Google Fonts (Roboto for interface, Roboto Mono for numerical data).

**State Management**: TanStack Query (React Query) for server state management with aggressive caching (staleTime: Infinity) to minimize unnecessary refetches. Local component state managed with React hooks.

**Routing**: wouter for lightweight client-side routing.

**Map Integration**: Leaflet library with react-leaflet bindings for interactive map rendering and geographic visualization.

**Layout Strategy**: Full viewport design (no main scrolling) with a fixed-width sidebar (360px) and flexible map canvas. The sidebar uses internal scrolling with collapsible accordion sections for space efficiency.

**Form Handling**: React Hook Form with Zod for schema validation, integrated through @hookform/resolvers.

### Backend Architecture

**Runtime**: Node.js with TypeScript using ESM module system.

**Framework**: Express.js with minimal middleware (JSON parsing, URL encoding).

**Development vs Production**: Separate entry points (index-dev.ts and index-prod.ts). Development mode integrates Vite middleware for HMR and module transformation. Production serves pre-built static assets from the dist/public directory.

**API Design**: RESTful endpoints under `/api` prefix:
- POST `/api/geocode` - Address to coordinates conversion
- GET `/api/grids` - Retrieve all grid configurations
- GET `/api/grids/:id` - Retrieve specific grid configuration
- POST `/api/grids` - Create new grid configuration
- PATCH `/api/grids/:id` - Update existing grid configuration
- DELETE `/api/grids/:id` - Remove grid configuration

**Storage Layer**: Abstracted through an IStorage interface with an in-memory implementation (MemStorage). The interface supports CRUD operations for grid configurations, making it straightforward to swap storage backends (e.g., database) without changing business logic.

**Grid Generation**: Shared utility functions (in `shared/utils.ts`) handle the mathematical conversion from center point, spacing, and grid dimensions to individual grid point coordinates. This logic is shared between client and server to ensure consistency.

### Data Storage Solutions

**Current Implementation**: In-memory storage using JavaScript Maps, suitable for development and single-server deployments. Data does not persist across server restarts.

**Database Configuration**: Drizzle ORM configured for PostgreSQL with schema defined in `shared/schema.ts`. Migration files output to `./migrations` directory. The application includes database connection setup through Neon serverless driver, indicating intention to use PostgreSQL in production.

**Schema Design**: Grid configurations store center location (address, lat/lng), grid parameters (spacing, unit, template), and individual grid points with their coordinates and selection state. Each configuration includes an auto-generated UUID and creation timestamp.

**Data Validation**: Zod schemas enforce type safety and validation at both API boundaries and within the application. Drizzle-zod integration bridges database schemas with validation schemas.

### Authentication and Authorization

**Current State**: No authentication or authorization implemented. The application is designed as a single-user tool or trusted internal application.

**Session Infrastructure**: Package dependencies include `connect-pg-simple` for PostgreSQL-backed session storage, suggesting planned future implementation of session-based authentication.

### External Dependencies

**Geocoding Service**: OpenStreetMap Nominatim API for free address-to-coordinates conversion without requiring API keys. Uses proper User-Agent headers ("LocalSearchGrid/1.0") as required by Nominatim usage policy.

**Mapping Tiles**: Leaflet map component requires tile layer configuration (not visible in provided code but standard practice uses OpenStreetMap tiles or similar).

**Third-Party Libraries**:
- **Leaflet**: Open-source mapping library for interactive maps
- **@neondatabase/serverless**: Serverless PostgreSQL driver for edge/serverless environments
- **Radix UI**: Headless UI components (@radix-ui/* packages) providing accessible primitives
- **TanStack Query**: Async state management for data fetching and caching
- **React Hook Form**: Performant form state management with validation
- **Zod**: Schema validation library
- **Drizzle ORM**: Type-safe SQL query builder and ORM

**Development Tools**: Replit-specific plugins for error overlays, cartographer, and dev banners (conditionally loaded in non-production environments).

**Font Hosting**: Google Fonts CDN for Roboto and Roboto Mono font families.

**CSS Processing**: PostCSS with Tailwind CSS and Autoprefixer plugins.