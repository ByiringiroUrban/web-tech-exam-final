package studyroom.controller;

import studyroom.model.Room;
import studyroom.repository.BookingRepository;
import studyroom.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin(origins = "http://localhost:5173")
public class RoomController {

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @GetMapping
    public List<Room> getAll() {
        return roomRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        return roomRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> notFound("Room not found"));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Room room) {
        if (room.getName() == null || room.getName().isBlank()) {
            return badRequest("Room name is required");
        }
        room.setId(null);
        if (!room.isAvailability()) {
            room.setAvailability(true);
        }
        return ResponseEntity.ok(roomRepository.save(room));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Room updated) {
        Room room = roomRepository.findById(id).orElse(null);
        if (room == null) {
            return notFound("Room not found");
        }

        if (updated.getName() != null) {
            room.setName(updated.getName());
        }
        if (updated.getCapacity() != null) {
            room.setCapacity(updated.getCapacity());
        }
        if (updated.getLocation() != null) {
            room.setLocation(updated.getLocation());
        }
        room.setAvailability(updated.isAvailability());

        return ResponseEntity.ok(roomRepository.save(room));
    }

    @Transactional
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Room room = roomRepository.findById(id).orElse(null);
        if (room == null) {
            return notFound("Room not found");
        }
        if (bookingRepository.existsActiveBookingForRoom(id)) {
            return badRequest("Cannot delete room with an active booking. Release or cancel the booking first.");
        }
        bookingRepository.deleteAllByRoomId(id);
        roomRepository.delete(room);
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
