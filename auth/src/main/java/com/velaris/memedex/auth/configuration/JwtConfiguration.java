package com.velaris.memedex.auth.configuration;

import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.KeyUse;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import com.nimbusds.jose.jwk.source.JWKSource;
import com.nimbusds.jose.proc.SecurityContext;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.converter.Converter;
import org.springframework.core.io.Resource;
import org.springframework.security.converter.RsaKeyConverters;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.*;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.util.List;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(JwtProperties.class)
public class JwtConfiguration {

	private static final int MIN_KEY_BITS = 2048;

	/** Signing key pair as a JWK. Holds the PRIVATE key: never serialize it, publish only toPublicJWK(). */
	@Bean
	RSAKey jwtSigningKey(JwtProperties props) {
		RSAPublicKey publicKey = readKey(props.publicKeyLocation(), RsaKeyConverters.x509());
		RSAPrivateKey privateKey = readKey(props.privateKeyLocation(), RsaKeyConverters.pkcs8());

		// Fail fast at startup instead of issuing tokens nobody can verify.
		if (!publicKey.getModulus().equals(privateKey.getModulus())) {
			throw new IllegalStateException("JWT public key and private key are not a pair");
		}
		if (publicKey.getModulus().bitLength() < MIN_KEY_BITS) {
			throw new IllegalStateException("JWT RSA key must be at least " + MIN_KEY_BITS + " bits");
		}

		return new RSAKey.Builder(publicKey)
				.privateKey(privateKey)
				.keyID(props.keyId())
				.keyUse(KeyUse.SIGNATURE)
				.algorithm(JWSAlgorithm.RS256)
				.build();
	}

	/** Key source for the encoder; the JWKS endpoint will publish jwkSet.toPublicJWKSet() from the same key. */
	@Bean
	JWKSource<SecurityContext> jwkSource(RSAKey jwtSigningKey) {
		return new ImmutableJWKSet<>(new JWKSet(jwtSigningKey));
	}

	@Bean
	JwtEncoder jwtEncoder(JWKSource<SecurityContext> jwkSource) {
		return new NimbusJwtEncoder(jwkSource);
	}

	/**
	 * The auth service is also a resource server (/auth/me, /auth/logout), so it verifies
	 * with its own public key locally instead of calling its own JWKS endpoint over HTTP.
	 */
	@Bean
	JwtDecoder jwtDecoder(RSAKey jwtSigningKey, JwtProperties props) throws JOSEException {
		NimbusJwtDecoder decoder = NimbusJwtDecoder
				.withPublicKey(jwtSigningKey.toRSAPublicKey())
				.signatureAlgorithm(SignatureAlgorithm.RS256)
				.build();

		OAuth2TokenValidator<Jwt> audience = new JwtClaimValidator<List<String>>(
				JwtClaimNames.AUD, aud -> aud != null && aud.contains(props.audience()));

		// Default validators: exp/nbf (60s clock skew) + iss; then our aud check.
		decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
				JwtValidators.createDefaultWithIssuer(props.issuer()), audience));
		return decoder;
	}

	private static <K> K readKey(Resource location, Converter<InputStream, K> converter) {
		try (InputStream in = location.getInputStream()) {
			return converter.convert(in);
		} catch (IOException e) {
			throw new UncheckedIOException("Cannot read JWT key from " + location.getDescription(), e);
		}
	}
}
