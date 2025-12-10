package com.eevent.user.service;

import com.eevent.user.dto.AuthResponse;
import com.eevent.user.dto.LoginRequest;
import com.eevent.user.dto.RegisterRequest;
import com.eevent.user.model.User;
import com.eevent.user.repository.UserRepository;
import com.eevent.user.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already in use");
        }
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        String role = request.getRole() == null ? "ROLE_PARTICIPANT" : request.getRole();
        user.setRole(role);
        User saved = userRepository.save(user);
        String token = jwtService.generateToken(
                new org.springframework.security.core.userdetails.User(saved.getEmail(), saved.getPassword(), java.util.List.of(() -> saved.getRole())),
                saved.getId(),
                saved.getRole()
        );
        return new AuthResponse(token, saved.getRole(), saved.getId());
    }

    public AuthResponse login(LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );
        } catch (AuthenticationException ex) {
            throw new IllegalArgumentException("Invalid credentials");
        }
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        String token = jwtService.generateToken(
                new org.springframework.security.core.userdetails.User(user.getEmail(), user.getPassword(), java.util.List.of(() -> user.getRole())),
                user.getId(),
                user.getRole()
        );
        return new AuthResponse(token, user.getRole(), user.getId());
    }
}
