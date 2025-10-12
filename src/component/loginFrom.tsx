'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signIn } from 'next-auth/react'

export default function LoginForm() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        const res = await signIn("credentials", {
            redirect: false,
            email,
            password,
        })

        setLoading(false)

        if (res?.ok) {
            router.push('/dashboard')
        } else {
            setError('Email atau password salah')
        }
    }

    return (
        <form onSubmit={handleLogin} className="space-y-4 max-w-md mx-auto bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold text-center">Login</h2>

            {error && (
                <p className="text-sm text-red-600 bg-red-50 p-2 rounded text-center">
                    {error}
                </p>
            )}

            <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                    type="email"
                    className="w-full text-sm border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Enter your email"
                />
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input
                    type="password"
                    className="w-full text-sm border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Enter your password"
                />
            </div>

            <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                disabled={loading}
            >
                {loading ? 'Logging in...' : 'Login'}
            </button>

            <p className="text-center text-sm mt-4">
                Belum punya akun?{' '}
                <Link href="/register" className="text-blue-500 hover:underline">
                    Daftar
                </Link>
            </p>
        </form>
    )
}
