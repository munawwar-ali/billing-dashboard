import AuthShell from "../../components/auth/AuthShell";
import RegisterForm from "../../components/auth/RegisterForm";

export default function Register() {
  return (
    <AuthShell headline="Open a tenant." text="You become its admin. The first 10,000 calls each month are free.">
      <RegisterForm />
    </AuthShell>
  );
}
