package com.olaclone.booking.repository;

import com.olaclone.booking.enums.BookingStatus;
import com.olaclone.booking.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;


public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByRiderId(Long riderId);

    List<Booking> findByDriverId(Long driverId);

    List<Booking> findByStatus(BookingStatus status);
}
