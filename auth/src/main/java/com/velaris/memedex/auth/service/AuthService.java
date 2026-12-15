package com.velaris.memedex.auth.service;

import com.velaris.memedex.auth.dto.request.LoginRequest;
import com.velaris.memedex.auth.dto.response.MeResponse;

import java.util.UUID;

public interface AuthService {

	TokenService.IssuedTokens login(LoginRequest request, String userAgent);

	MeResponse getCurrentUser(UUID userId);
}