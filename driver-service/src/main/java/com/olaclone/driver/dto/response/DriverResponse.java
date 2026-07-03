package com.olaclone.driver.dto.response;

import lombok.Data;

@Data
public class DriverResponse {
    private Long userId;
    private String vehicleNumber;
    private String vehicleType;

    private boolean available;
    private Double latitude;
    private Double longitude;
    private Double rating;
}
