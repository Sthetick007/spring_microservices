package com.olaclone.booking.service;

import com.olaclone.booking.model.Booking;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class KafkaProducerService {

    @Autowired
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public void publishRideRequested(Booking booking) {
        kafkaTemplate.send("ride-requested", booking);
        System.out.println("📤 Kafka: ride-requested published → " + booking.getId());
    }

    public void publishRideCompleted(Booking booking) {
        kafkaTemplate.send("ride-completed", booking);
        System.out.println("📤 Kafka: ride-completed published → " + booking.getId());
    }
}