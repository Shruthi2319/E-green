# E-Green 🌱

A full-stack web application for an online plant and gardening e-commerce platform.

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MySQL

## Features

- User authentication (login/signup with JWT)
- Plant category browsing (Indoor, Outdoor, Succulents, etc.)
- Shopping cart with persistent sessions
- Wishlist functionality
- Checkout and order management
- User profile with order history

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file with the following variables:
   ```
   PORT=3000
   DB_HOST=localhost
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   DB_NAME=egreen_db
   JWT_SECRET=your_jwt_secret
   ```
4. Set up the MySQL database using `DATABASE_GUIDE.md`
5. Start the server:
   ```bash
   node server.js
   ```

## License

ISC
"# E-green" 
