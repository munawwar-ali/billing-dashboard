import AuthShell from "../../components/auth/AuthShell";
import LoginForm from "../../components/auth/LoginForm";

export default function Login() {
  return (
    <AuthShell headline="Back to the count." text="Sign in to see this month’s calls and invoices.">
      <LoginForm />
    </AuthShell>
  );
}
