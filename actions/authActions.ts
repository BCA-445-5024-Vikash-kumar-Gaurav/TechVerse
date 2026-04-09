"use server";

import { connectDB } from "@/lib/mongoose";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import type { GoogleUserInfo } from "@/lib/google-oauth";

type SignUpState = {
    error?: string;
    success?: string;
};

type SignInState = {
    error?: string;
};

type ResetPasswordState = {
    error?: string;
    success?: string;
};
export async function signUp(_prevState: SignUpState, formData: FormData): Promise<SignUpState> {
    try {
        await connectDB();

        const name = formData.get("name");
        const email = formData.get("email");
        const password = formData.get("password");

        if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
            return { error: "Please fill all fields correctly.", success: undefined };
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return { error: "User already exists", success: undefined };
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({ name, email, password: hashedPassword });

        return { success: "User created successfully", error: undefined };
    } catch (error) {
        console.error(error);
        return { error: "Something went wrong while signing up.", success: undefined };
    }

}

export async function signIn(_prevState: SignInState, formData: FormData): Promise<SignInState> {
    try {
        await connectDB();

        const email = formData.get("email");
        const password = formData.get("password");

        if (typeof email !== "string" || typeof password !== "string") {
            return { error: "Please fill all fields correctly." };
        }

        const user = await User.findOne({ email });
        if (!user) return { error: "User not found" };

        if (!user.password) {
            return { error: "This account uses Google sign in" };
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) return { error: "Invalid password" };

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET!,
            { expiresIn: "1h" }
        );

        const cookieStore = await cookies();
        cookieStore.set("accessToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 3600
        });
    } catch (error) {
        console.error(error);
        return { error: "Something went wrong while signing in." };
    }

    redirect("/blog");
}

export async function resetPassword(
    _prevState: ResetPasswordState,
    formData: FormData
): Promise<ResetPasswordState> {
    try {
        await connectDB();

        const email = formData.get("email");
        const password = formData.get("password");
        const confirmPassword = formData.get("confirmPassword");

        if (typeof email !== "string" || typeof password !== "string" || typeof confirmPassword !== "string") {
            return { error: "Please fill all fields correctly.", success: undefined };
        }

        const normalizedEmail = email.trim().toLowerCase();
        if (!normalizedEmail) {
            return { error: "Email is required.", success: undefined };
        }

        if (password.length < 8) {
            return { error: "Password must be at least 8 characters long.", success: undefined };
        }

        if (password !== confirmPassword) {
            return { error: "Passwords do not match.", success: undefined };
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return { error: "No account found for this email.", success: undefined };
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        user.password = hashedPassword;
        await user.save();

        return { success: "Password updated. You can sign in now.", error: undefined };
    } catch (error) {
        console.error(error);
        return { error: "Something went wrong while resetting password.", success: undefined };
    }
}

/** Called from the Google OAuth callback route only (sets session cookie). */
export async function signInWithGoogleProfile(profile: GoogleUserInfo): Promise<void> {
    if (!profile.sub || !profile.email) {
        throw new Error("Invalid Google profile");
    }

    await connectDB();

    let user = await User.findOne({ googleId: profile.sub });
    if (!user) {
        user = await User.findOne({ email: profile.email });
        if (user) {
            user.googleId = profile.sub;
            if (profile.picture) user.profilePicture = profile.picture;
            await user.save();
        } else {
            user = await User.create({
                name: profile.name?.trim() || profile.email.split("@")[0],
                email: profile.email,
                googleId: profile.sub,
                profilePicture: profile.picture,
            });
        }
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET!, { expiresIn: "1h" });

    const cookieStore = await cookies();
    cookieStore.set("accessToken", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 3600,
    });
}

export async function getUserId() {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken");
    if (!token) {
        return null;
    }
    const decoded = jwt.verify(token.value, process.env.JWT_SECRET!);
    return (decoded as { id: string }).id;
}

/** Same as getUserId but never throws (invalid/expired token → null). */
export async function getUserIdSafe(): Promise<string | null> {
    try {
        return await getUserId();
    } catch {
        return null;
    }
}

export async function getUserProfile(userId: string) {
    await connectDB();
    const user = await User.findById(userId).select("-password -createdAt -updatedAt -__v");
    return user;
}

export async function logout() {
    const cookieStore = await cookies();
    cookieStore.delete("accessToken");
    redirect("/");
}

