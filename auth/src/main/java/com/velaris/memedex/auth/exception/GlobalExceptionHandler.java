package com.velaris.memedex.auth.exception;

import com.velaris.memedex.auth.utils.RefreshTokenCookies;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.net.URI;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

	private static final String TYPE_PREFIX = "urn:memedex:problem:";

	@ExceptionHandler(ApiException.class)
	ProblemDetail handleApiException(ApiException ex) {
		return toProblemDetail(ex);
	}

	/**
	 * {@code code} is the constraint's simple name ("NotBlank", "Email", "Size"…): stable, the client maps it
	 * to its own copy. {@code message} is the validator's default text, for debugging only.
	 */
	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(
			MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {

		Map<String, FieldProblem> errors = new LinkedHashMap<>();
		for (FieldError fe : ex.getBindingResult().getFieldErrors()) {
			errors.putIfAbsent(fe.getField(), new FieldProblem(fe.getCode(), fe.getDefaultMessage()));
		}

		ProblemDetail problem = ex.getBody();
		problem.setTitle("Validation failed");
		problem.setType(URI.create(TYPE_PREFIX + "validation_failed"));
		problem.setProperty("code", "validation_failed");
		problem.setProperty("errors", errors);
		return handleExceptionInternal(ex, problem, headers, status, request);
	}

	/** On a dead refresh token, also tell the browser to delete the cookie, so it stops sending it. */
	@ExceptionHandler(InvalidRefreshTokenException.class)
	ResponseEntity<ProblemDetail> handleInvalidRefreshToken(InvalidRefreshTokenException ex) {
		return ResponseEntity.status(ex.getStatus())
				.header(HttpHeaders.SET_COOKIE, RefreshTokenCookies.clear().toString())
				.body(toProblemDetail(ex));
	}

	record FieldProblem(String code, String message) {
	}

	private static ProblemDetail toProblemDetail(ApiException ex) {
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(ex.getStatus(), ex.getMessage());
		problem.setTitle(ex.getTitle());
		problem.setType(URI.create(TYPE_PREFIX + ex.getCode()));
		problem.setProperty("code", ex.getCode());
		return problem;
	}
}