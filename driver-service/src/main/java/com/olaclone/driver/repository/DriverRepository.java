package com.olaclone.driver.repository;

import com.olaclone.driver.model.DriverProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;


public interface DriverRepository  extends JpaRepository<DriverProfile, Long> {

    List<DriverProfile> findByAvailableTrue();
    Optional<DriverProfile> findByUserId(Long userId);
}
