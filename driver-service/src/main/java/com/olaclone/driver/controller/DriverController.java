package com.olaclone.driver.controller;


import com.olaclone.driver.dto.request.DriverLocationRequest;
import com.olaclone.driver.dto.request.DriverRegisterRequest;
import com.olaclone.driver.dto.response.ApiResponse;
import com.olaclone.driver.dto.response.DriverResponse;
import com.olaclone.driver.model.DriverProfile;
import com.olaclone.driver.service.DriverService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/drivers")
@RequiredArgsConstructor
public class DriverController {
    @Autowired
    private DriverService driverService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<DriverResponse>> register(
            @Valid @RequestBody DriverRegisterRequest request) {

        DriverResponse driverResponse = driverService.register(request);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Driver registered successfully",
                        driverResponse
                )
        );
    }

    @PutMapping("/availability/{userId}")
    public ResponseEntity<DriverProfile> toggleAvailability(
            @PathVariable Long userId) {
        return ResponseEntity.ok(driverService.toggleAvailability(userId));
    }

    @PutMapping("/location/{userId}")
    public ResponseEntity<DriverProfile> updateLocation(
            @PathVariable Long userId,
            @RequestBody DriverLocationRequest request) {
        return ResponseEntity.ok(driverService.updateLocation(userId, request));
    }

    @GetMapping("/available")
    public ResponseEntity<List<DriverProfile>> getAvailableDrivers() {
        return ResponseEntity.ok(driverService.getAvailableDrivers());
    }

}
