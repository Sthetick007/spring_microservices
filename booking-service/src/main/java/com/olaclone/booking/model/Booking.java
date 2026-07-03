package com.olaclone.booking.model;

import com.olaclone.booking.enums.BookingStatus;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@NoArgsConstructor
@Table(name = "bookings")
@Data
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long riderId;
    private Long driverId;

    private String pickupLocation;
    private String dropLocation;

    private Double pickupLat;
    private Double pickupLng;
    private Double dropLat;
    private Double dropLng;

    @Enumerated(EnumType.STRING)
    private BookingStatus status;
    // REQUESTED → CONFIRMED → STARTED → COMPLETED → CANCELLED

    private Double fare;
    private LocalDateTime createdAt = LocalDateTime.now();

    public void setStatus(BookingStatus bookingStatus) {
        this.status = bookingStatus;
    }
}
