package com.olaclone.driver.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingEvent {
    private Long bookingId;
    private Long riderId;
    private Double pickupLat;
    private Double pickupLng;
    private String pickupLocation;
    private String dropLocation;
}
