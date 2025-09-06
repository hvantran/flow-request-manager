# Flow Request Manager

A comprehensive application for creating and managing API flow requests with an intuitive Angular-based user interface.

## Overview

The Flow Request Manager provides a complete solution for:
- Creating complex API flow requests
- Managing request sequences and dependencies
- Testing and validating API flows
- Monitoring flow execution status
- Collaborative flow development

## Architecture

- **Backend**: Spring Boot application providing REST APIs
- **Frontend**: Angular application with responsive design
- **Database**: MongoDB for flow and request data storage
- **Message Queue**: Kafka for async processing

## Features

### UI Application Features
- **Dashboard**: Overview of all flow requests and statistics
- **Flow Creator**: Visual interface for creating API flow requests
- **Flow Editor**: Edit existing flows with real-time validation
- **Request Builder**: Intuitive form-based request configuration
- **JSON Editor**: Advanced JSON editing for complex payloads
- **Flow Execution**: Execute flows and monitor results
- **History Tracking**: View execution history and results

### Backend API Features
- RESTful API for flow management
- Flow execution engine
- Request validation
- Result storage and retrieval

## Getting Started

### Prerequisites
- Node.js 18+ (for UI)
- Java 21+ (for backend)
- Maven 3.6+
- MongoDB
- Apache Kafka

### Running the Application

#### Backend
```bash
cd flow-request-backend
mvn spring-boot:run
```

#### Frontend
```bash
cd flow-request-ui
npm install
npm start
```

The UI will be available at `http://localhost:4200`
The backend API will be available at `http://localhost:8085`

## UI Components

### Main Components
- **Dashboard**: `/dashboard` - Main overview page
- **Flow List**: `/flows` - List all flow requests
- **Create Flow**: `/create` - Create new flow requests
- **Edit Flow**: `/edit/:id` - Edit existing flows

### Flow Request Structure
Each flow request contains:
- Basic information (name, description, tags)
- Request configuration (method, URL, headers, body)
- Response validation rules
- Execution parameters
- Dependencies on other flows

## API Endpoints

- `GET /api/flows` - List all flows
- `POST /api/flows` - Create new flow
- `GET /api/flows/{id}` - Get flow by ID
- `PUT /api/flows/{id}` - Update flow
- `DELETE /api/flows/{id}` - Delete flow
- `POST /api/flows/{id}/execute` - Execute flow

## Development

### UI Development
The UI is built with Angular and uses modern web standards. Key features include:
- Responsive design
- Real-time validation
- JSON editing capabilities
- Flow visualization
- Execution monitoring
- Component-based architecture

### Key Components Created

1. **Dashboard Component** (`src/app/components/dashboard/`)
   - Overview of all flows and statistics
   - Quick action templates
   - Status distribution charts
   - Recent activity tracking

2. **Create Flow Component** (`src/app/components/create-flow/`)
   - Step-by-step flow creation wizard
   - Dynamic form validation
   - HTTP method selection
   - Authentication configuration
   - Response validation setup

3. **Flow List Component** (`src/app/components/flow-list/`)
   - Comprehensive flow management
   - Search and filtering capabilities
   - Bulk operations
   - Status management

4. **Flow Service** (`src/app/services/flow.service.ts`)
   - RESTful API integration
   - Flow CRUD operations
   - Execution management
   - Validation services

5. **Flow Models** (`src/app/models/flow.model.ts`)
   - TypeScript interfaces
   - Enum definitions
   - Type safety throughout the application

### Adding New Features
1. Create new components in `src/components/`
2. Add routes in `App.js`
3. Implement corresponding backend APIs
4. Update documentation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

A microservice application for managing flow-based request processing with Angular frontend and Spring Boot backend.

## Architecture

- **Backend**: Spring Boot application for flow processing and management
- **Frontend**: Angular application for UI and request flow management
- **Database**: MongoDB for flow and request data storage
- **Message Queue**: Kafka for async processing

## Services

- `flow-request-backend`: Spring Boot REST API service
- `flow-request-ui`: Angular frontend application

## Getting Started

### Prerequisites

- Java 21
- Node.js 18+
- MongoDB
- Apache Kafka

### Running the Application

1. Start the backend service:
   ```bash
   cd flow-request-backend
   mvn spring-boot:run
   ```

2. Start the frontend application:
   ```bash
   cd flow-request-ui
   npm start
   ```

## API Documentation

The API documentation is available at: `http://localhost:8085/flow-request-backend/swagger-ui.html`

## Features

- Flow definition and management
- Request processing through flows
- Real-time flow execution monitoring
- Request history and analytics
- Flow template management
