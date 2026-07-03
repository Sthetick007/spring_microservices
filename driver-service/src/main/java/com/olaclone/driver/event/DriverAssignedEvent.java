package com.olaclone.driver.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DriverAssignedEvent {
    private Long bookingId;
    private Long driverId;
    private String driverName;
    private String vehicleNumber;
    private String vehicleType;
}
