package com.olaclone.booking.controller;


import com.olaclone.booking.dto.request.BookingRequest;
import com.olaclone.booking.model.Booking;
import com.olaclone.booking.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    @Autowired
    private final BookingService bookingService;

    @PostMapping("/request")
    public ResponseEntity<Booking> requestRide(
            @Valid @RequestBody BookingRequest request) {
        return ResponseEntity.ok(bookingService.requestRide(request));
    }

    @PutMapping("/confirm/{bookingId}/{driverId}")
    public ResponseEntity<Booking> confirmBooking(
            @PathVariable Long bookingId,
            @PathVariable Long driverId) {
        return ResponseEntity.ok(bookingService.confirmBooking(bookingId, driverId));
    }

    @PutMapping("/complete/{bookingId}")
    public ResponseEntity<Booking> completeRide(
            @PathVariable Long bookingId) {
        return ResponseEntity.ok(bookingService.completeRide(bookingId));
    }
}
