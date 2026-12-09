import { useEffect, useState } from "react";
import { ArrowRight, GraduationCap, ShieldCheck } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "./api/client.js";

function getErrorMessage(error) {
  return error.response?.data?.message || "We couldn't complete that request. Please try again.";
}

export default function AuthPage({ initialError = "", onAuthenticated }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [role, setRole] = useState("STUDENT");
  const [mode, setMode] = useState("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState("");
  const [changePasswordFor, setChangePasswordFor] = useState(null);
  const [fields, setFields] = useState({
    fullName: "",
    username: "",
    email: "",
    usernameOrEmail: "",
    password: "",
    course: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (initialError) setError(initialError);
  }, [initialError]);

  function updateField(event) {
    setFields((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function finishSignIn(user) {
    onAuthenticated(user);
    navigate(location.state?.from?.pathname || "/", { replace: true });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    const formValues = Object.fromEntries(new FormData(event.currentTarget).entries());

    try {
      if (changePasswordFor) {
        if (formValues.newPassword !== formValues.confirmPassword) {
          setError("The new passwords don't match.");
          return;
        }
        const { data } = await api.post("/auth/change-password", {
          currentPassword: changePasswordFor.currentPassword,
          newPassword: formValues.newPassword,
        });
        setChangePasswordFor(null);
        finishSignIn(data.data.user);
        return;
      }

      if (mode === "register") {
        const registration = {
          fullName: formValues.fullName,
          username: formValues.username,
          email: formValues.email,
          password: formValues.password,
        };
        if (formValues.course?.trim()) registration.course = formValues.course.trim();
        await api.post("/auth/students/register", registration);
        setMode("login");
        setFields((current) => ({ ...current, usernameOrEmail: formValues.email, password: "" }));
        setNotice("Your registration was received. An administrator must activate your account before you can sign in.");
        return;
      }

      const endpoint = role === "ADMIN" ? "/auth/admin/login" : "/auth/students/login";
      const { data } = await api.post(endpoint, {
        usernameOrEmail: formValues.usernameOrEmail,
        password: formValues.password,
      });
      if (data.data.user.mustChangePassword) {
        setChangePasswordFor({ currentPassword: formValues.password });
        setFields((current) => ({ ...current, password: "" }));
        return;
      }
      finishSignIn(data.data.user);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  function chooseRole(nextRole) {
    setRole(nextRole);
    setMode("login");
    setError("");
    setNotice("");
  }

  const changingPassword = Boolean(changePasswordFor);
  const registering = mode === "register" && !changingPassword;

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-brand">
          <span className="brand-mark"><span /></span>
          <span className="brand-name">aarohan<span>.</span></span>
        </div>
        <div className="auth-heading">
          <div className="auth-eyebrow">{changingPassword ? "SECURE YOUR ACCOUNT" : "WELCOME TO YOUR SPACE"}</div>
          <h1 id="auth-title">
            {changingPassword ? "Change your password" : registering ? "Create your student account" : "Sign in to Aarohan"}
          </h1>
          <p>
            {changingPassword
              ? "Set a new password to finish signing in."
              : registering
                ? "Start building your learning portfolio."
                : "Continue your learning journey."}
          </p>
        </div>

        {!changingPassword && (
          <div className="auth-role-switch" role="group" aria-label="Choose account type">
            <button type="button" className={role === "STUDENT" ? "selected" : ""} onClick={() => chooseRole("STUDENT")}>
              <GraduationCap size={17} /> Student
            </button>
            <button type="button" className={role === "ADMIN" ? "selected" : ""} onClick={() => chooseRole("ADMIN")}>
              <ShieldCheck size={17} /> Admin
            </button>
          </div>
        )}

        {error && <div className="auth-error" role="alert">{error}</div>}
        {notice && <div className="auth-notice" role="status">{notice}</div>}

        <form className="auth-form" onSubmit={submit}>
          {registering && (
            <>
              <label>Full name<input name="fullName" autoComplete="name" value={fields.fullName} onChange={updateField} required maxLength={160} /></label>
              <label>Username<input name="username" autoComplete="username" value={fields.username} onChange={updateField} required minLength={3} maxLength={40} pattern="[a-zA-Z0-9_.-]+" /></label>
              <label>Email address<input name="email" type="email" autoComplete="email" value={fields.email} onChange={updateField} required maxLength={254} /></label>
              <label>Course (optional)<input name="course" value={fields.course} onChange={updateField} maxLength={160} /></label>
            </>
          )}

          {!changingPassword && !registering && (
            <label>{role === "ADMIN" ? "Admin username or email" : "Username or email"}
              <input name="usernameOrEmail" autoComplete="username" value={fields.usernameOrEmail} onChange={updateField} required maxLength={254} />
            </label>
          )}

          {!changingPassword && (
            <label>Password<input name="password" type="password" autoComplete={registering ? "new-password" : "current-password"} value={fields.password} onChange={updateField} required minLength={registering ? 12 : 1} maxLength={72} /></label>
          )}

          {changingPassword && (
            <>
              <label>New password<input name="newPassword" type="password" autoComplete="new-password" value={fields.newPassword} onChange={updateField} required minLength={12} maxLength={72} /></label>
              <label>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" value={fields.confirmPassword} onChange={updateField} required minLength={12} maxLength={72} /></label>
            </>
          )}

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy ? "Please wait…" : changingPassword ? "Save new password" : registering ? "Create student account" : "Sign in"}
            {!busy && <ArrowRight size={17} />}
          </button>
        </form>

        {!changingPassword && role === "STUDENT" && (
          <div className="auth-switch-mode">
            {registering ? "Already have an account?" : "New to Aarohan?"}
            <button type="button" onClick={() => {
              setMode(registering ? "login" : "register");
              setError("");
              setNotice("");
            }}>{registering ? "Sign in" : "Create a student account"}</button>
          </div>
        )}
        {!changingPassword && role === "ADMIN" && (
          <p className="auth-admin-note">Admin accounts are provisioned securely by an administrator. Public admin sign-up is disabled.</p>
        )}
      </section>
      <p className="auth-footer">Your account is protected with secure sign-in.</p>
    </main>
  );
}
