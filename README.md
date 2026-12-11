# Backend server setup

## Requirements

- Node.js and npm
- MongoDB running locally (the default connection is `mongodb://127.0.0.1:27017/we2`)

## Setup and run

1. Install dependencies:
   ```sh
   npm install
   ```
2. Create a `.env` file in the project root and set a strong JWT secret:
   ```env
   JWTSECRET=replace-with-a-long-random-secret
   ```
3. Start the development server:
   ```sh
   npm run dev
   ```

The HTTPS server uses `key.pem` and `cert.pem` from the project root and listens on port `443` by default. MongoDB URI and server port can be changed in `config/default.json`.

To compile and start the server instead, run `npm start`.

If your browser flags the backend as insecure despite cert.pem and key.pem and blocks the frontend, open https://localhost:443 once in your browser and trust the certificate. The connection should work afterward.
