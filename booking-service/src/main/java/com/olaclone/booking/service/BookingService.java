package com.olaclone.booking.service;

import com.olaclone.booking.dto.request.BookingRequest;
import com.olaclone.booking.enums.BookingStatus;
import com.olaclone.booking.model.Booking;
import com.olaclone.booking.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class BookingService {

    @Autowired
    private final BookingRepository bookingRepository;
    @Autowired
    private final KafkaProducerService kafkaProducerService;

    // Rider ride request karta hai
    public Booking requestRide(BookingRequest request) {
        Booking booking = new Booking();
        booking.setRiderId(request.getRiderId());
        booking.setPickupLocation(request.getPickupLocation());
        booking.setDropLocation(request.getDropLocation());
        booking.setPickupLat(request.getPickupLat());
        booking.setPickupLng(request.getPickupLng());
        booking.setStatus(BookingStatus.REQUESTED);

        Booking saved = bookingRepository.save(booking);

        // Kafka pe publish karo
        kafkaProducerService.publishRideRequested(saved);

        return saved;
    }

    // Driver assign hone ke baad status update
    public Booking confirmBooking(Long bookingId, Long driverId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        booking.setDriverId(driverId);
        booking.setStatus(BookingStatus.CONFIRMED);
        return bookingRepository.save(booking);
    }

    // Ride complete
    public Booking completeRide(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        booking.setStatus(BookingStatus.COMPLETED);
        Booking saved = bookingRepository.save(booking);

        // Payment ke liye Kafka pe publish karo
        kafkaProducerService.publishRideCompleted(saved);

        return saved;
    }
}
