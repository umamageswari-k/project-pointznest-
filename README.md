# PointzNest - Loyalty Point Management System

PointzNest is a comprehensive loyalty point management system designed for hotels and customers. It allows hotels to manage their loyalty programs, track customer participation, and provides customers with a dashboard to view and manage their points.

## Key Features

- **Hotel Owner Dashboard**: Manage hotel details, view customer feedback, and track loyalty program performance.
- **Customer Dashboard**: View accumulated points, transaction history, and manage personal profiles.
- **Feedback System**: Customers can provide feedback to hotels, and hotels can export this data for analysis.
- **Authentication**: Secure login and registration for both customers and hotel owners, including OTP-based verification.
- **Responsive Design**: A modern, responsive web interface built with Astro and tailored for various devices.

## Tech Stack

- **Frontend**: [Astro](https://astro.build/), HTML, CSS, JavaScript
- **Backend**: Node.js, TypeScript, [Express](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) (using Mongoose)
- **Utilities**: Nodemailer (Email), Twilio (SMS), concurrently (for development)

## Project Structure

```text
.
├── backend/            # Express server (TypeScript)
│   ├── src/            # Backend source code
│   │   ├── models/     # Mongoose models
│   │   ├── routes/     # API routes
│   │   └── index.ts    # Server entry point
│   └── package.json    # Backend dependencies
├── frontend/           # Astro frontend
│   ├── src/            # Frontend source code (pages, layouts)
│   └── package.json    # Frontend dependencies
├── package.json        # Root package.json (monorepo management)
└── README.md           # Project documentation
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- MongoDB (running locally or a connection string)

### Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/umamageswari-k/project-pointznest-.git
    cd project-pointznest-
    ```

2.  **Install all dependencies**:
    ```bash
    npm run install:all
    ```

3.  **Environment Setup**:
    Create a `.env` file in the `backend/` directory based on the following template:
    ```env
    PORT=7000
    MONGO_URI=mongodb://127.0.0.1:27017/pointznest
    EMAIL_USER=your-email@gmail.com
    EMAIL_PASS=your-app-password
    TWILIO_SID=your_twilio_sid
    TWILIO_AUTH_TOKEN=your_twilio_auth_token
    TWILIO_PHONE=your_twilio_phone_number
    ```

### Running the Application

To start both the frontend and backend in development mode:

```bash
npm run dev
```

- Frontend: [http://localhost:4321](http://localhost:4321) (by default for Astro)
- Backend API: [http://localhost:7000](http://localhost:7000)

## Available Scripts

- `npm run install:all`: Installs dependencies for root, frontend, and backend.
- `npm run dev`: Starts both frontend and backend concurrently.
- `npm run dev:frontend`: Starts only the Astro development server.
- `npm run dev:backend`: Starts only the backend Express server.

## License

This project is licensed under the ISC License.
