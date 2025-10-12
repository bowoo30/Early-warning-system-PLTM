// app/register/page.tsx
import RegisterForm from "@/component/registerFrom"

export default function RegisterPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-full max-w-sm p-6 bg-white rounded shadow">
                <h1 className="text-2xl font-bold mb-4 text-center">Register</h1>
                <RegisterForm />
            </div>
        </div>
    )
}
