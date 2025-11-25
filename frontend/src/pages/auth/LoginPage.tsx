import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Formik, Form, Field } from 'formik';
import { toast } from 'react-toastify';
import { authApi } from '../../api/auth.ts';
import { useAuthStore } from '../../store/authStore.ts';
import { loginSchema } from '../../utils/validators.ts';
import { Button } from '../../components/common/Button.tsx';
import { Input } from '../../components/common/Input.tsx';

export const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (values: { email: string; password: string }) => {
        setIsLoading(true);
        try {
            const response = await authApi.login(values);
            setAuth(
                {
                    id: response.userId,
                    email: response.email,
                    firstName: response.firstName,
                    lastName: response.lastName,
                },
                response.token
            );
            toast.success('Login successful!');
            navigate('/dashboard');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Welcome to WealthWise
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Sign in to manage your finances
                    </p>
                </div>
                <Formik
                    initialValues={{ email: '', password: '' }}
                    validationSchema={loginSchema}
                    onSubmit={handleSubmit}
                >
                    {({ errors, touched }) => (
                        <Form className="mt-8 space-y-6">
                            <div className="space-y-4">
                                <Field name="email">
                                    {({ field }: any) => (
                                        <Input
                                            {...field}
                                            type="email"
                                            label="Email Address"
                                            placeholder="you@example.com"
                                            error={touched.email && errors.email ? errors.email : undefined}
                                        />
                                    )}
                                </Field>
                                <Field name="password">
                                    {({ field }: any) => (
                                        <Input
                                            {...field}
                                            type="password"
                                            label="Password"
                                            placeholder="••••••••"
                                            error={touched.password && errors.password ? errors.password : undefined}
                                        />
                                    )}
                                </Field>
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                isLoading={isLoading}
                            >
                                Sign In
                            </Button>

                            <div className="text-center">
                                <p className="text-sm text-gray-600">
                                    Don't have an account?{' '}
                                    <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">
                                        Sign up
                                    </Link>
                                </p>
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>
        </div>
    );
};
