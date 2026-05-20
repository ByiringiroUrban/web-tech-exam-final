package studyroom.controller;

import studyroom.model.Booking;
import studyroom.model.Room;
import studyroom.repository.BookingRepository;
import studyroom.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private RoomRepository roomRepository;

    @GetMapping
    public List<Booking> getAll() {
        return bookingRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> body) {
        String studentName = (String) body.get("studentName");
        String studentId = (String) body.get("studentId");
        Object roomIdObj = body.get("roomId");
        String bookingDateStr = (String) body.get("bookingDate");

        if (studentName == null || studentName.isBlank()) {
            return badRequest("Student name is required");
        }
        if (studentId == null || studentId.isBlank()) {
            return badRequest("Student ID is required");
        }
        if (roomIdObj == null) {
            return badRequest("Room ID is required");
        }
        if (bookingDateStr == null || bookingDateStr.isBlank()) {
            return badRequest("Booking date is required");
        }

        Long roomId = Long.valueOf(roomIdObj.toString());
        Room room = roomRepository.findById(roomId).orElse(null);
        if (room == null) {
            return notFound("Room not found");
        }
        if (!room.isAvailability()) {
            return badRequest("Room is not available");
        }

        Booking booking = new Booking();
        booking.setStudentName(studentName);
        booking.setStudentId(studentId);
        booking.setRoom(room);
        booking.setBookingDate(LocalDate.parse(bookingDateStr));
        booking.setReleased(false);

        room.setAvailability(false);
        roomRepository.save(room);

        return ResponseEntity.ok(bookingRepository.save(booking));
    }

    @PutMapping("/release/{id}")
    public ResponseEntity<?> releaseByPath(@PathVariable Long id) {
        return release(id);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> release(@PathVariable Long id) {
        Booking booking = bookingRepository.findById(id).orElse(null);
        if (booking == null) {
            return notFound("Booking not found");
        }
        if (booking.isReleased()) {
            return badRequest("Booking is already released");
        }

        booking.setReleased(true);
        bookingRepository.save(booking);

        Room room = booking.getRoom();
        room.setAvailability(true);
        roomRepository.save(room);

        return ResponseEntity.ok(booking);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Booking booking = bookingRepository.findById(id).orElse(null);
        if (booking == null) {
            return notFound("Booking not found");
        }

        if (!booking.isReleased()) {
            Room room = booking.getRoom();
            room.setAvailability(true);
            roomRepository.save(room);
        }

        bookingRepository.delete(booking);
        return ResponseEntity.noContent().build();
    }

    private ResponseEntity<Map<String, String>> badRequest(String message) {
        Map<String, String> error = new HashMap<>();
        error.put("message", message);
        return ResponseEntity.badRequest().body(error);
    }

    private ResponseEntity<Map<String, String>> notFound(String message) {
        Map<String, String> error = new HashMap<>();
        error.put("message", message);
        return ResponseEntity.status(404).body(error);
    }
}
