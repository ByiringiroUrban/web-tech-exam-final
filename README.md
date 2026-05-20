
# Names : Byiringiro urbain Bobola 
# ID: 27150

# Student Study Room Booking System



## Database Setup


Tables (`rooms`, `bookings`) 

---

## How to Run

### 1. Start the backend

Open a terminal in the project root (`Auth`):

```bash
# Windows
.\mvnw.cmd spring-boot:run

# macOS / Linux
./mvnw spring-boot:run
```

- API base URL: **http://localhost:8080**
- Stop with `Ctrl + C`
- **Restart the backend** after any Java code change (otherwise new endpoints like `DELETE` may return `405 Method Not Allowed`).

### 2. Start the frontend

Open a **second** terminal:

```bash
cd frontend
npm install
npm run dev
```

- App URL: **http://localhost:5173**

### 3. Use the application

1. Open http://localhost:5173
2. Add and manage rooms (CRUD).
3. Go to **Bookings** to create bookings, cancel, or release rooms.

---

## Project Structure

```
Auth/
├── src/main/java/studyroom/
│   ├── Application.java
│   ├── controller/   
│   ├── model/       
│   └── repository/    
├── src/main/resources/
│   └── application.properties
├── frontend/
│   └── src/
│       ├── pages/   
│       └── components/ 
└── pom.xml
```

---

## Data Models

### Room


### Booking

---

## API Endpoints

Base URL: `http://localhost:8080`

All requests and responses use **JSON**.  
Errors return: `{ "message": "Error description" }`

---

### Room Endpoints — `/api/rooms`

#### Get all rooms

```
GET /api/rooms
```

**Response `200`:** Array of room objects.

```json
[
  {
    "id": 1,
    "name": "Library Room",
    "capacity": 20,
    "location": "AUCA",
    "availability": true
  }
]
```

---

#### Get room by ID

```
GET /api/rooms/{id}
```
---

#### Create room

```
POST /api/rooms
```

**Request body:**

```json
{
  "name": "Library Room ",
  "capacity": 20,
  "location": "AUCA",
  "availability": true
}
```


---

#### Update room

```
PUT /api/rooms/{id}
```

**Request body** (fields to update):

```json
{
  "name": "Library Room ",
  "capacity": 25,
  "location": "AUCA",
  "availability": false
}
```

---

#### Delete room

```
DELETE /api/rooms/{id}
```

---

### Booking Endpoints — `/api/bookings`

#### Get all bookings

```
GET /api/bookings
```

**Response `200`:** Array of booking objects (includes nested `room`).

```json
[
  {
    "id": 1,
    "studentName": "Urban Bobola",
    "studentId": "27150",
    "room": {
      "id": 1,
      "name": "Library Room ",
      "capacity": 20,
      "location": "AUCA",
      "availability": false
    },
    "bookingDate": "2026-05-20",
    "released": false
  }
]
```

---

#### Create booking

```
POST /api/bookings
```

**Request body:**

```json
{
  "studentName": "Urban Bobola",
  "studentId": "27150",
  "roomId": 1,
  "bookingDate": "2026-05-20"
}
```

---

#### Release booking 

```
PUT /api/bookings/release/{id}
```

---

#### Cancel / delete booking

```
DELETE /api/bookings/{id}
```

---

## Example API Calls (curl)

```bash
# List rooms
curl http://localhost:8080/api/rooms

# Create room
curl -X POST http://localhost:8080/api/rooms 
 

# Create booking
curl -X POST http://localhost:8080/api/bookings 


# Release booking
curl -X PUT http://localhost:8080/api/bookings/release/1

# Delete booking
curl -X DELETE http://localhost:8080/api/bookings/1

# Delete room
curl -X DELETE http://localhost:8080/api/rooms/1

```


some screenshoot images

![Database rooms screenshot](<screenshoots/Screenshot 2026-05-18 185405.png>)
![Database rooms screenshot](<screenshoots/Screenshot 2026-05-18 185435.png>)
![Database rooms screenshot](<screenshoots/Screenshot 2026-05-18 185458.png>)
![Database rooms screenshot](<screenshoots/Screenshot 2026-05-18 185511.png>)


