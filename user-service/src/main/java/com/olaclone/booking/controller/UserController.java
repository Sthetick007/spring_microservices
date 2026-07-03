package com.olaclone.booking.controller;

import com.olaclone.booking.dto.request.LoginRequest;
import com.olaclone.booking.dto.request.RegisterRequest;
import com.olaclone.booking.dto.response.LoginResponse;
import com.olaclone.booking.model.UserEntity;
import com.olaclone.booking.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {
    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody RegisterRequest request) {
        Map<String,Object> response = new HashMap<>();
        try {
            userService.register(request);
            response.put("message", "User Registered Successfully");
        } catch (Exception e){
            response.put("error", e.getMessage());
            response.put("message", "Something went wrong");
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{email}")
    public ResponseEntity<Map<String, Object>> getUser(@PathVariable String email) {
        Map<String, Object> response = new HashMap<>();
        UserEntity userEntity = userService.findByEmail(email);
        response.put("data", userEntity);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody LoginRequest loginRequest){
        Map<String,Object> response = new HashMap<>();
        try {
            LoginResponse loginResponse = userService.login(loginRequest);
            response.put("data", loginResponse);
            response.put("message", "User loggedin Successfully");
        } catch (Exception e){
            response.put("error", e.getMessage());
            response.put("message", "Something went wrong");
        }
        return ResponseEntity.ok(response);
    }

}
