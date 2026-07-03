package com.olaclone.booking.service;

import com.olaclone.booking.dto.request.LoginRequest;
import com.olaclone.booking.dto.request.RegisterRequest;
import com.olaclone.booking.dto.response.LoginResponse;
import com.olaclone.booking.model.UserEntity;
import com.olaclone.booking.repository.UserRepository;
import com.olaclone.booking.utils.JwtUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;


    public UserEntity register(RegisterRequest request){
        try {
            if(userRepository.existsByEmail(request.getEmail())){
                throw new RuntimeException("Email is already exists");
            }
            UserEntity user = new UserEntity();
            user.setName(request.getName());
            user.setEmail(request.getEmail());
            user.setPassword(passwordEncoder.encode(request.getPassword()));
            user.setRole(request.getRole());
            return userRepository.save(user);
        } catch (Exception e){
            throw new RuntimeException("Error occured regiseter" + e.getMessage());
        }
    }

    public UserEntity findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }

    public LoginResponse login(LoginRequest loginRequest) {
        UserEntity userEntity = userRepository.findByEmail(loginRequest.getEmail()).orElseThrow(() -> new RuntimeException("Email & password is not match"));

        if(userEntity != null && !passwordEncoder.matches(loginRequest.getPassword(),userEntity.getPassword())) {
            throw  new RuntimeException("Email & Password is not match");
        }
        String token = jwtUtils.generateToken(userEntity.getEmail());
        LoginResponse loginResponse = new LoginResponse();
        loginResponse.setId(userEntity.getId());
        loginResponse.setName(userEntity.getName());
        loginResponse.setEmail(userEntity.getEmail());
        loginResponse.setRole(String.valueOf(userEntity.getRole()));
        loginResponse.setToken(token);
        return loginResponse;
    }
}

