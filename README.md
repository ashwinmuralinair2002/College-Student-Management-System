# College Student Management System

A full-stack web application for managing college student records and administrative workflows. It provides separate dashboards for administrators and students, allowing students to register and manage their profiles while administrators can approve registrations, manage student records, manage academic branches, and monitor activities through audit logs.

## Tech Stack

**Frontend:** React, TypeScript, Vite, Bootstrap, React Router DOM, Axios, React Hook Form, Zod.

**Backend:** Node.js, Express.js, TypeScript, Sequelize, Mongoose, JWT, bcrypt, Zod.

**Databases:** PostgreSQL, MongoDB.

## Architecture & Implementation

- Built using Clean Architecture principles and SOLID design principles.
- Follows a layered architecture with Controllers, Services, and Repositories.
- Uses Repository Pattern and Dependency Injection.
- PostgreSQL manages core application data, while MongoDB is used for audit logging.
- Implements JWT authentication with HTTP-only cookies and refresh token rotation.
- Uses role-based access control to separate Admin and Student permissions.
- Implements request validation using Zod.

## Key Features

- Student registration and admin approval.
- Student profile and record management.
- Branch creation and management.
- Student search, filtering, and pagination.
- Student account suspension and reactivation.
- Activity tracking through audit logs.
- Separate Admin and Student dashboards.
