# ThreatShield

ThreatShield is a robust web application designed to help users identify and analyze potential cyber threats such as phishing, scams, and malicious links using advanced AI analysis.

## Features

- **AI Threat Analyzer**: Upload screenshots, paste links, or describe suspicious activity to receive an instant risk assessment.
- **Reporting System**: Submit actionable threats directly to simulated "Cyber Authorities."
- **Dashboard**: Track the status of your reported threats over time.
- **Cyber Education**: Interactive modules to learn about phishing, malware, and social engineering.

---

## 🚀 How to Run the Project Locally

If you're cloning this project, follow the steps below to get the full-stack application running on your own device.

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed on your machine.
You will also need your own API keys for:

- [Firebase](https://firebase.google.com/) (For Authentication and Realtime Database)
- [Groq](https://console.groq.com/) (For the AI Threat Analysis engine)

### 1. Clone the Repository

```bash
git clone https://github.com/Saigayathri2004/ThreatShield.git
cd ThreatShield
```

### 2. Set Up the Backend

The backend handles the AI analysis and mock REST routes.

```bash
cd backend
npm install
```

**Configure Backend Environment Variables:**
Create a `.env` file inside the `backend/` folder and add your Groq API key:

```env
PORT=5000
GROQ_API_KEY=your_groq_api_key_here
```

**Start the Backend Server:**

```bash
npm run dev
```

### 3. Set Up the Frontend

The frontend is a React application built with Vite. Open a **new terminal tab/window**, navigate back to the root project folder, and then go into the frontend:

```bash
cd frontend
npm install
```

**Configure Frontend Environment Variables:**
You need to connect the frontend to your own Firebase project. Check `frontend/src/firebase.js` to see what variables are expected, or simply create a `.env` file in the `frontend/` folder matching your Firebase config:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_DATABASE_URL=your_database_url
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

**Start the Frontend Server:**

```bash
npm run dev
```

### 4. Open the App

Once both servers are running, the frontend should be accessible at:
👉 **[http://localhost:5173](http://localhost:5173)**

---

## Troubleshooting

- **"Port 5000 is already in use"**: Make sure you don't have another instance of the backend server running. You can kill the Node process in your task manager or use a different port in your `backend/.env`.
- **Firebase Errors**: Ensure your Firebase Realtime Database rules are set to allow authenticated reads and writes (or public during testing).
- **AI Always Returns Mock Data**: If the AI analyzer is returning static mock data, double-check that your `GROQ_API_KEY` is correct in `backend/.env` and that your backend server was restarted after adding it.
