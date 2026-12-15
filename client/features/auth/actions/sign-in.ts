"use server";

import {readString} from "@/features/auth/actions/form-data";
import {validateSignIn} from "@/features/auth/validation";
import {loginWithEmailPassword} from "@/features/auth/api/endpoint";
import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import type {SignInState} from "@/features/auth/types/form-state";

export async function signIn(_previous: SignInState, formData: FormData): Promise<SignInState> {
    const input = {
        email: readString(formData, "email").trim(),
        password: readString(formData, "password")
    }

    const invalid = validateSignIn(input);
    console.log("invalid: ", invalid)
    if (invalid) return { status: "error", problem: invalid, email: input.email };

    const result = await loginWithEmailPassword(input);
    if (!result.ok) return { status: "error", problem: result.problem, email: input.email };

    let refreshToken;
    for (const header of result.setCookies) {
        const [pair, ...attributes] = header.split(";").map((part) => part.trim());
        const separator = pair.indexOf("=");
        if (pair.slice(0, separator) !== "refresh_token") continue;

        const maxAge = attributes.find((a) => a.toLocaleLowerCase().startsWith("max-age"));
        refreshToken = {
            value: pair.slice(separator + 1),
            maxAge: maxAge ? Number(maxAge.slice("max-age=".length)) : undefined,
        }
    }

    if (!refreshToken) {
        return { status: "error", problem: { code: "unavailable" }, email: input.email };
    }

    const jar = await cookies();

    jar.set("access_token", result.data.accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: result.data.expiresIn
    });
    jar.set("refresh_token", refreshToken.value, {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        // Server actions post to the page URL, so a narrower Path would hide it from sign-out (and later the proxy refresh).
        path: "/",
        maxAge: refreshToken.maxAge,
    });

    redirect("/")
}