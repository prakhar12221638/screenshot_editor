# Viva Preparation — Cloud Screenshot Editor

## System Design Summary
The system follows a two-tier architecture where the React-based client sends authenticated requests to an Express REST API. The backend enforces JWT-based security through middleware and persists users, captured images, and edit histories in MongoDB. Media artifacts are uploaded via Multer and streamed through Cloudinary, which also returns CDN-ready URLs for immediate preview. This separation allows independent scaling of the frontend (static assets) and backend (API + database) while keeping Cloudinary responsible for heavy lifting around image storage.

## Top 10 Viva Questions & Answers
1. **Q:** How do users authenticate with the system?  
   **A:** Users register and log in using email/password credentials. Passwords hash via bcrypt, and successful authentication returns a JWT stored on the frontend for protected API calls.

2. **Q:** What protects the backend routes?  
   **A:** A JWT-checking middleware (`protect`) verifies bearer tokens on every request that touches `/api/images` and `/api/auth/me`, rejecting unauthorized requests with HTTP 401.

3. **Q:** Why use MongoDB for this project?  
   **A:** MongoDB’s flexible JSON documents fit metadata-rich entities like images and edit histories, and its indexing allows fast retrieval of user-specific histories.

4. **Q:** How are uploads sent to Cloudinary?  
   **A:** Multer stores the uploaded bytes in memory, streamifier pipes them into Cloudinary’s `upload_stream`, and the backend saves resulting secure URLs along with metadata.

5. **Q:** How does the frontend manage authentication state?  
   **A:** The `useAuth` hook stores JWTs in localStorage, injects the token into Axios headers, and exposes login/signup/logout utilities to the entire app via context.

6. **Q:** How is edit history tracked?  
   **A:** Every save creates an `Image` document plus a corresponding `EditHistory` entry capturing actions and metadata, making it easy to audit previous captures.

7. **Q:** What technologies power the frontend UI?  
   **A:** React with Vite and hooks, `react-dropzone` for uploads, Axios for HTTP, and modern CSS (glass panels, gradients) for a professional look.

8. **Q:** How does the toolbar reflect editing actions?  
   **A:** Toolbar buttons toggle action tags recorded as metadata so the backend knows whether the user applied auto-crop, filters, annotations, or other operations.

9. **Q:** What environment files are needed?  
   **A:** `.env` files in the frontend and backend define `VITE_API_URL`, MongoDB URI, JWT secret, and Cloudinary credentials; the backend reads these at startup via dotenv.

10. **Q:** How would you extend this project with AI features?  
    **A:** Future scope includes integrating AI APIs for background removal or smart filters, where the backend could send the captured image to the AI service before storing the final result.
