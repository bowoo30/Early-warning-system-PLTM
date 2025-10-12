// app/login/page.tsx
import LoginForm from "@/component/loginFrom"

export default function LoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-full max-w-sm p-6 ">
                <LoginForm />
            </div>
        </div>
    )
}
