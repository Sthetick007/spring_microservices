package com.olaclone.driver.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@NoArgsConstructor
@Table(name = "driver_profiles")
@Data
public class DriverProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private Long userId;

    private String vehicleNumber;
    private String vehicleType;

    private boolean available = false;
    private Double latitude;
    private Double longitude;
    private Double rating = 5.0;

    private LocalDateTime createdAt = LocalDateTime.now();
}
