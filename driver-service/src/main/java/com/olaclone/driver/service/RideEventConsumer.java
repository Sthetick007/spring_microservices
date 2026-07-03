package com.olaclone.driver.service;

import com.olaclone.driver.event.BookingEvent;
import com.olaclone.driver.event.DriverAssignedEvent;
import com.olaclone.driver.model.DriverProfile;
import com.olaclone.driver.repository.DriverRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RideEventConsumer {
    @Autowired
    private DriverService driverService;

    @Autowired
    private DriverRepository driverRepository;

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public void handleRideRequested(BookingEvent booking){
        System.out.println("📥 Ride request aaya: " + booking.getBookingId());

        DriverProfile nearest = driverService.findNearestDriver(booking.getPickupLat(),booking.getPickupLng());
        nearest.setAvailable(false);
        driverRepository.save(nearest);

        DriverAssignedEvent event = new DriverAssignedEvent();
        event.setBookingId(booking.getBookingId());
        event.setDriverId(nearest.getId());

        kafkaTemplate.send("driver-assigned", event);
    }
}
