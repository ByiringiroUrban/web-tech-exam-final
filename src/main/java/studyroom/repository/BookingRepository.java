package studyroom.repository;

import studyroom.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.room.id = :roomId AND b.released = false")
    boolean existsActiveBookingForRoom(@Param("roomId") Long roomId);

    @Modifying
    @Query("DELETE FROM Booking b WHERE b.room.id = :roomId")
    void deleteAllByRoomId(@Param("roomId") Long roomId);
}
