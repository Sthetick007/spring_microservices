package com.olaclone.driver.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;


@Data
public class DriverRegisterRequest {
    @NotNull
    private Long userId;

    @NotBlank
    private String vehicleNumber;

    @NotBlank
    private String vehicleType;

    private boolean available;
    private Double latitude;
    private Double longitude;

}
