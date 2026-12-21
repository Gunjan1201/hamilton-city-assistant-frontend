# The Hammer

The Hammer is a resident-facing AI assistant for finding
information about City of Hamilton services.

## Technology

- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- FastAPI backend

## Local development

Install dependencies:

npm install

Create your environment file:

Copy-Item .env.example .env

Configure the backend URL in .env:

VITE_API_BASE_URL=http://127.0.0.1:8000

Start the frontend:

npm run dev

## Production

Build:

npm run build

Deploy the dist directory to Netlify.

Configure VITE_API_BASE_URL in Netlify with your
public HTTPS backend URL.

The backend must allow the deployed frontend origin
through its CORS configuration.