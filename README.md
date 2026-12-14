# ParkEase 🚗

A full-stack MERN application that lets drivers find and reserve parking slots online.

## Problem
Drivers lose time searching for free parking. ParkEase shows which slots are free and lets them reserve one in advance.

## Features
- Secure register and login (hashed passwords, JWT)
- Search and filter slots by number, vehicle type, floor and status
- Book a slot for a car or bike
- View and cancel your bookings
- Input validation and consistent error messages

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React, Vite, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |

## Architecture
React UI → Express routes → validators → controllers → Mongoose models → MongoDB

Booking and cancellation use **MongoDB transactions**, so the booking and the slot status change together or not at all. A slot is reserved only if it is still Available, which prevents double booking.

## Project Structure
```
backend/
  src/      config, controllers, middlewares, models, routes, validators, utils
  scripts/  seed.js
  tests/
frontend/
  src/      api, components, context, pages, styles
```

## API
| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Create driver account |
| POST | /api/auth/login | Log in |
| GET | /api/slots | List and filter slots |
| POST, PATCH, DELETE | /api/slots | Manage slots (admin) |
| POST | /api/bookings | Book a slot (driver) |
| GET | /api/bookings/me | My bookings |
| PATCH | /api/bookings/:id/cancel | Cancel a reserved booking |

## Setup
You need Node.js and a MongoDB Atlas cluster.

**Backend**
```
cd parkEase/backend
npm install
```
Copy `.env.example` to `.env`, fill in the values, then:
```
node scripts/seed.js
npm run dev
```

**Frontend** (new terminal)
```
cd parkEase/frontend
npm install
```
Create `frontend/.env` containing `VITE_USE_MOCK=false`, then:
```
npm run dev
```
Open http://localhost:5173

## Testing
Manually tested: register, login, view slots, book, view bookings, cancel.


## Code review
 I asked Code0 to review bookingController.js. It said `booking` was an array, so `populate` would fail. I checked and found that `[booking]` takes the first item from the array, and booking works in the app. Outcome: no change needed.

 ## Understanding the integration
  I asked Code0 how bookingApi.js connects to the backend. I compared its answer with bookingApi.js and routes/bookings.js. The book, my bookings and cancel routes were correct. It was wrong about entry/exit routes existing and about what slotId holds. Outcome: I noted admin booking routes as not built yet.

## Screenshots
![Login](parkEase/screenshots/login.png)
![Find Parking](parkEase/screenshots/slots.png)
![My Bookings](parkEase/screenshots/bookings.png)

## AI Development Experience

### Code0
1. **Planning the booking APIs:** Code0 wrote a plan for the booking endpoints, transactions and test cases. I checked it and saw the steps did not check for a missing slot or a wrong vehicle type. Outcome: both checks were added to the controller.

### Other AI help
The booking validator, controller, routes and some integration fixes were written with help from Claude.

## Known Limitations
- Admin booking management (entry, exit, fees, statistics) has no backend yet
- Booking APIs have no automated tests yet
- The free AI models used with Code0 often returned errors during development