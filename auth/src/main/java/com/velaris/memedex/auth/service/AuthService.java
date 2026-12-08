package com.velaris.memedex.auth.service;

import com.velaris.memedex.auth.dto.request.LoginRequest;

public interface AuthService {

	TokenService.IssuedTokens login(LoginRequest request, String userAgent);
}