git clone https://github.com/pathanrasheedkhan/SDE-Assesment.git
cd SDE-Assesment

backend
cd backend
npm install express cors dotenv mongoose openai

frontend
cd ../frontend
npm install


Create a .env file in the backend 
MONGOURI=your_mongodb_connection_string
OPENAI_API_KEY=your_openai_api_key
PORT=5000


cd backend
npm run dev

cd frontend
npm run dev


SDE-Assesment
 ├── backend/       # Node.js + Express + MongoDB + OpenAI API
 ├── frontend/      # React + Vite + Tailwind UI
 └── README.md

