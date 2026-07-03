package com.olaclone.driver.service;

import com.olaclone.driver.dto.request.DriverLocationRequest;
import com.olaclone.driver.dto.request.DriverRegisterRequest;
import com.olaclone.driver.dto.response.DriverResponse;
import com.olaclone.driver.model.DriverProfile;
import com.olaclone.driver.repository.DriverRepository;
import com.olaclone.driver.utils.JwtUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DriverService {
    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private JwtUtils jwtUtils;

    public DriverResponse register(DriverRegisterRequest request) {

        DriverProfile profile = new DriverProfile();
        profile.setUserId(request.getUserId());
        profile.setVehicleNumber(request.getVehicleNumber());
        profile.setVehicleType(request.getVehicleType());
        profile.setLatitude(request.getLatitude());
        profile.setLongitude(request.getLongitude());

        DriverProfile savedProfile = driverRepository.save(profile);

        DriverResponse response = new DriverResponse();
        response.setUserId(savedProfile.getUserId());
        response.setVehicleNumber(savedProfile.getVehicleNumber());
        response.setVehicleType(savedProfile.getVehicleType());
        response.setAvailable(savedProfile.isAvailable());
        response.setLatitude(savedProfile.getLatitude());
        response.setLongitude(savedProfile.getLongitude());
        response.setRating(savedProfile.getRating());

        return response;
    }

    public DriverProfile toggleAvailability(Long userId){
        DriverProfile driverProfile = driverRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Driver not Found"));

        driverProfile.setAvailable(!driverProfile.isAvailable());
        return driverRepository.save(driverProfile);
    }

    public DriverProfile updateLocation(Long userId, DriverLocationRequest request){
        DriverProfile driverProfile = driverRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Driver not Found"));
        driverProfile.setLatitude(request.getLatitude());
        driverProfile.setLongitude(request.getLongitude());
        return driverRepository.save(driverProfile);
    }

    public List<DriverProfile> getAvailableDrivers(){
        return driverRepository.findByAvailableTrue();
    }

    public DriverProfile findNearestDriver(Double riderLat, Double riderLong) {
        List<DriverProfile> availableDrivers = driverRepository.findByAvailableTrue();
        return availableDrivers.stream()
                .filter(driver -> driver.getLatitude() != null && driver.getLongitude() != null).min(Comparator.comparingDouble(driver ->
                        calculateDistance(riderLat, riderLong, driver.getLatitude(), driver.getLongitude())))
                .orElseThrow(() -> new RuntimeException("No driver available nearby"));

    }

    private Double calculateDistance(Double lat1, Double lng1,
                                     Double lat2, Double lng2) {
        final int EARTH_RADIUS = 6371; // km

        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lng2 - lng1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1))
                * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLng / 2) * Math.sin(dLng / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return EARTH_RADIUS * c; // Distance in KM
    }
}

