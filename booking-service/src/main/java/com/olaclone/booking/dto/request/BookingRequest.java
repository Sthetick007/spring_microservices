package com.olaclone.booking.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BookingRequest {
    @NotNull
    private Long riderId;
    @NotBlank
    private String pickupLocation;
    @NotBlank
    private String dropLocation;
    private Double pickupLat;
    private Double pickupLng;
}