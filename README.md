# Wanderlust

Wanderlust is a full-stack rental marketplace built with a separated frontend and backend. The project includes user authentication, property listings, property management, and booking functionality.

## Project Description

Wanderlust lets users sign up, log in, browse stays, list properties, and book stays using a simple full-stack architecture. The backend exposes REST APIs for auth, property management, and bookings, while the frontend uses vanilla HTML/CSS/JavaScript to consume those APIs and render the UI.

## Features

- User signup and login with JWT authentication
- Create, edit, and delete property listings
- Browse all available properties
- View property details in a modal
- Book properties with check-in/out dates and guest count
- View personal listings and bookings
- Simple image URL support with default category images

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB via Mongoose
- Authentication: JWT (JSON Web Tokens)
- Password hashing: bcryptjs
- CORS support: cors
- Environment config: dotenv

## Folder Structure

```
wanderlust/
  README.md
  backend/
    controllers/
      authController.js
      bookingController.js
      propertyController.js
    middleware/
      authMiddleware.js
    models/
      Booking.js
      Property.js
      User.js
    routes/
      authRoutes.js
      bookingRoutes.js
      propertyRoutes.js
    config/
      db.js
    package.json
    server.js
    .env.example
  frontend/
    .env
    add-property.html
    index.html
    login.html
    my-bookings.html
    my-properties.html
    script.js
    style.css
```

## Setup Commands

### Backend

1. Open a terminal in `wanderlust/backend`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm run dev
   ```

### Frontend

- Open `wanderlust/frontend/index.html` in your browser.
- Or use a static file server extension / tool if you prefer.

## Environment Variables

Create a `.env` file inside `wanderlust/backend` using the values below:

```env
MONGO_URI=mongodb://localhost:27017/wanderlust
JWT_SECRET=your_jwt_secret_here
```

Create a `.env` file inside `wanderlust/frontend` using the backend API URL:

```env
API_URL=http://localhost:5000/api
```

## API Routes

### Authentication

- `POST /api/auth/signup`
  - Request body: `{ firstName, lastName, email, password }`
  - Response: `token`, `user`

- `POST /api/auth/login`
  - Request body: `{ email, password }`
  - Response: `token`, `user`

- `GET /api/auth/me`
  - Protected route
  - Returns the authenticated user profile

### Properties

- `GET /api/properties`
  - Returns all properties

- `GET /api/properties/:id`
  - Returns property details by ID

- `GET /api/properties/my/listings`
  - Protected route
  - Returns properties owned by the logged-in user

- `POST /api/properties`
  - Protected route
  - Request body: `{ title, category, location, price, guests, amenities, desc, img }`

- `PUT /api/properties/:id`
  - Protected route
  - Updates an existing property

- `DELETE /api/properties/:id`
  - Protected route
  - Deletes a property owned by the logged-in user

### Bookings

- `POST /api/bookings`
  - Protected route
  - Request body: `{ propertyId, checkIn, checkOut, guests }`

- `GET /api/bookings/my`
  - Protected route
  - Returns bookings for the logged-in user

## Future Improvements

- Add file upload support for property images (Cloudinary / multer)
- Add search by date and location filters
- Add booking cancellation and booking history details
- Improve UI responsiveness and animations
- Add pagination and property categories
- Add email notifications for bookings

---

Built with a clean separation between frontend and backend for fast prototyping and easy extension.
