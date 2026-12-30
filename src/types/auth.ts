export type Credentials = { email: string; password: string; remember: boolean };

/** `expiresIn` is the token's lifetime in seconds. */
export type LoginResponse = { token: string; expiresIn: number };

/** What the sign-in form shows after a failed attempt. */
export type LoginState = { error?: string; email: string; remember: boolean };

export type ForgotPasswordState = { error?: string; sentTo?: string };
