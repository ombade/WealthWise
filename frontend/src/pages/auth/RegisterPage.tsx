import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Formik, Form, Field } from 'formik';
import { toast } from 'react-toastify';
import { authApi } from '../../api/auth.ts';
import { useAuthStore } from '../../store/authStore.ts';
import { registerSchema } from '../../utils/validators.ts';
import { Button } from '../../components/common/Button.tsx';
import { Input } from '../../components/common/Input.tsx';

export const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (values: any) => {
        setIsLoading(true);
        try {
            const response = await authApi.register(values);
            setAuth(
                {
                    id: response.userId,
                    email: response.email,
                    firstName: response.firstName,
                    lastName: response.lastName,
                },
                response.token
            );
            toast.success('Registration successful!');
            navigate('/dashboard');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Create your account
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Start managing your finances today
                    </p>
                </div>
                <Formik
                    initialValues={{
                        email: '',
                        password: '',
                        firstName: '',
                        lastName: '',
                        phoneNumber: '',
                    }}
                    validationSchema={registerSchema}
                    onSubmit={handleSubmit}
                >
                    {({ errors, touched }) => (
                        <Form className="mt-8 space-y-6">
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <Field name="firstName">
                                        {({ field }: any) => (
                                            <Input
                                                {...field}
                                                type="text"
                                                label="First Name"
                                                placeholder="John"
                                                error={touched.firstName && errors.firstName ? errors.firstName : undefined}
                                            />
                                        )}
                                    </Field>
                                    <Field name="lastName">
                                        {({ field }: any) => (
                                            <Input
                                                {...field}
                                                type="text"
                                                label="Last Name"
                                                placeholder="Doe"
                                                error={touched.lastName && errors.lastName ? errors.lastName : undefined}
                                            />
                                        )}
                                    </Field>
                                </div>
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
                                <Field name="phoneNumber">
                                    {({ field }: any) => (
                                        <Input
                                            {...field}
                                            type="tel"
                                            label="Phone Number (Optional)"
                                            placeholder="+91 1234567890"
                                            error={touched.phoneNumber && errors.phoneNumber ? errors.phoneNumber : undefined}
                                        />
                                    )}
                                </Field>
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                isLoading={isLoading}
                            >
                                Create Account
                            </Button>

                            <div className="text-center">
                                <p className="text-sm text-gray-600">
                                    Already have an account?{' '}
                                    <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
                                        Sign in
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
