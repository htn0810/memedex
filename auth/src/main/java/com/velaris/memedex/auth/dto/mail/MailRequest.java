package com.velaris.memedex.auth.dto.mail;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Builder
public class MailRequest {
	String from;
	List<String> to;
	String subject;
	String content;

}
